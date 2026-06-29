import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './db/setup.mjs';

// Routes
import indexRouter from './routes/index.mjs';
import habitatsRouter from './routes/habitats.mjs';
import faqRouter from './routes/faq.mjs';
import contactRouter from './routes/contact.mjs';
import activityRouter from './routes/activity.mjs';
import searchRouter from './routes/search.mjs';
import eventsRouter from './routes/events.mjs';
import apiRouter from './routes/api.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 5000;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Routes
app.use('/', indexRouter);
app.use('/habitats', habitatsRouter);
app.use('/faq', faqRouter);
app.use('/contact', contactRouter);
app.use('/activity', activityRouter);
app.use('/search', searchRouter);
app.use('/events', eventsRouter);
app.use('/api', apiRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).render('404', { title: '404 – Page Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('404', { title: '500 – Server Error' });
});

app.listen(PORT, () => {
  console.log(`🌿 Eco-Adventure Wildlife Park running at http://localhost:${PORT}`);
});
