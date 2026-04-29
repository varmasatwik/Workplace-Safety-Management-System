const express = require('express');
const router = express.Router();
const {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
} = require('../controllers/incidentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getIncidents)
  .post(protect, createIncident);

router.route('/:id')
  .get(protect, getIncidentById)
  .put(protect, authorize('supervisor', 'admin'), updateIncident);

module.exports = router;
