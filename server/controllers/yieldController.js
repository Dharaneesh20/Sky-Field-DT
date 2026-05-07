const axios = require('axios');
const YieldPrediction = require('../models/YieldPrediction');

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// Realistic yield ranges (tonnes/acre) for Indian conditions
const YIELD_BENCHMARKS = {
  Rice: { min: 1.5, max: 3.5, avg: 2.5 },
  Wheat: { min: 1.2, max: 2.8, avg: 2.0 },
  Cotton: { min: 0.3, max: 0.8, avg: 0.5 },
  Sugarcane: { min: 20, max: 45, avg: 35 },
  Maize: { min: 1.5, max: 3.0, avg: 2.2 },
  Groundnut: { min: 0.8, max: 1.8, avg: 1.2 },
  Tomato: { min: 8, max: 20, avg: 14 },
  Onion: { min: 6, max: 18, avg: 12 },
};

// @route POST /api/yield/predict
const predictYield = async (req, res) => {
  try {
    const { crop, rainfall, temperature, soilType, landSize, humidity, season = 'Kharif' } = req.body;

    if (!crop || !landSize) {
      return res.status(400).json({ success: false, message: 'Crop and land size are required' });
    }

    let mlResult;
    try {
      const response = await axios.post(`${ML_URL}/predict-yield`, {
        crop, rainfall: parseFloat(rainfall), temperature: parseFloat(temperature),
        soil_type: soilType, land_size: parseFloat(landSize),
        humidity: parseFloat(humidity), season,
      }, { timeout: 10000 });
      mlResult = response.data;
    } catch {
      mlResult = getFallbackYield({ crop, rainfall, temperature, soilType, humidity });
    }

    const estimatedYield = parseFloat(mlResult.yield_per_acre?.toFixed(2)) || 0;
    const totalProduction = parseFloat((estimatedYield * parseFloat(landSize)).toFixed(2));

    const prediction = await YieldPrediction.create({
      userId: req.user._id,
      inputs: { crop, rainfall, temperature, soilType, landSize, humidity, season },
      estimatedYield,
      totalProduction,
      unit: 'tonnes/acre',
      confidence: mlResult.confidence || 0.80,
    });

    res.json({
      success: true,
      data: {
        predictionId: prediction._id,
        crop,
        landSize,
        estimatedYield,
        totalProduction,
        unit: 'tonnes/acre',
        confidence: prediction.confidence,
        benchmark: YIELD_BENCHMARKS[crop],
        monthlyForecast: generateMonthlyForecast(crop, estimatedYield),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/yield/history
const getYieldHistory = async (req, res) => {
  try {
    const history = await YieldPrediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getFallbackYield = ({ crop, rainfall, temperature, soilType, humidity }) => {
  const bench = YIELD_BENCHMARKS[crop] || { min: 1, max: 3, avg: 2 };
  let factor = 1.0;
  if (rainfall > 100 && rainfall < 300) factor += 0.1;
  if (temperature > 20 && temperature < 35) factor += 0.05;
  if (soilType === 'Loamy') factor += 0.15;
  if (humidity > 50 && humidity < 80) factor += 0.05;
  const yieldPerAcre = Math.min(bench.avg * factor, bench.max);
  return { yield_per_acre: parseFloat(yieldPerAcre.toFixed(2)), confidence: 0.78 };
};

const generateMonthlyForecast = (crop, baseYield) => {
  const months = ['Month 1', 'Month 2', 'Month 3', 'Month 4'];
  return months.map((m, i) => ({
    month: m,
    growthStage: ['Germination', 'Vegetative', 'Flowering', 'Harvest'][i],
    cumulativeYield: parseFloat((baseYield * ((i + 1) / 4)).toFixed(2)),
  }));
};

module.exports = { predictYield, getYieldHistory };
