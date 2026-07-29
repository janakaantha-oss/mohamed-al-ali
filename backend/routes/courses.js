const express = require('express');
const router = express.Router();
const { Course } = require('../models');

const SUMMARY_FIELDS = '-_id -lessons -description -bio';

// GET /api/courses  (?category= &featured=1 &q=)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured) filter.featured = true;
    if (req.query.q) {
      const rx = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: rx }, { instructor: rx }, { short: rx }];
    }

    const courses = await Course.find(filter).select(SUMMARY_FIELDS).lean();
    res.json({ count: courses.length, courses });
  } catch (err) {
    res.status(500).json({ error: 'Could not load courses' });
  }
});

// GET /api/courses/:id — full course + related
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findOne({ id: req.params.id }).select('-_id').lean();
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const related = await Course.find({ category: course.category, id: { $ne: course.id } })
      .select(SUMMARY_FIELDS).limit(3).lean();

    res.json({ course, related });
  } catch (err) {
    res.status(500).json({ error: 'Could not load course' });
  }
});

module.exports = router;
