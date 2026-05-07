const mongoose = require('mongoose');

const yieldPredictionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  inputs: {
    crop: String,
    rainfall: Number,
    temperature: Number,
    soilType: String,
    landSize: Number,
    humidity: Number,
    season: String,
  },
  estimatedYield: Number,       // tonnes per acre
  totalProduction: Number,      // estimatedYield * landSize
  unit: { type: String, default: 'tonnes/acre' },
  confidence: Number,
}, { timestamps: true });

yieldPredictionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('YieldPrediction', yieldPredictionSchema);
