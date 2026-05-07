const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: {
    type: String,
    enum: ['rain', 'drought', 'heatwave', 'wind', 'irrigation', 'pest', 'market'],
    required: true,
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  read: { type: Boolean, default: false },
  location: String,
  data: Object,  // additional context
}, { timestamps: true });

alertSchema.index({ userId: 1, read: 1, createdAt: -1 });

module.exports = mongoose.model('Alert', alertSchema);
