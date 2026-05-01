// API routes for campus buildings
// Handles building data, locations, and 3D coordinates
// Endpoints: GET /api/buildings, GET /api/buildings/:id, etc.

const express = require('express');
const router = express.Router();

// GET all buildings
router.get('/', async (req, res) => {
  // TODO: Fetch all buildings with coordinates
  res.json({ message: 'Get all buildings' });
});

// GET specific building
router.get('/:id', async (req, res) => {
  // TODO: Fetch specific building details
  res.json({ message: `Get building ${req.params.id}` });
});

module.exports = router;
