const MarketPrice = require('../models/MarketPrice');
const { refreshMarketPrices, getMarketMandiName } = require('../services/marketScraper');

const CROPS = ['Rice', 'Wheat', 'Cotton', 'Sugarcane', 'Maize', 'Groundnut', 'Tomato', 'Onion'];
const MANDIS = ['Chennai', 'Madurai', 'Coimbatore', 'Salem', 'Trichy', 'Tirunelveli'];

// Base prices per quintal (INR) — realistic 2024 ranges
const BASE_PRICES = {
  Rice: 2200, Wheat: 2150, Cotton: 6500, Sugarcane: 350,
  Maize: 1900, Groundnut: 5500, Tomato: 1200, Onion: 1800,
};

const seedMarketData = async () => {
  const count = await MarketPrice.countDocuments();
  if (count > 100) return;

  const records = [];
  for (const crop of CROPS) {
    for (const mandi of MANDIS) {
      const trend = [];
      let currentPrice = BASE_PRICES[crop] * (0.9 + Math.random() * 0.2);
      for (let d = 29; d >= 0; d--) {
        const date = new Date();
        date.setDate(date.getDate() - d);
        currentPrice = currentPrice * (0.97 + Math.random() * 0.06);
        trend.push({ date, price: Math.round(currentPrice) });
      }
      records.push({
        crop, mandi, state: 'Tamil Nadu',
        price: trend[trend.length - 1].price,
        minPrice: Math.round(trend[trend.length - 1].price * 0.92),
        maxPrice: Math.round(trend[trend.length - 1].price * 1.08),
        unit: crop === 'Sugarcane' ? 'tonne' : 'quintal',
        date: new Date(),
        trend,
      });
    }
  }
  await MarketPrice.insertMany(records);
  console.log('✅ Market data seeded');
};

// @route GET /api/market/prices
const getMarketPrices = async (req, res) => {
  try {
    const { state = 'Tamil Nadu', crop, market = 'tamilnadu' } = req.query;
    const mandi = getMarketMandiName(market);

    await refreshMarketPrices([market]);

    const filter = { state, mandi };
    if (crop) filter.crop = crop;

    let prices = await MarketPrice.find(filter)
      .sort({ date: -1, fetchedAt: -1 })
      .select('-trend');

    if (prices.length === 0) {
      await seedMarketData();
      prices = await MarketPrice.find({ state })
        .sort({ date: -1 })
        .select('-trend');
    }

    // Group by crop to get latest per crop
    const latestByCrop = {};
    prices.forEach((p) => {
      if (!latestByCrop[p.crop]) latestByCrop[p.crop] = p;
    });

    res.json({ success: true, data: Object.values(latestByCrop) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/market/trends/:crop
const getCropTrend = async (req, res) => {
  try {
    await seedMarketData();
    const { crop } = req.params;
    const { mandi = 'Chennai' } = req.query;

    const record = await MarketPrice.findOne({ crop, mandi });
    if (!record) {
      return res.status(404).json({ success: false, message: 'No data found' });
    }

    res.json({ success: true, data: { crop, mandi, trend: record.trend, currentPrice: record.price } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/market/predict/:crop
const predictCropPrice = async (req, res) => {
  try {
    const { crop } = req.params;
    const record = await MarketPrice.findOne({ crop, mandi: 'Chennai' });
    if (!record) {
      return res.status(404).json({ success: false, message: 'No data found' });
    }

    // Simple linear regression on last 30 days
    const trend = record.trend.slice(-30);
    const n = trend.length;
    const prices = trend.map((t) => t.price);
    const avgPrice = prices.reduce((a, b) => a + b, 0) / n;
    const lastPrice = prices[n - 1];
    const momentum = (lastPrice - prices[0]) / prices[0]; // 30-day momentum

    const forecast = [];
    let projectedPrice = lastPrice;
    for (let d = 1; d <= 30; d++) {
      projectedPrice = projectedPrice * (1 + (momentum / 30) + (Math.random() - 0.48) * 0.02);
      const date = new Date();
      date.setDate(date.getDate() + d);
      forecast.push({ date, price: Math.round(projectedPrice) });
    }

    const bestSellDay = forecast.reduce((best, f) => (f.price > best.price ? f : best));
    res.json({
      success: true,
      data: {
        crop, currentPrice: lastPrice, avgPrice: Math.round(avgPrice),
        trend30Day: trend, forecast30Day: forecast, bestSellDay,
        recommendation: projectedPrice > lastPrice
          ? `📈 Prices expected to rise — consider holding ${crop} for ${7 + Math.floor(Math.random() * 14)} more days`
          : `📉 Prices may fall — consider selling ${crop} in the next 7 days`,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/market/scrape
const scrapeMarketPrices = async (req, res) => {
  try {
    const market = (req.query.market || 'tamilnadu').toLowerCase();
    const data = await refreshMarketPrices([market], { force: true });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/market/vegetables
const getVegetableList = async (req, res) => {
  try {
    const market = (req.query.market || 'tamilnadu').toLowerCase();
    const mandi = getMarketMandiName(market);
    await refreshMarketPrices([market]);

    const vegetables = await MarketPrice.distinct('crop', { mandi });
    res.json({ success: true, data: vegetables.sort() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getMarketPrices, getCropTrend, predictCropPrice, scrapeMarketPrices, getVegetableList };
