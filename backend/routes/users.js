const express = require('express');
const router  = express.Router();
const User    = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// GET /api/users/dashboard  — current user's dashboard data
router.get('/dashboard', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('enrolledCourses.course', 'title emoji tag duration lessons');

    const totalEnrolled   = user.enrolledCourses.length;
    const completed       = user.enrolledCourses.filter((e) => e.progress === 100).length;
    const hoursLearned    = user.enrolledCourses.reduce((sum, e) => {
      const hrs = parseFloat((e.course?.duration || '0h').replace('h', '')) || 0;
      return sum + Math.round(hrs * (e.progress / 100));
    }, 0);

    res.json({
      success: true,
      dashboard: {
        name:           user.name,
        streak:         user.streak,
        totalEnrolled,
        completed,
        hoursLearned,
        enrolledCourses: user.enrolledCourses,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/profile  — update name / avatar
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, avatar },
      { new: true, runValidators: true }
    );
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/users/password  — change password
router.put('/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.matchPassword(currentPassword)))
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/users  — admin: list all users
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
