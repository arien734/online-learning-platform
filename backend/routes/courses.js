const express  = require('express');
const router   = express.Router();
const Course   = require('../models/Course');
const User     = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// GET /api/courses — all published courses
router.get('/', async (req, res) => {
  try {
    const { tag, search } = req.query;
    let query = { published: true };
    if (tag)    query.tag    = tag;
    if (search) query.title  = { $regex: search, $options: 'i' };

    const courses = await Course.find(query)
      .populate('instructor', 'name avatar')
      .select('-lessons');                // don't return full lesson list in catalog
    res.json({ success: true, count: courses.length, courses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/courses/:id — single course with lessons
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('instructor', 'name avatar');
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    res.json({ success: true, course });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/courses — create course (instructor/admin only)
router.post('/', protect, authorize('instructor', 'admin'), async (req, res) => {
  try {
    const course = await Course.create({ ...req.body, instructor: req.user.id });
    res.status(201).json({ success: true, course });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/courses/:id — update course (owner or admin)
router.put('/:id', protect, async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorised to edit this course' });

    course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, course });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/courses/:id
router.delete('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorised' });
    await course.deleteOne();
    res.json({ success: true, message: 'Course deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/courses/:id/enroll  (protected)
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    const user = await User.findById(req.user.id);
    const alreadyEnrolled = user.enrolledCourses.find(
      (e) => e.course.toString() === req.params.id
    );
    if (alreadyEnrolled)
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });

    user.enrolledCourses.push({ course: course._id });
    await user.save({ validateBeforeSave: false });

    if (!course.students.includes(req.user.id)) {
      course.students.push(req.user.id);
      await course.save();
    }

    res.json({ success: true, message: 'Enrolled successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/courses/:id/progress  — update lesson progress
router.put('/:id/progress', protect, async (req, res) => {
  try {
    const { lessonId, progress } = req.body;
    const user = await User.findById(req.user.id);
    const enrolled = user.enrolledCourses.find(
      (e) => e.course.toString() === req.params.id
    );
    if (!enrolled)
      return res.status(400).json({ success: false, message: 'Not enrolled in this course' });

    if (lessonId && !enrolled.completedLessons.includes(lessonId)) {
      enrolled.completedLessons.push(lessonId);
    }
    if (typeof progress === 'number') enrolled.progress = progress;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, message: 'Progress updated', progress: enrolled.progress });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
