import express from 'express';
const router = express.Router();

router.get('/', (req, res) => {
  res.render('activity', { title: 'Animal Memory Game', pageStyle: 'activity', pageScript: 'activity' });
});

export default router;
