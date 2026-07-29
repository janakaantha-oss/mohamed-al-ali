const express = require('express');
const router = express.Router();
const { User, Progress, Course, Message } = require('../models');

const ADMIN_KEY = process.env.ADMIN_KEY || '';

function requireAdmin(req, res, next) {
  if (!ADMIN_KEY) return res.status(503).json({ error: 'ADMIN_KEY is not configured on the server' });
  if (req.headers['x-admin-key'] !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Invalid admin key' });
  }
  next();
}

// GET /api/admin/overview  (header: x-admin-key)
router.get('/overview', requireAdmin, async (req, res) => {
  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [totalUsers, newThisWeek, activeThisWeek, users, messages, courseAgg, courses] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: weekAgo } }),
      User.countDocuments({ lastLoginAt: { $gte: weekAgo } }),
      User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(50).lean(),
      Message.find().sort({ receivedAt: -1 }).limit(20).lean(),
      Progress.aggregate([
        { $group: { _id: { courseId: '$courseId', userId: '$userId' }, lessons: { $sum: 1 } } },
        { $group: { _id: '$_id.courseId', learners: { $sum: 1 }, totalLessonsDone: { $sum: '$lessons' } } }
      ]),
      Course.find().select('-_id id title lessonsCount').lean()
    ]);

    const courseMap = Object.fromEntries(courses.map(c => [c.id, c]));
    const courseStats = courseAgg.map(a => {
      const c = courseMap[a._id] || { title: a._id, lessonsCount: 0 };
      return {
        courseId: a._id,
        title: c.title,
        learners: a.learners,
        totalLessonsDone: a.totalLessonsDone,
        avgCompletionPercent: c.lessonsCount
          ? Math.round((a.totalLessonsDone / (a.learners * c.lessonsCount)) * 100)
          : 0
      };
    }).sort((x, y) => y.learners - x.learners);

    res.json({
      stats: { totalUsers, newThisWeek, activeThisWeek },
      users,
      courseStats,
      messages
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not load overview' });
  }
});

// POST /api/admin/user-plan  { email, plan }  (header: x-admin-key)
// Manually grant/revoke access until Stripe is connected.
router.post('/user-plan', requireAdmin, async (req, res) => {
  try {
    const { email, plan } = req.body || {};
    const allowed = ['none', 'monthly', 'annual', 'team'];
    if (!email || !allowed.includes(plan)) {
      return res.status(400).json({ error: `email and plan (${allowed.join(', ')}) are required` });
    }
    const user = await User.findOneAndUpdate(
      { email: String(email).trim().toLowerCase() },
      { $set: { plan } },
      { new: true }
    ).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'No account with that email' });
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ error: 'Could not update plan' });
  }
});

module.exports = router;
