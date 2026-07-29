const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { Progress, Course } = require('../models');

// POST /api/progress  { courseId, lessonN }  -> mark a lesson complete
router.post('/', requireAuth, async (req, res) => {
  try {
    const { courseId, lessonN } = req.body || {};
    if (!courseId || !lessonN) {
      return res.status(400).json({ error: 'courseId and lessonN are required' });
    }

    const course = await Course.findOne({ id: courseId }).select('lessonsCount').lean();
    if (!course) return res.status(404).json({ error: 'Course not found' });

    await Progress.updateOne(
      { userId: req.user.id, courseId, lessonN },
      { $setOnInsert: { completedAt: new Date() } },
      { upsert: true }
    );

    const done = await Progress.countDocuments({ userId: req.user.id, courseId });
    res.json({ ok: true, completed: done, total: course.lessonsCount, percent: Math.round((done / course.lessonsCount) * 100) });
  } catch (err) {
    res.status(500).json({ error: 'Could not save progress' });
  }
});

// GET /api/progress/me -> the logged-in user's progress across all courses
router.get('/me', requireAuth, async (req, res) => {
  try {
    const rows = await Progress.find({ userId: req.user.id }).select('-_id courseId lessonN completedAt').lean();

    const byCourse = {};
    for (const r of rows) {
      byCourse[r.courseId] = byCourse[r.courseId] || { completedLessons: [], count: 0 };
      byCourse[r.courseId].completedLessons.push(r.lessonN);
      byCourse[r.courseId].count++;
    }

    const courses = await Course.find({ id: { $in: Object.keys(byCourse) } })
      .select('-_id id title lessonsCount').lean();

    const progress = courses.map(c => ({
      courseId: c.id,
      title: c.title,
      completed: byCourse[c.id].count,
      total: c.lessonsCount,
      percent: Math.round((byCourse[c.id].count / c.lessonsCount) * 100),
      completedLessons: byCourse[c.id].completedLessons.sort((a, b) => a - b)
    }));

    res.json({ progress });
  } catch (err) {
    res.status(500).json({ error: 'Could not load progress' });
  }
});

module.exports = router;
