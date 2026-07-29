/* One-time seeder: node seed.js
   Imports data/categories.json and data/courses.json into MongoDB.
   Safe to re-run — it upserts by id, so edits in the JSON flow into the DB. */
require('dotenv').config();
const connectDB = require('./db');
const { Category, Course } = require('./models');
const categories = require('./data/categories.json');
const courses = require('./data/courses.json');

(async () => {
  await connectDB();

  for (const cat of categories) {
    await Category.updateOne({ id: cat.id }, { $set: cat }, { upsert: true });
  }
  console.log(`Seeded ${categories.length} categories`);

  for (const course of courses) {
    await Course.updateOne({ id: course.id }, { $set: course }, { upsert: true });
  }
  console.log(`Seeded ${courses.length} courses`);

  console.log('Done.');
  process.exit(0);
})();
