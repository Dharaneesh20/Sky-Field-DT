const mongoose = require('mongoose');

const cropPredictionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  inputs: {
    soilType: String,
    temperature: Number,
    humidity: Number,
    rainfall: Number,
    landSize: Number,
    pH: Number,
  },
  results: [
    {
      crop: String,
      confidence: Number,
      fertilizer: String,
      irrigation: String,
      season: String,
    },
  ],
  topCrop: String,
}, { timestamps: true });

cropPredictionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('CropPrediction', cropPredictionSchema);
