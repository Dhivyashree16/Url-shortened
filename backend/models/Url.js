const mongoose = require('mongoose');

const urlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: true,
    trim: true
  },
  shortCode: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  customAlias: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  password: {
    type: String,
    default: null
  },
  isABTest: {
    type: Boolean,
    default: false
  },
  abTestVariants: [{
    url: String,
    weight: {
      type: Number,
      default: 50
    },
    clicks: {
      type: Number,
      default: 0
    }
  }],
  clicks: {
    type: Number,
    default: 0
  },
  visits: [{
    timestamp: {
      type: Date,
      default: Date.now
    },
    userAgent: String,
    device: String,
    browser: String,
    ip: String
  }],
  lastVisited: {
    type: Date
  },
  qrCode: {
    type: String
  },
  expiryDate: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Url', urlSchema);
