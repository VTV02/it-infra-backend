const { validationResult } = require('express-validator');
const Maintenance = require('../models/Maintenance');
const Asset = require('../models/Asset');

// GET /api/maintenance
exports.getMaintenanceRecords = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = parseInt(req.query.limit) || 0;
    const skip = page > 0 && limit > 0 ? (page - 1) * limit : 0;

    let query = Maintenance.find()
      .populate('asset', 'assetCode name type')
      .populate('performedBy', 'name email')
      .sort({ date: -1 });
    if (limit > 0) {
      query = query.skip(skip).limit(limit);
    }
    const records = await query;

    const total = await Maintenance.countDocuments();
    res.json({ success: true, data: records, total, page: page || 1, limit: limit || total });
  } catch (error) {
    next(error);
  }
};

// GET /api/maintenance/:id
exports.getMaintenanceRecord = async (req, res, next) => {
  try {
    const record = await Maintenance.findById(req.params.id)
      .populate('asset', 'assetCode name type location')
      .populate('performedBy', 'name email');
    if (!record) {
      return res.status(404).json({ success: false, message: 'Maintenance record not found' });
    }
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// POST /api/maintenance
exports.createMaintenance = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    req.body.performedBy = req.user._id;
    const record = await Maintenance.create(req.body);

    // Update the asset's lastMaintenance date
    if (req.body.asset) {
      await Asset.findByIdAndUpdate(req.body.asset, {
        lastMaintenance: record.date || new Date(),
      });
    }

    const populated = await record.populate([
      { path: 'asset', select: 'assetCode name type' },
      { path: 'performedBy', select: 'name email' },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// PUT /api/maintenance/:id
exports.updateMaintenance = async (req, res, next) => {
  try {
    const record = await Maintenance.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate('asset', 'assetCode name type')
      .populate('performedBy', 'name email');
    if (!record) {
      return res.status(404).json({ success: false, message: 'Maintenance record not found' });
    }
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/maintenance/:id
exports.deleteMaintenance = async (req, res, next) => {
  try {
    const record = await Maintenance.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Maintenance record not found' });
    }
    res.json({ success: true, message: 'Maintenance record deleted' });
  } catch (error) {
    next(error);
  }
};
