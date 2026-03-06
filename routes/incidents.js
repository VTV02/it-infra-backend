const express = require('express');
const { body } = require('express-validator');
const { getIncidents, getIncident, createIncident, updateIncident, deleteIncident } = require('../controllers/incidentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getIncidents) // All authenticated users can view incidents
  .post(
    [
      body('description').notEmpty().withMessage('Description is required'),
      body('priority').isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Invalid priority'),
      // Either asset or customAsset must be provided
      body().custom((value) => {
        if (!value.asset && !value.customAsset) throw new Error('Asset or custom asset name is required');
        return true;
      }),
    ],
    createIncident // Any authenticated user (including employees) can create
  );

router
  .route('/:id')
  .get(getIncident)
  .put(
    authorize('it_staff', 'admin'),
    [
      body('description').optional().notEmpty().withMessage('Description cannot be empty'),
      body('priority').optional().isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Invalid priority'),
      body('status').optional().isIn(['New', 'In Progress', 'Resolved', 'Closed']).withMessage('Invalid status'),
    ],
    updateIncident
  )
  .delete(authorize('it_staff', 'admin'), deleteIncident);

module.exports = router;
