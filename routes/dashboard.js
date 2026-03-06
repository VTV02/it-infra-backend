const express = require('express');
const { getStats, getStaffOverview, getStaffIncidents, resetStaffPassword } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All authenticated users can view dashboard stats
router.get('/stats', protect, getStats);

// Admin-only: staff overview for management dashboard
router.get('/staff-overview', protect, authorize('admin'), getStaffOverview);

// Admin-only: get incidents for a specific staff member
router.get('/staff/:id/incidents', protect, authorize('admin'), getStaffIncidents);
router.put('/staff/:id/reset-password', protect, authorize('admin'), resetStaffPassword);

module.exports = router;
