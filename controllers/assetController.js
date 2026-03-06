const { validationResult } = require('express-validator');
const Asset = require('../models/Asset');

// GET /api/assets
exports.getAssets = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = parseInt(req.query.limit) || 0;
    const skip = page > 0 && limit > 0 ? (page - 1) * limit : 0;

    let query = Asset.find().sort({ createdAt: -1 });
    if (limit > 0) {
      query = query.skip(skip).limit(limit);
    }
    const assets = await query;

    const total = await Asset.countDocuments();
    res.json({ success: true, data: assets, total, page: page || 1, limit: limit || total });
  } catch (error) {
    next(error);
  }
};

// GET /api/assets/:id
exports.getAsset = async (req, res, next) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }
    res.json({ success: true, data: asset });
  } catch (error) {
    next(error);
  }
};

// POST /api/assets
exports.createAsset = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const asset = await Asset.create(req.body);
    res.status(201).json({ success: true, data: asset });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Asset code already exists' });
    }
    next(error);
  }
};

// PUT /api/assets/:id
exports.updateAsset = async (req, res, next) => {
  try {
    const asset = await Asset.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }
    res.json({ success: true, data: asset });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/assets/:id
exports.deleteAsset = async (req, res, next) => {
  try {
    const asset = await Asset.findByIdAndDelete(req.params.id);
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }
    res.json({ success: true, message: 'Asset deleted' });
  } catch (error) {
    next(error);
  }
};
