const express = require('express');
const { markAttendance, getMyAttendance } = require('../controllers/attendanceController');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/mark', auth, markAttendance);
router.get('/my', auth, getMyAttendance);

module.exports = router;