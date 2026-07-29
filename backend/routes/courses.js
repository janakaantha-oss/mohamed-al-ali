const express = require('express');
const router = express.Router();
const courses = require('../data/courses.json');

// GET /api/courses            -> all courses (summary)
// GET /api/courses?category=x -> filter by category
// GET /api/courses?featured=1 -> featured only
// GET /api/courses?q=term     -> search title/instructor
router.get('/', (req, res) => {
  let result = courses;

  if (req.query.category) {
    result = result.filter(c => c.category === req.query.category);
  }
  if (req.query.featured) {
    result = result.filter(c => c.featured);
  }
  if (req.query.q) {
    const q = String(req.query.q).toLowerCase();
    result = result.filter(c =>
      c.title.toLowerCase().includes(q) ||
      c.instructor.toLowerCase().includes(q) ||
      c.short.toLowerCase().includes(q)
    );
  }

  // Summary shape (no lesson list) for listings
  const summary = result.map(({ lessons, description, bio, ...rest }) => rest);
  res.json({ count: summary.length, courses: summary });
});

// GET /api/courses/:id -> full course incl. lessons
router.get('/:id', (req, res) => {
  const course = courses.find(c => c.id === req.params.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const related = courses
    .filter(c => c.category === course.category && c.id !== course.id)
    .slice(0, 3)
    .map(({ lessons, description, bio, ...rest }) => rest);

  res.json({ course, related });
});

module.exports = router;
