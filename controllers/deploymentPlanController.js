const { validationResult } = require('express-validator');
const DeploymentPlan = require('../models/DeploymentPlan');

// GET /api/deployment-plans
exports.getDeploymentPlans = async (req, res, next) => {
  try {
    const plans = await DeploymentPlan.find()
      .populate('createdBy', 'name email')
      .sort({ scheduledDate: -1 });
    res.json({ success: true, data: plans });
  } catch (error) {
    next(error);
  }
};

// GET /api/deployment-plans/:id
exports.getDeploymentPlan = async (req, res, next) => {
  try {
    const plan = await DeploymentPlan.findById(req.params.id)
      .populate('createdBy', 'name email');
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Deployment plan not found' });
    }
    res.json({ success: true, data: plan });
  } catch (error) {
    next(error);
  }
};

// POST /api/deployment-plans
exports.createDeploymentPlan = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    req.body.createdBy = req.user._id;
    const plan = await DeploymentPlan.create(req.body);

    const populated = await plan.populate({ path: 'createdBy', select: 'name email' });

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// PUT /api/deployment-plans/:id
exports.updateDeploymentPlan = async (req, res, next) => {
  try {
    const plan = await DeploymentPlan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email');
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Deployment plan not found' });
    }
    res.json({ success: true, data: plan });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/deployment-plans/:id
exports.deleteDeploymentPlan = async (req, res, next) => {
  try {
    const plan = await DeploymentPlan.findByIdAndDelete(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Deployment plan not found' });
    }
    res.json({ success: true, message: 'Deployment plan deleted' });
  } catch (error) {
    next(error);
  }
};
