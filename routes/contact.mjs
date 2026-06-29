import express from 'express';
import db from '../db/setup.mjs';
const router = express.Router();

router.get('/', (req, res) => {
  res.render('contact', { title: 'Contact Us', success: false, error: false, pageStyle: 'contact', pageScript: 'contact' });
});

router.post('/', (req, res) => {
  const { name, email, subject, message } = req.body;

  // Server-side validation
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, error: 'All fields are required.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
  }

  // Sanitise inputs (prevent SQL injection via parameterised queries)
  try {
    db.prepare(`
      INSERT INTO contact_submissions (name, email, subject, message)
      VALUES (?, ?, ?, ?)
    `).run(name.trim(), email.trim(), subject.trim(), message.trim());

    // Respond based on whether request is AJAX
    if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
      return res.json({ success: true });
    }
    res.render('contact', { title: 'Contact Us', success: true, error: false, pageStyle: 'contact', pageScript: 'contact' });
  } catch (err) {
    console.error(err);
    if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
      return res.status(500).json({ success: false, error: 'Something went wrong. Please try again.' });
    }
    res.render('contact', { title: 'Contact Us', success: false, error: 'Something went wrong. Please try again.', pageStyle: 'contact', pageScript: 'contact' });
  }
});

export default router;
