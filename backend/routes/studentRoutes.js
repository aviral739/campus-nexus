// API routes for student data
// Handles student information, schedules, and locations
// Endpoints: GET /api/students, GET /api/students/:id, etc.

const express = require('express');
const router = express.Router();

// GET all students
router.get('/', async (req, res) => {
  // TODO: Fetch all students
  res.json({ message: 'Get all students' });
});

// GET specific student
router.get('/:id', async (req, res) => {
  // TODO: Fetch specific student details
  res.json({ message: `Get student ${req.params.id}` });
});

module.exports = router;
