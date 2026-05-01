// API routes for campus activities
// Handles CRUD operations for student activities
// Endpoints: GET /api/activities, POST /api/activities, etc.

const express = require('express');
const router = express.Router();

// GET all activities
router.get('/', async (req, res) => {
  // TODO: Fetch all activities from database
  res.json({ message: 'Get all activities' });
});

// POST new activity
router.post('/', async (req, res) => {
  // TODO: Create new activity
  res.json({ message: 'Create new activity' });
});

module.exports = router;
