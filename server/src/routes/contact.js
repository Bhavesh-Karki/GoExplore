import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { publicUserSelect, requireRole } from '../middleware/auth.js';

const router = Router();

// POST /api/contact (Public: GUEST, CLIENT, ADMIN)
router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const subject = String(req.body?.subject || '').trim();
    const message = String(req.body?.message || '').trim();

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const saved = await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject,
        message,
        userId: req.user?.id || null,
      },
    });

    res.status(201).json(saved);
  } catch (error) {
    next(error);
  }
});

// GET /api/contact (ADMIN only)
router.get('/', requireRole('ADMIN'), async (_req, res, next) => {
  try {
    const inquiries = await prisma.contactMessage.findMany({
      include: { user: { select: publicUserSelect } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(inquiries);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/contact/:id (ADMIN only)
router.patch('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const status = String(req.body?.status || '').toUpperCase();
    if (!['OPEN', 'RESOLVED'].includes(status)) {
      return res.status(400).json({ error: 'Status must be OPEN or RESOLVED.' });
    }
    const updated = await prisma.contactMessage.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json(updated);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    next(error);
  }
});

// DELETE /api/contact/:id (ADMIN only)
router.delete('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    await prisma.contactMessage.delete({ where: { id: req.params.id } });
    res.json({ deleted: true });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    next(error);
  }
});

export default router;
