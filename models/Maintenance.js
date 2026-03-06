const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema(
  {
    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asset',
    },
    customAsset: {
      type: String,
      trim: true,
    },
    area: {
      type: String,
      trim: true,
    },
    customArea: {
      type: String,
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Maintenance content is required'],
      trim: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Maintenance', maintenanceSchema);
