const express = require('express');
const router = express.Router();
const categories = require('../data/categories.json');
const courses = require('../data/courses.json');

// GET /api/categories -> all categories with course counts
router.get('/', (req, res) => {
  const withCounts = categories.map(cat => ({
    ...cat,
    courseCount: courses.filter(c => c.category === cat.id).length
  }));
  res.json({ count: withCounts.length, categories: withCounts });
});

// GET /api/categories/:id -> category + its courses
router.get('/:id', (req, res) => {
  const category = categories.find(c => c.id === req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found' });

  const catCourses = courses
    .filter(c => c.category === category.id)
    .map(({ lessons, description, bio, ...rest }) => rest);

  res.json({ category, courses: catCourses });
});

module.exports = router;
