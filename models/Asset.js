const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    assetCode: {
      type: String,
      required: [true, 'Asset code is required'],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Asset name is required'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Asset type is required'],
      enum: ['Router', 'Switch', 'Firewall', 'UPS', 'Camera'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Good', 'Warning', 'Broken'],
      default: 'Good',
    },
    installedDate: {
      type: Date,
      default: Date.now,
    },
    lastMaintenance: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Asset', assetSchema);
