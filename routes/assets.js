const express = require('express');
const { body } = require('express-validator');
const { getAssets, getAsset, createAsset, updateAsset, deleteAsset } = require('../controllers/assetController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getAssets) // All authenticated users can view assets
  .post(
    authorize('it_staff', 'admin'),
    [
      body('assetCode').notEmpty().withMessage('Asset code is required'),
      body('name').notEmpty().withMessage('Name is required'),
      body('type').isIn(['Router', 'Switch', 'Firewall', 'UPS', 'Camera']).withMessage('Invalid asset type'),
      body('location').notEmpty().withMessage('Location is required'),
    ],
    createAsset
  );

router
  .route('/:id')
  .get(getAsset)
  .put(
    authorize('it_staff', 'admin'),
    [
      body('assetCode').optional().notEmpty().withMessage('Asset code cannot be empty'),
      body('name').optional().notEmpty().withMessage('Name cannot be empty'),
      body('type').optional().isIn(['Router', 'Switch', 'Firewall', 'UPS', 'Camera']).withMessage('Invalid asset type'),
      body('location').optional().notEmpty().withMessage('Location cannot be empty'),
    ],
    updateAsset
  )
  .delete(authorize('admin'), deleteAsset);

module.exports = router;
