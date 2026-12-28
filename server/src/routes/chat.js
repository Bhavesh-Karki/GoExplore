import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const formatINR = (num) => `₹${Number(num).toLocaleString('en-IN')}`;

// Built-in GoExplore-only fallback used when N8N_CHAT_WEBHOOK_URL is not configured yet
async function buildLocalReply(message, user) {
  const q = message.toLowerCase();
  const [packages, destinations] = await Promise.all([
    prisma.package.findMany({ where: { isActive: true }, orderBy: [{ featured: 'desc' }, { price: 'asc' }] }),
    prisma.destination.findMany({ orderBy: [{ popular: 'desc' }, { name: 'asc' }] }),
  ]);

  const matchedPkg = packages.find(
    (p) => q.includes(p.name.toLowerCase()) || q.includes(p.location.toLowerCase().split(',')[0])
  );
  if (matchedPkg) {
    return `${matchedPkg.name} (${matchedPkg.location}) is a ${matchedPkg.duration} ${matchedPkg.category} package priced at ${formatINR(matchedPkg.price)} per traveler (rated ${matchedPkg.rating}/5). ${matchedPkg.description}`;
  }

  if (/\b(hi|hello|hey|help)\b/.test(q)) {
    return `Hi ${user.name}! I'm the GoExplore Assistant. I can help you with our ${packages.length} travel packages, ${destinations.length} destinations, booking steps, your account, and contact details.`;
  }

  if (q.includes('featured')) {
    const feat = packages.filter((p) => p.featured);
    return `Our featured packages are:\n${feat.map((p) => `• ${p.name} — ${formatINR(p.price)} (${p.duration})`).join('\n')}`;
  }

  const matchedCategory = ['beach', 'adventure', 'city', 'culture', 'wildlife', 'luxury'].find((c) =>
    q.includes(c)
  );
  if (matchedCategory) {
    const list = packages.filter((p) => p.category.toLowerCase() === matchedCategory);
    if (list.length > 0) {
      return `Here are our ${matchedCategory} packages:\n${list.map((p) => `• ${p.name} (${p.location}) — ${formatINR(p.price)}`).join('\n')}`;
    }
  }

  if (q.includes('package') || q.includes('trip') || q.includes('tour') || q.includes('price') || q.includes('cheap')) {
    const top = packages.slice(0, 6);
    return `We currently offer ${packages.length} active packages (starting from ${formatINR(
      Math.min(...packages.map((p) => p.price))
    )}). Highlights:\n${top.map((p) => `• ${p.name} — ${formatINR(p.price)} (${p.category})`).join('\n')}\nVisit the Packages page to search, filter, and book.`;
  }

  if (q.includes('destination') || q.includes('country') || q.includes('where')) {
    const popular = destinations.filter((d) => d.popular).map((d) => `${d.flag} ${d.name}`).join(', ');
    const all = destinations.map((d) => `${d.flag} ${d.name}`).join(', ');
    return `Popular destinations: ${popular}.\nAll destinations: ${all}.`;
  }

  if (q.includes('book') || q.includes('pay') || q.includes('checkout') || q.includes('cancel')) {
    return 'To book a trip on GoExplore: open any package, click Book Now, choose the number of travelers, click Continue, enter payment details (simulated checkout — no real card is charged), and confirm. You can view or cancel your bookings anytime on the My Bookings page.';
  }

  if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('support')) {
    return 'You can reach GoExplore at support@goexplore.example or bookings@goexplore.example, call +011 2553 2553 (Mon–Fri, 9AM–6PM EST), or visit 123 Travel Street, Adventure City, AC 12345.';
  }

  if (q.includes('role') || q.includes('admin') || q.includes('guest') || q.includes('account')) {
    return `You are currently signed in as ${user.role}. GoExplore has 3 access levels: Guest (read-only browsing), Client (book trips, My Bookings, AI chatbot), and Admin (full access to manage trips, destinations, bookings, inquiries, and users).`;
  }

  return "I can only answer questions about the GoExplore website — our travel packages, destinations, booking process, account roles, and contact information. Try asking about featured packages, beach trips, destinations, or how to book!";
}

// GET /api/chat/history (CLIENT & ADMIN only)
router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const sessionId = String(req.query.sessionId || `user-${req.user.id}`);
    const messages = await prisma.chatMessage.findMany({
      where: { userId: req.user.id, sessionId },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });
    res.json({ sessionId, messages });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/chat/history (CLIENT & ADMIN only)
router.delete('/history', requireAuth, async (req, res, next) => {
  try {
    const sessionId = String(req.query.sessionId || `user-${req.user.id}`);
    await prisma.chatMessage.deleteMany({
      where: { userId: req.user.id, sessionId },
    });
    res.json({ cleared: true });
  } catch (error) {
    next(error);
  }
});

// POST /api/chat (CLIENT & ADMIN only; proxies to n8n webhook when configured)
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const message = String(req.body?.message || '').trim();
    const sessionId = String(req.body?.sessionId || `user-${req.user.id}`);

    if (!message) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }
    if (message.length > 1000) {
      return res.status(400).json({ error: 'Message must be 1,000 characters or less.' });
    }

    await prisma.chatMessage.create({
      data: {
        userId: req.user.id,
        sessionId,
        sender: 'user',
        content: message,
      },
    });

    const webhookUrl = (process.env.N8N_CHAT_WEBHOOK_URL || '').trim();
    let reply;
    let provider = 'local-prisma';

    if (webhookUrl) {
      const controller = new AbortController();
      const timeout = setTimeout(
        () => controller.abort(),
        Number(process.env.N8N_CHAT_TIMEOUT_MS || 15000)
      );

      try {
        const upstream = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message,
            sessionId,
            userId: req.user.id,
            userName: req.user.name,
            role: req.user.role,
            source: 'goexplore-web',
          }),
          signal: controller.signal,
        });

        if (!upstream.ok) {
          throw new Error(`n8n webhook responded with HTTP ${upstream.status}`);
        }
        const data = await upstream.json();
        reply = data.reply ?? data.output ?? data.message ?? JSON.stringify(data);
        provider = 'n8n';
      } finally {
        clearTimeout(timeout);
      }
    } else {
      reply = await buildLocalReply(message, req.user);
    }

    const savedReply = await prisma.chatMessage.create({
      data: {
        userId: req.user.id,
        sessionId,
        sender: 'assistant',
        content: String(reply),
      },
    });

    res.json({
      reply: savedReply.content,
      sessionId,
      provider,
      message: savedReply,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      return res.status(504).json({ error: 'Chatbot request timed out. Please try again.' });
    }
    next(error);
  }
});

export default router;
