import express from 'express';
import db from '../db/setup.mjs';
const router = express.Router();

router.get('/', (req, res) => {
  const habitats = db.prepare('SELECT * FROM habitats').all();
  const upcomingEvents = db.prepare(`
    SELECT * FROM events 
    WHERE event_date >= date('now') AND year = strftime('%Y', 'now')
    ORDER BY event_date ASC LIMIT 3
  `).all();
  res.render('index', { title: 'Home', habitats, upcomingEvents, pageStyle: 'home' });
});

export default router;
