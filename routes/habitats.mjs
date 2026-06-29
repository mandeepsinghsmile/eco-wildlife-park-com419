import express from 'express';
import db from '../db/setup.mjs';
const router = express.Router();

router.get('/', (req, res) => {
  const habitats = db.prepare('SELECT * FROM habitats').all();
  res.render('habitats', { title: 'Our Habitats', habitats, pageStyle: 'habitats' });
});

router.get('/:slug', (req, res) => {
  const habitat = db.prepare('SELECT * FROM habitats WHERE slug = ?').get(req.params.slug);
  if (!habitat) return res.status(404).render('404', { title: 'Not Found' });
  const exhibits = db.prepare('SELECT * FROM exhibits WHERE habitat_id = ?').all(habitat.id);
  res.render('habitat-detail', { title: habitat.name, habitat, exhibits, pageStyle: 'habitats', pageScript: 'habitat' });
});

export default router;
