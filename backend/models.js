const mongoose = require('mongoose');

/* ---------- Category ---------- */
const categorySchema = new mongoose.Schema({
  id:      { type: String, required: true, unique: true, index: true },
  name:    { type: String, required: true },
  nameAr:  String,
  tagline: String,
  icon:    String
}, { versionKey: false });

/* ---------- Course ---------- */
const lessonSchema = new mongoose.Schema({
  n:        Number,
  title:    String,
  duration: String,
  free:     { type: Boolean, default: false },
  videoUrl: String            // fill this when you connect Vimeo/Mux/YouTube
}, { _id: false });

const courseSchema = new mongoose.Schema({
  id:              { type: String, required: true, unique: true, index: true },
  title:           { type: String, required: true },
  instructor:      String,
  instructorTitle: String,
  category:        { type: String, index: true },
  featured:        { type: Boolean, default: false },
  flagship:        { type: Boolean, default: false },
  level:           String,
  duration:        String,
  lessonsCount:    Number,
  rating:          Number,
  students:        Number,
  short:           String,
  description:     String,
  bio:             String,
  trailerNote:     String,
  trailerUrl:      String,    // fill when video host is connected
  lessons:         [lessonSchema]
}, { versionKey: false });

/* ---------- User ---------- */
const userSchema = new mongoose.Schema({
  name:         { type: String, required: true },
  email:        { type: String, required: true, unique: true, lowercase: true, index: true },
  passwordHash: { type: String, required: true },
  plan:         { type: String, default: 'none' },   // none | monthly | annual | team
  createdAt:    { type: Date, default: Date.now },
  lastLoginAt:  Date,
  loginCount:   { type: Number, default: 0 }
}, { versionKey: false });

/* ---------- Lesson progress ---------- */
const progressSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  courseId:    { type: String, index: true, required: true },
  lessonN:     { type: Number, required: true },
  completedAt: { type: Date, default: Date.now }
}, { versionKey: false });
progressSchema.index({ userId: 1, courseId: 1, lessonN: 1 }, { unique: true });

/* ---------- Contact message ---------- */
const messageSchema = new mongoose.Schema({
  name:       String,
  email:      String,
  subject:    String,
  message:    String,
  receivedAt: { type: Date, default: Date.now }
}, { versionKey: false });

module.exports = {
  Category: mongoose.model('Category', categorySchema),
  Course:   mongoose.model('Course', courseSchema),
  User:     mongoose.model('User', userSchema),
  Message:  mongoose.model('Message', messageSchema),
  Progress: mongoose.model('Progress', progressSchema)
};
