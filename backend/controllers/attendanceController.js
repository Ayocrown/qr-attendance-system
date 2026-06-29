const Attendance = require('../models/Attendance');
const Session = require('../models/Session');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const QRGenerator = require('../utils/qrGenerator');
const { isWithinGeoFence } = require('../utils/geoValidator');
const qr = new QRGenerator(process.env.QR_SECRET);

exports.markAttendance = async (req, res) => {
  try {
    const { token, latitude, longitude } = req.body;
    const studentId = req.user._id;

    const decoded = qr.validateToken(token);
    if (!decoded.valid) {
      return res.status(400).json({ error: decoded.error });
    }

    const session = await Session.findById(decoded.payload.sessionId).populate('courseId');
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (!session.isActive) {
      return res.status(400).json({ error: 'Session is no longer active' });
    }

    const now = Date.now();
    if (now > session.expiresAt.getTime()) {
      return res.status(400).json({ error: 'QR code has expired' });
    }

    const course = session.courseId;
    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Location data required' });
    }

    const insideFence = isWithinGeoFence(
      latitude,
      longitude,
      course.location.lat,
      course.location.lon,
      course.location.radius || 50,
      10
    );

    if (!insideFence) {
      console.warn(`Geo-fence violation: Student ${studentId}, Session ${session._id}`);
      return res.status(400).json({
        error: 'You must be within the classroom area to mark attendance'
      });
    }

    const enrollment = await Enrollment.findOne({
      studentId,
      courseId: course._id,
      status: 'active'
    });

    if (!enrollment) {
      return res.status(403).json({ error: 'You are not enrolled in this course' });
    }

    const existing = await Attendance.findOne({
      sessionId: session._id,
      studentId
    });

    if (existing) {
      return res.status(409).json({ error: 'Attendance already marked for this session' });
    }

    const attendance = new Attendance({
      sessionId: session._id,
      studentId,
      scanTime: new Date(),
      latitude,
      longitude,
      status: 'present'
    });

    await attendance.save();

    res.json({
      success: true,
      message: `Attendance recorded for ${course.code} - ${course.title}`,
      attendanceId: attendance._id,
      timestamp: attendance.scanTime
    });
  } catch (error) {
    console.error('Attendance marking error:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.user._id })
      .populate({
        path: 'sessionId',
        populate: { path: 'courseId', select: 'code title' }
      })
      .sort({ scanTime: -1 });

    const formatted = records.map(record => ({
      id: record._id,
      course: record.sessionId?.courseId?.code || 'Unknown',
      courseTitle: record.sessionId?.courseId?.title || 'Unknown',
      date: record.scanTime,
      status: record.status
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCourseAttendance = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { startDate, endDate, studentId } = req.query;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (course.lecturerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized to view this course' });
    }

    const query = { courseId };
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const sessions = await Session.find(query).sort({ date: -1 });
    const sessionIds = sessions.map(s => s._id);

    const enrollments = await Enrollment.find({ courseId, status: 'active' }).populate('studentId');
    const students = enrollments.map(e => e.studentId);

    let targetStudents = students;
    if (studentId) {
      targetStudents = students.filter(s => s._id.toString() === studentId);
    }

    const attendanceData = await Promise.all(targetStudents.map(async (student) => {
      const attended = await Attendance.countDocuments({
        sessionId: { $in: sessionIds },
        studentId: student._id
      });

      return {
        studentId: student._id,
        studentName: student.name,
        attended,
        totalSessions: sessions.length,
        percentage: sessions.length > 0 ? Math.round((attended / sessions.length) * 100) : 0
      };
    }));

    attendanceData.sort((a, b) => b.percentage - a.percentage);

    res.json({
      course: {
        id: course._id,
        code: course.code,
        title: course.title
      },
      sessions: sessions.length,
      students: attendanceData.length,
      data: attendanceData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSessionAttendance = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findById(sessionId).populate('courseId');
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (session.courseId.lecturerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const attendanceRecords = await Attendance.find({ sessionId })
      .populate('studentId', 'name studentId');

    const enrolled = await Enrollment.countDocuments({
      courseId: session.courseId._id,
      status: 'active'
    });

    res.json({
      session: {
        id: session._id,
        date: session.date,
        expiresAt: session.expiresAt
      },
      course: {
        code: session.courseId.code,
        title: session.courseId.title
      },
      statistics: {
        totalEnrolled: enrolled,
        present: attendanceRecords.length,
        absent: enrolled - attendanceRecords.length,
        attendanceRate: enrolled > 0 ? Math.round((attendanceRecords.length / enrolled) * 100) : 0
      },
      records: attendanceRecords.map(r => ({
        studentName: r.studentId?.name || 'Unknown',
        studentId: r.studentId?.studentId || 'Unknown',
        scanTime: r.scanTime,
        status: r.status
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.exportAttendanceCSV = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    if (course.lecturerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const sessions = await Session.find({ courseId }).sort({ date: 1 });
    const enrollments = await Enrollment.find({ courseId, status: 'active' }).populate('studentId');

    let csv = 'Student ID,Student Name,';
    sessions.forEach(s => {
      csv += `${s.date.toLocaleDateString()} ${s.startTime.toLocaleTimeString()},`;
    });
    csv += 'Total Present,Attendance Percentage\n';

    for (const enrollment of enrollments) {
      const student = enrollment.studentId;
      let row = `${student.studentId || student._id},${student.name},`;
      let presentCount = 0;

      for (const session of sessions) {
        const attended = await Attendance.findOne({
          sessionId: session._id,
          studentId: student._id
        });
        row += attended ? 'Present,' : 'Absent,';
        if (attended) presentCount++;
      }

      const percentage = sessions.length > 0 ? Math.round((presentCount / sessions.length) * 100) : 0;
      row += `${presentCount},${percentage}%\n`;
      csv += row;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=attendance_${course.code}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
