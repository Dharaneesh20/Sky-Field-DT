const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  type: {
    type: String,
    enum: ['crop', 'yield', 'market', 'weather', 'full'],
    default: 'full',
  },
  sections: {
    farmerDetails: Object,
    cropRecommendation: Object,
    yieldPrediction: Object,
    weatherSummary: Object,
    marketInsights: Object,
  },
  generatedAt: { type: Date, default: Date.now },
}, { timestamps: true });

reportSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
