const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title:    { type: String, required: true },
  duration: { type: String, default: '0m' },
  videoUrl: { type: String, default: '' },
  content:  { type: String, default: '' },
  order:    { type: Number, required: true },
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
  },
  description: { type: String, default: '' },
  tag:         { type: String, default: 'General' },
  emoji:       { type: String, default: '📚' },
  price:       { type: Number, default: 0 },        // 0 = free
  isFree:      { type: Boolean, default: false },
  thumbnail:   { type: String, default: '' },
  bgColor:     { type: String, default: '#E1F5EE' },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  lessons:     [lessonSchema],
  students:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  rating:      { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0 },
  duration:    { type: String, default: '0h' },     // total hours
  published:   { type: Boolean, default: true },
}, { timestamps: true });

// Virtual: student count
courseSchema.virtual('studentCount').get(function () {
  return this.students.length;
});

courseSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Course', courseSchema);
