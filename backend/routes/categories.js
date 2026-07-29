const express = require('express');
const router = express.Router();
const { Category, Course } = require('../models');

// GET /api/categories -> all categories with course counts
router.get('/', async (req, res) => {
  try {
    const [categories, counts] = await Promise.all([
      Category.find().select('-_id').lean(),
      Course.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }])
    ]);
    const countMap = Object.fromEntries(counts.map(c => [c._id, c.n]));
    const withCounts = categories.map(cat => ({ ...cat, courseCount: countMap[cat.id] || 0 }));
    res.json({ count: withCounts.length, categories: withCounts });
  } catch (err) {
    res.status(500).json({ error: 'Could not load categories' });
  }
});

// GET /api/categories/:id -> category + its courses
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findOne({ id: req.params.id }).select('-_id').lean();
    if (!category) return res.status(404).json({ error: 'Category not found' });

    const courses = await Course.find({ category: category.id })
      .select('-_id -lessons -description -bio').lean();

    res.json({ category, courses });
  } catch (err) {
    res.status(500).json({ error: 'Could not load category' });
  }
});

module.exports = router;
