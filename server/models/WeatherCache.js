const mongoose = require('mongoose');

const weatherCacheSchema = new mongoose.Schema({
  location: { type: String, required: true, lowercase: true, trim: true },
  lat: Number,
  lon: Number,
  current: { type: Object },
  forecast: { type: Array },
  fetchedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
});

weatherCacheSchema.index({ location: 1, expiresAt: 1 });

module.exports = mongoose.model('WeatherCache', weatherCacheSchema);
