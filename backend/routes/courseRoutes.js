const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const auth = require('../middleware/auth');

router.use(auth);
router.get('/', courseController.getCourses);
router.get('/my', courseController.getMyCourses);
router.get('/:id', courseController.getCourse);
router.post('/', courseController.createCourse);
router.put('/:id', courseController.updateCourse);
router.post('/:id/enroll', courseController.enrollStudents);
router.get('/:id/students', courseController.getEnrolledStudents);

module.exports = router;
