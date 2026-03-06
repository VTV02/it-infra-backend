const express = require('express');
const { body } = require('express-validator');
const { getMaintenanceRecords, getMaintenanceRecord, createMaintenance, updateMaintenance, deleteMaintenance } = require('../controllers/maintenanceController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getMaintenanceRecords)
  .post(
    authorize('it_staff', 'admin'),
    [
      body('content').notEmpty().withMessage('Content is required'),
    ],
    createMaintenance
  );

router
  .route('/:id')
  .get(getMaintenanceRecord)
  .put(
    authorize('it_staff', 'admin'),
    [
      body('content').optional().notEmpty().withMessage('Content cannot be empty'),
    ],
    updateMaintenance
  )
  .delete(authorize('it_staff', 'admin'), deleteMaintenance);

module.exports = router;
