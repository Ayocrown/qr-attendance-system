const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Generate QR code for a session
router.post('/generate', sessionController.generateQR);

// Get session details
router.get('/:id', sessionController.getSession);

// Deactivate session (end attendance)
router.put('/:id/deactivate', sessionController.deactivateSession);

// Get all sessions for a course
router.get('/course/:courseId', sessionController.getSessionsForCourse);

module.exports = router;