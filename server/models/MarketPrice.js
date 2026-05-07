const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema({
  crop: { type: String, required: true },
  mandi: { type: String, required: true },
  state: { type: String, default: 'Tamil Nadu' },
  price: { type: Number, required: true },   // price per quintal in INR
  unit: { type: String, default: 'quintal' },
  source: { type: String, default: 'seed' },
  fetchedAt: { type: Date, default: Date.now },
  date: { type: Date, default: Date.now },
  variety: String,
  minPrice: Number,
  maxPrice: Number,
  trend: [
    {
      date: Date,
      price: Number,
    },
  ],
});

marketPriceSchema.index({ crop: 1, date: -1 });
marketPriceSchema.index({ mandi: 1 });

module.exports = mongoose.model('MarketPrice', marketPriceSchema);
