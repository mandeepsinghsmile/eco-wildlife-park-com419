import express from 'express';
import db from '../db/setup.mjs';
const router = express.Router();

router.get('/', (req, res) => {
  const categories = db.prepare('SELECT DISTINCT category FROM faq ORDER BY category').all();
  const faqs = db.prepare('SELECT * FROM faq ORDER BY category, id').all();
  res.render('faq', { title: 'FAQs', faqs, categories, pageStyle: 'faq', pageScript: 'faq' });
});

export default router;
