const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { Course, User, Progress } = require('../models');
const { JWT_SECRET } = require('../middleware/auth');
const { embedUrl } = require('../video');

const SUMMARY_FIELDS = '-_id -lessons -description -bio';
const PAID_PLANS = ['monthly', 'annual', 'team'];

/* Soft auth: identify the user if a token is present, but never reject. */
async function softUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return await User.findById(payload.id).lean();
  } catch {
    return null;
  }
}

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

// GET /api/courses/:id — full course. Video URLs are gated server-side.
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findOne({ id: req.params.id }).select('-_id').lean();
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const user = await softUser(req);
    const hasPlan = !!user && PAID_PLANS.includes(user.plan);

    // Trailer is always public
    course.trailerEmbed = embedUrl(course.trailerHost, course.trailerId);
    delete course.trailerId;
    delete course.trailerHost;

    // Lessons: only send an embed URL the viewer is entitled to see
    course.lessons = course.lessons.map(l => {
      const unlocked = l.free || hasPlan;
      const out = {
        n: l.n,
        title: l.title,
        duration: l.duration,
        free: !!l.free,
        unlocked,
        hasVideo: !!l.videoId
      };
      if (unlocked) out.embed = embedUrl(l.videoHost, l.videoId);
      return out;
    });

    // Attach this user's completed lessons, if logged in
    let completedLessons = [];
    if (user) {
      const rows = await Progress.find({ userId: user._id, courseId: course.id })
        .select('-_id lessonN').lean();
      completedLessons = rows.map(r => r.lessonN).sort((a, b) => a - b);
    }

    const related = await Course.find({ category: course.category, id: { $ne: course.id } })
      .select(SUMMARY_FIELDS).limit(3).lean();

    res.json({
      course,
      related,
      viewer: { loggedIn: !!user, hasPlan, completedLessons }
    });
  } catch (err) {
    res.status(500).json({ error: 'Could not load course' });
  }
});

module.exports = router;
