const { validationResult } = require('express-validator');
const Incident = require('../models/Incident');

// GET /api/incidents
exports.getIncidents = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = parseInt(req.query.limit) || 0;
    const skip = page > 0 && limit > 0 ? (page - 1) * limit : 0;

    let query = Incident.find()
      .populate('asset', 'assetCode name type')
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    if (limit > 0) {
      query = query.skip(skip).limit(limit);
    }
    const incidents = await query;

    const total = await Incident.countDocuments();
    res.json({ success: true, data: incidents, total, page: page || 1, limit: limit || total });
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents/:id
exports.getIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('asset', 'assetCode name type location')
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email');
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }
    res.json({ success: true, data: incident });
  } catch (error) {
    next(error);
  }
};

// POST /api/incidents
exports.createIncident = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // Set reportedBy to current user
    req.body.reportedBy = req.user._id;
    const incident = await Incident.create(req.body);

    const populated = await incident.populate([
      { path: 'asset', select: 'assetCode name type' },
      { path: 'reportedBy', select: 'name email' },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// PUT /api/incidents/:id
exports.updateIncident = async (req, res, next) => {
  try {
    // If status is being set to Resolved, record resolvedAt timestamp
    if (req.body.status === 'Resolved' || req.body.status === 'Closed') {
      req.body.resolvedAt = new Date();
    }

    const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('asset', 'assetCode name type')
      .populate('reportedBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }
    res.json({ success: true, data: incident });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/incidents/:id
exports.deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }
    res.json({ success: true, message: 'Incident deleted' });
  } catch (error) {
    next(error);
  }
};
