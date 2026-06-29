import express from 'express';
import db from '../db/setup.mjs';
const router = express.Router();

// GET /api/habitats
router.get('/habitats', (req, res) => {
  const habitats = db.prepare('SELECT * FROM habitats').all();
  res.json(habitats);
});

// GET /api/habitats/:id/exhibits
router.get('/habitats/:id/exhibits', (req, res) => {
  const exhibits = db.prepare('SELECT * FROM exhibits WHERE habitat_id = ?').all(req.params.id);
  res.json(exhibits);
});

// GET /api/search?q=...
router.get('/search', (req, res) => {
  const q = req.query.q || '';
  if (q.trim().length < 2) return res.json([]);

  const pattern = `%${q.trim()}%`;
  const habitats = db.prepare(`
    SELECT id, name, description, 'habitat' as type, slug, image_url FROM habitats
    WHERE name LIKE ? OR description LIKE ?
    LIMIT 5
  `).all(pattern, pattern);

  const exhibits = db.prepare(`
    SELECT e.id, e.name, e.description, 'exhibit' as type, h.slug as habitat_slug, h.name as habitat_name, e.image_url
    FROM exhibits e JOIN habitats h ON e.habitat_id = h.id
    WHERE e.name LIKE ? OR e.description LIKE ?
    LIMIT 5
  `).all(pattern, pattern);

  res.json([...habitats, ...exhibits]);
});

// GET /api/events?year=&category=
router.get('/events', (req, res) => {
  const currentYear = new Date().getFullYear();
  const year = parseInt(req.query.year) || currentYear;
  const category = req.query.category || 'all';
  const today = new Date().toISOString().split('T')[0];

  let query = `
    SELECT e.*, h.name as habitat_name,
    CASE WHEN e.event_date < ? THEN 1 ELSE 0 END as is_past
    FROM events e LEFT JOIN habitats h ON e.habitat_id = h.id
    WHERE e.year = ?
  `;
  const params = [today, year];

  if (category !== 'all') {
    query += ' AND e.category = ?';
    params.push(category);
  }
  query += ' ORDER BY e.event_date ASC';

  const events = db.prepare(query).all(...params);
  res.json(events);
});

// GET /api/faq?category=
router.get('/faq', (req, res) => {
  const category = req.query.category || 'all';
  let faqs;
  if (category === 'all') {
    faqs = db.prepare('SELECT * FROM faq ORDER BY category, id').all();
  } else {
    faqs = db.prepare('SELECT * FROM faq WHERE category = ? ORDER BY id').all(category);
  }
  res.json(faqs);
});

// POST /api/contact
router.post('/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, error: 'All fields are required.' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, error: 'Invalid email address.' });
  }
  try {
    db.prepare(`
      INSERT INTO contact_submissions (name, email, subject, message) VALUES (?, ?, ?, ?)
    `).run(name.trim(), email.trim(), subject.trim(), message.trim());
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error. Please try again.' });
  }
});

export default router;
