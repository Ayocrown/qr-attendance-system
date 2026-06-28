const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Get all courses (filtered by role)
router.get('/', courseController.getCourses);

// Get courses for current lecturer
router.get('/my', courseController.getMyCourses);

// Get single course
router.get('/:id', courseController.getCourse);

// Create course (lecturer only)
router.post('/', courseController.createCourse);

// Update course (lecturer only)
router.put('/:id', courseController.updateCourse);

// Enroll students (lecturer only)
router.post('/:id/enroll', courseController.enrollStudents);

// Get enrolled students
router.get('/:id/students', courseController.getEnrolledStudents);

module.exports = router;