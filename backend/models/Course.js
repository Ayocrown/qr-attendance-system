const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  lecturerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: String,
  schedule: {
    day: String,
    startTime: String,
    endTime: String
  },
  location: {
    name: String,
    lat: { type: Number, required: true },
    lon: { type: Number, required: true },
    radius: { type: Number, default: 50 }
  },
  semester: String,
  academicYear: String,
  createdAt: { type: Date, default: Date.now }
});

courseSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Course', courseSchema);
