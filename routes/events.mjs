import express from 'express';
import db from '../db/setup.mjs';
const router = express.Router();

router.get('/', (req, res) => {
  const currentYear = new Date().getFullYear();
  const selectedYear = parseInt(req.query.year) || currentYear;
  const selectedCategory = req.query.category || 'all';

  const years = db.prepare('SELECT DISTINCT year FROM events ORDER BY year DESC').all().map(r => r.year);

  let query = 'SELECT e.*, h.name as habitat_name FROM events e LEFT JOIN habitats h ON e.habitat_id = h.id WHERE e.year = ?';
  const params = [selectedYear];

  if (selectedCategory !== 'all') {
    query += ' AND e.category = ?';
    params.push(selectedCategory);
  }
  query += ' ORDER BY e.event_date ASC';

  const events = db.prepare(query).all(...params);
  const today = new Date().toISOString().split('T')[0];

  res.render('events', {
    title: 'Park Events',
    events,
    years,
    selectedYear,
    selectedCategory,
    currentYear,
    today,
    pageStyle: 'events',
    pageScript: 'events'
  });
});

router.get('/:id', (req, res) => {
  const event = db.prepare(`
    SELECT e.*, h.name as habitat_name, h.slug as habitat_slug
    FROM events e LEFT JOIN habitats h ON e.habitat_id = h.id
    WHERE e.id = ?
  `).get(req.params.id);

  if (!event) return res.status(404).render('404', { title: 'Event Not Found' });

  const today = new Date().toISOString().split('T')[0];
  const isPast = event.event_date < today;

  res.render('event-detail', { title: event.title, event, isPast, today, pageStyle: 'events' });
});

export default router;
