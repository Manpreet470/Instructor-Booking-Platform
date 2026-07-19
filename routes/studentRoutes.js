const express = require('express');
const router = express.Router();
const { getInstructors, getInstructorById, getInstructorAvailability } = require('../controllers/studentController');

router.get('/instructors', getInstructors);
router.get('/instructors/:id', getInstructorById);
router.get('/instructors/:id/availability', getInstructorAvailability);

module.exports = router;
