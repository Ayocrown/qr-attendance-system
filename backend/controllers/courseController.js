const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

/**
 * Get all courses (filtered by role)
 */
exports.getCourses = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'lecturer') {
      query.lecturerId = req.user._id;
    }
    const courses = await Course.find(query).populate('lecturerId', 'name');
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get courses for current lecturer
 */
exports.getMyCourses = async (req, res) => {
  try {
    if (req.user.role !== 'lecturer') {
      return res.status(403).json({ error: 'Only lecturers can access this' });
    }
    const courses = await Course.find({ lecturerId: req.user._id });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get single course by ID
 */
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('lecturerId', 'name');
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Create a new course (lecturer only)
 */
exports.createCourse = async (req, res) => {
  try {
    if (req.user.role !== 'lecturer') {
      return res.status(403).json({ error: 'Only lecturers can create courses' });
    }

    const { code, title, description, schedule, location, semester, academicYear } = req.body;

    // Validate required fields
    if (!code || !title || !location || !location.lat || !location.lon) {
      return res.status(400).json({ error: 'Code, title, and location (lat/lon) are required' });
    }

    const course = new Course({
      code,
      title,
      lecturerId: req.user._id,
      description,
      schedule,
      location: {
        name: location.name || 'Classroom',
        lat: location.lat,
        lon: location.lon,
        radius: location.radius || 50
      },
      semester,
      academicYear
    });

    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Update course (lecturer only)
 */
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    if (course.lecturerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Enroll students via CSV or array
 */
exports.enrollStudents = async (req, res) => {
  try {
    const { studentIds } = req.body; // Array of student IDs

    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    if (course.lecturerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const results = {
      successful: [],
      failed: []
    };

    for (const studentId of studentIds) {
      try {
        // Find student by studentId
        const student = await User.findOne({ studentId, role: 'student' });
        if (!student) {
          results.failed.push({ studentId, reason: 'Student not found' });
          continue;
        }

        // Check if already enrolled
        const existing = await Enrollment.findOne({
          studentId: student._id,
          courseId: course._id,
          status: 'active'
        });

        if (existing) {
          results.failed.push({ studentId, reason: 'Already enrolled' });
          continue;
        }

        const enrollment = new Enrollment({
          studentId: student._id,
          courseId: course._id
        });

        await enrollment.save();
        results.successful.push({ studentId, name: student.name });
      } catch (err) {
        results.failed.push({ studentId, reason: err.message });
      }
    }

    res.json({
      message: `Enrolled ${results.successful.length} students`,
      results
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get enrolled students for a course
 */
exports.getEnrolledStudents = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    // Check permission
    if (course.lecturerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const enrollments = await Enrollment.find({
      courseId: course._id,
      status: 'active'
    }).populate('studentId', 'name studentId email');

    res.json({
      course: { code: course.code, title: course.title },
      students: enrollments.map(e => ({
        id: e.studentId._id,
        name: e.studentId.name,
        studentId: e.studentId.studentId,
        email: e.studentId.email,
        enrolledAt: e.enrolledAt
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};