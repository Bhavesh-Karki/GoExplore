import { Router } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma.js';
import {
  clearAuthCookie,
  publicUserSelect,
  setAuthCookie,
  signToken,
} from '../middleware/auth.js';

const router = Router();

// GET /api/auth/me -> returns { user, role } (GUEST when unauthenticated)
router.get('/me', (req, res) => {
  if (!req.user) {
    return res.json({ user: null, role: 'GUEST' });
  }
  return res.json({ user: req.user, role: req.user.role });
});

// POST /api/auth/register -> CLIENT signup directly, or ADMIN signup with valid ADMIN_SETUP_CODE
router.post('/register', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const accountType = String(req.body?.accountType || 'CLIENT').toUpperCase();
    const adminCode = String(req.body?.adminCode || '').trim();

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (!email.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    let role = 'CLIENT';
    if (accountType === 'ADMIN') {
      const configuredCode = process.env.ADMIN_SETUP_CODE;
      if (!configuredCode || adminCode !== configuredCode) {
        return res.status(403).json({
          error: 'Invalid Admin Setup Code. Select Client to create a regular traveler account.',
        });
      }
      role = 'ADMIN';
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        bio:
          role === 'ADMIN'
            ? 'GoExplore administrator managing trips and bookings.'
            : 'Traveler exploring the world with GoExplore.',
      },
      select: publicUserSelect,
    });

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.status(201).json({ user, role: user.role, token });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login -> works for both ADMIN and CLIENT
router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const found = await prisma.user.findUnique({ where: { email } });
    if (!found) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, found.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
      avatarUrl: found.avatarUrl,
      bio: found.bio,
      createdAt: found.createdAt,
    };

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.json({ user, role: user.role, token });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.json({ message: 'Signed out successfully.' });
});

export default router;
