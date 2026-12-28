import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { publicUserSelect, requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/bookings/me (CLIENT & ADMIN)
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: { package: true },
      orderBy: { createdAt: 'desc' },
    });

    const active = bookings.filter((b) => b.status !== 'CANCELLED');
    const uniqueLocations = new Set(active.map((b) => b.package?.location).filter(Boolean));
    const totalSpent = active.reduce((sum, b) => sum + b.totalPrice, 0);

    res.json({
      bookings,
      stats: {
        tripsBooked: active.length,
        destinationsVisited: uniqueLocations.size,
        totalSpent,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/bookings (CLIENT & ADMIN only; price is always computed server-side)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const packageId = Number(req.body?.packageId);
    const travelers = Math.round(Number(req.body?.travelers || 1));
    const rawCard = String(req.body?.cardNumber || '').replace(/\D/g, '');

    if (!Number.isInteger(packageId) || packageId <= 0) {
      return res.status(400).json({ error: 'Valid packageId is required.' });
    }
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
      return res.status(400).json({ error: 'Travelers must be between 1 and 20.' });
    }

    const pkg = await prisma.package.findUnique({ where: { id: packageId } });
    if (!pkg || !pkg.isActive) {
      return res.status(404).json({ error: 'Selected package is not available.' });
    }

    const unitPrice = pkg.price;
    const totalPrice = unitPrice * travelers;
    const cardLast4 = rawCard.length >= 4 ? rawCard.slice(-4) : null;

    const booking = await prisma.booking.create({
      data: {
        userId: req.user.id,
        packageId: pkg.id,
        travelers,
        unitPrice,
        totalPrice,
        status: 'CONFIRMED',
        cardLast4,
      },
      include: { package: true },
    });

    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/bookings/:id/cancel (Owner CLIENT or ADMIN)
router.patch('/:id/cancel', requireAuth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    const isOwner = booking.userId === req.user.id;
    const isAdmin = req.user.role === 'ADMIN';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Forbidden: you can only cancel your own bookings.' });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: { package: true },
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// GET /api/bookings (ADMIN only: all bookings)
router.get('/', requireRole('ADMIN'), async (_req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        user: { select: publicUserSelect },
        package: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/bookings/:id/status (ADMIN only)
router.patch('/:id/status', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const status = String(req.body?.status || '').toUpperCase();
    if (!['PENDING', 'CONFIRMED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ error: 'Status must be PENDING, CONFIRMED, or CANCELLED.' });
    }

    const updated = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status },
      include: {
        user: { select: publicUserSelect },
        package: true,
      },
    });
    res.json(updated);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    next(error);
  }
});

export default router;
