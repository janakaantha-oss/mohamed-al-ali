require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./db');

const coursesRoutes = require('./routes/courses');
const categoriesRoutes = require('./routes/categories');
const authRoutes = require('./routes/auth');
const contactRoutes = require('./routes/contact');
const progressRoutes = require('./routes/progress');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// ----- Middleware -----
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// ----- API routes -----
app.use('/api/courses', coursesRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'mohamed-al-ali-academy', time: new Date().toISOString() });
});

// ----- Serve frontend (separate folder, same deployment) -----
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
app.use(express.static(FRONTEND_DIR));

// Clean URLs: /browse -> browse.html etc.
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const page = req.path === '/' ? 'index.html' : `${req.path.replace(/^\//, '').replace(/\.html$/, '')}.html`;
  res.sendFile(path.join(FRONTEND_DIR, page), err => {
    if (err) res.status(404).sendFile(path.join(FRONTEND_DIR, '404.html'), e2 => {
      if (e2) res.status(404).send('Page not found');
    });
  });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Mohamed Al Ali Academy API running on port ${PORT}`);
  });
});
