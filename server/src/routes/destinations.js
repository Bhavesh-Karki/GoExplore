import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/destinations (Public)
router.get('/', async (_req, res, next) => {
  try {
    const destinations = await prisma.destination.findMany({
      orderBy: [{ popular: 'desc' }, { name: 'asc' }],
    });
    res.json(destinations);
  } catch (error) {
    next(error);
  }
});

// POST /api/destinations (ADMIN only)
router.post('/', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const flag = String(req.body?.flag || '🌍').trim();
    const popular = Boolean(req.body?.popular);

    if (!name) {
      return res.status(400).json({ error: 'Destination name is required.' });
    }

    const destination = await prisma.destination.create({
      data: { name, flag, popular },
    });
    res.status(201).json(destination);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'That destination already exists.' });
    }
    next(error);
  }
});

// PATCH /api/destinations/:id (ADMIN only)
router.patch('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid destination ID.' });
    }
    const data = {};
    if (req.body?.name !== undefined) data.name = String(req.body.name).trim();
    if (req.body?.flag !== undefined) data.flag = String(req.body.flag).trim();
    if (req.body?.popular !== undefined) data.popular = Boolean(req.body.popular);

    const updated = await prisma.destination.update({ where: { id }, data });
    res.json(updated);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Destination not found.' });
    }
    next(error);
  }
});

// DELETE /api/destinations/:id (ADMIN only)
router.delete('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid destination ID.' });
    }
    await prisma.destination.delete({ where: { id } });
    res.json({ deleted: true });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Destination not found.' });
    }
    next(error);
  }
});

export default router;
