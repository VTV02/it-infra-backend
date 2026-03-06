const express = require('express');
const { body } = require('express-validator');
const { getDeploymentPlans, getDeploymentPlan, createDeploymentPlan, updateDeploymentPlan, deleteDeploymentPlan } = require('../controllers/deploymentPlanController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getDeploymentPlans)
  .post(
    authorize('it_staff', 'admin'),
    [
      body('title').notEmpty().withMessage('Title is required'),
      body('scheduledDate').notEmpty().withMessage('Scheduled date is required'),
    ],
    createDeploymentPlan
  );

router
  .route('/:id')
  .get(getDeploymentPlan)
  .put(authorize('it_staff', 'admin'), updateDeploymentPlan)
  .delete(authorize('it_staff', 'admin'), deleteDeploymentPlan);

module.exports = router;
