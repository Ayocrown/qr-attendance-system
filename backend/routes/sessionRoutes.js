const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const auth = require('../middleware/auth');

router.use(auth);
router.post('/generate', sessionController.generateQR);
router.get('/:id', sessionController.getSession);
router.put('/:id/deactivate', sessionController.deactivateSession);
router.get('/course/:courseId', sessionController.getSessionsForCourse);

module.exports = router;
