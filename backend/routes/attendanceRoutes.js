const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const auth = require('../middleware/auth');

router.use(auth);
router.post('/mark', attendanceController.markAttendance);
router.get('/my', attendanceController.getMyAttendance);
router.get('/course/:courseId', attendanceController.getCourseAttendance);
router.get('/session/:sessionId', attendanceController.getSessionAttendance);
router.get('/export/:courseId', attendanceController.exportAttendanceCSV);

module.exports = router;
