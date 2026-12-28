import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { publicUserSelect, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /api/users (ADMIN only)
router.get('/', requireRole('ADMIN'), async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        ...publicUserSelect,
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/users/:id/role (ADMIN only)
router.patch('/:id/role', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const role = String(req.body?.role || '').toUpperCase();
    if (!['ADMIN', 'CLIENT'].includes(role)) {
      return res.status(400).json({ error: 'Role must be ADMIN or CLIENT.' });
    }

    if (req.params.id === req.user.id && role !== 'ADMIN') {
      return res.status(400).json({ error: 'You cannot demote your own Admin account.' });
    }

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { role },
      select: {
        ...publicUserSelect,
        _count: {
          select: { bookings: true },
        },
      },
    });
    res.json(updated);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'User not found.' });
    }
    next(error);
  }
});

export default router;
