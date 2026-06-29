import express from 'express';
import db from '../db/setup.mjs';
const router = express.Router();

router.get('/', (req, res) => {
  const q = req.query.q || '';
  let results = [];

  if (q.trim().length > 0) {
    const pattern = `%${q.trim()}%`;
    const habitats = db.prepare(`
      SELECT id, name, description, 'habitat' as type, slug FROM habitats
      WHERE name LIKE ? OR description LIKE ?
    `).all(pattern, pattern);

    const exhibits = db.prepare(`
      SELECT e.id, e.name, e.description, 'exhibit' as type, h.slug as habitat_slug, h.name as habitat_name
      FROM exhibits e JOIN habitats h ON e.habitat_id = h.id
      WHERE e.name LIKE ? OR e.description LIKE ?
    `).all(pattern, pattern);

    results = [...habitats, ...exhibits];
  }

  res.render('search', { title: 'Search', q, results, pageStyle: 'search', pageScript: 'search' });
});

export default router;
