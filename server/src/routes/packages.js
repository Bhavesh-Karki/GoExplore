import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

const formatPackage = (pkg) => ({
  ...pkg,
  priceFormatted: Number(pkg.price).toLocaleString('en-IN'),
});

// GET /api/packages (Public: GUEST, CLIENT, ADMIN can view)
router.get('/', async (req, res, next) => {
  try {
    const { featured, category, q, sort, includeInactive } = req.query;
    const isAdmin = req.user?.role === 'ADMIN';

    const where = {};
    if (!(isAdmin && includeInactive === 'true')) {
      where.isActive = true;
    }
    if (featured === 'true') {
      where.featured = true;
    }
    if (category && category !== 'All') {
      where.category = String(category);
    }

    let orderBy = [{ featured: 'desc' }, { id: 'asc' }];
    if (sort === 'price-asc') orderBy = { price: 'asc' };
    if (sort === 'price-desc') orderBy = { price: 'desc' };
    if (sort === 'rating') orderBy = [{ rating: 'desc' }, { price: 'asc' }];
    if (sort === 'newest') orderBy = { createdAt: 'desc' };

    let packages = await prisma.package.findMany({ where, orderBy });

    if (q && String(q).trim()) {
      const term = String(q).trim().toLowerCase();
      packages = packages.filter(
        (pkg) =>
          pkg.name.toLowerCase().includes(term) ||
          pkg.location.toLowerCase().includes(term) ||
          pkg.description.toLowerCase().includes(term) ||
          pkg.category.toLowerCase().includes(term)
      );
    }

    res.json(packages.map(formatPackage));
  } catch (error) {
    next(error);
  }
});

// GET /api/packages/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid package ID.' });
    }
    const pkg = await prisma.package.findUnique({ where: { id } });
    if (!pkg || (!pkg.isActive && req.user?.role !== 'ADMIN')) {
      return res.status(404).json({ error: 'Package not found.' });
    }
    res.json(formatPackage(pkg));
  } catch (error) {
    next(error);
  }
});

// POST /api/packages (ADMIN only)
router.post('/', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { name, description, price, duration, category, featured, image, rating, location } =
      req.body || {};

    if (!name || !description || !price || !duration || !category || !location) {
      return res.status(400).json({
        error: 'Name, description, price, duration, category, and location are required.',
      });
    }

    const numericPrice = Math.round(Number(price));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({ error: 'Price must be a positive number.' });
    }

    const numericRating = Math.min(5, Math.max(1, Math.round(Number(rating || 5))));

    const pkg = await prisma.package.create({
      data: {
        name: String(name).trim(),
        description: String(description).trim(),
        price: numericPrice,
        duration: String(duration).trim(),
        category: String(category).trim(),
        featured: Boolean(featured),
        image:
          String(image || '').trim() ||
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2073&auto=format&fit=crop',
        rating: numericRating,
        location: String(location).trim(),
        createdById: req.user.id,
      },
    });

    res.status(201).json(formatPackage(pkg));
  } catch (error) {
    next(error);
  }
});

// PATCH /api/packages/:id (ADMIN only)
router.patch('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid package ID.' });
    }

    const allowed = {};
    const body = req.body || {};
    if (body.name !== undefined) allowed.name = String(body.name).trim();
    if (body.description !== undefined) allowed.description = String(body.description).trim();
    if (body.duration !== undefined) allowed.duration = String(body.duration).trim();
    if (body.category !== undefined) allowed.category = String(body.category).trim();
    if (body.location !== undefined) allowed.location = String(body.location).trim();
    if (body.image !== undefined) allowed.image = String(body.image).trim();
    if (body.featured !== undefined) allowed.featured = Boolean(body.featured);
    if (body.isActive !== undefined) allowed.isActive = Boolean(body.isActive);
    if (body.price !== undefined) {
      const p = Math.round(Number(body.price));
      if (!Number.isFinite(p) || p <= 0) {
        return res.status(400).json({ error: 'Price must be a positive number.' });
      }
      allowed.price = p;
    }
    if (body.rating !== undefined) {
      allowed.rating = Math.min(5, Math.max(1, Math.round(Number(body.rating))));
    }

    const updated = await prisma.package.update({
      where: { id },
      data: allowed,
    });
    res.json(formatPackage(updated));
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Package not found.' });
    }
    next(error);
  }
});

// DELETE /api/packages/:id (ADMIN only) - archives if bookings reference it
router.delete('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid package ID.' });
    }

    const bookingCount = await prisma.booking.count({ where: { packageId: id } });
    if (bookingCount > 0) {
      await prisma.package.update({
        where: { id },
        data: { isActive: false, featured: false },
      });
      return res.json({
        archived: true,
        message: 'Package has existing bookings so it was archived instead of deleted.',
      });
    }

    await prisma.package.delete({ where: { id } });
    res.json({ deleted: true, message: 'Package deleted.' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Package not found.' });
    }
    next(error);
  }
});

export default router;
