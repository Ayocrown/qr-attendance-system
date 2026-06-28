const Session = require('../models/Session');
const Course = require('../models/Course');
const QRGenerator = require('../utils/qrGenerator');
const qr = new QRGenerator(process.env.QR_SECRET);

/**
 * Generate QR code for a session
 */
exports.generateQR = async (req, res) => {
  try {
    const { courseId, duration = 60 } = req.body;

    // Validate course exists and user has permission
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.lecturerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Calculate expiration
    const expiresAt = new Date(Date.now() + duration * 1000);

    // Create session record
    const session = new Session({
      courseId,
      date: new Date(),
      startTime: new Date(),
      expiresAt,
      isActive: true
    });

    await session.save();

    // Generate QR code token
    const { qrDataURL, expiresAt: tokenExpiry } = await qr.generateQRCode(
      session._id.toString(),
      courseId,
      duration
    );

    // Store QR token reference in session
    session.qrToken = qrDataURL;
    await session.save();

    res.json({
      sessionId: session._id,
      courseCode: course.code,
      courseTitle: course.title,
      qrCodeUrl: qrDataURL,
      expiresAt: tokenExpiry,
      durationSeconds: duration
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get session by ID
 */
exports.getSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id).populate('courseId');
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Deactivate a session (end attendance)
 */
exports.deactivateSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    session.isActive = false;
    await session.save();

    res.json({ message: 'Session deactivated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * Get all sessions for a course
 */
exports.getSessionsForCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const sessions = await Session.find({ courseId }).sort({ date: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};