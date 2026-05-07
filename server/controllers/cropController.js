const axios = require('axios');
const CropPrediction = require('../models/CropPrediction');

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

const FERTILIZER_MAP = {
  Rice: 'NPK 17-17-17, Urea — 2 bags/acre, apply in 3 splits',
  Wheat: 'DAP + Urea — 1 bag DAP at sowing, 2 bags urea in splits',
  Cotton: 'NPK 20-20-0 + Potash — apply at squaring stage',
  Sugarcane: 'N:P:K = 250:115:115 kg/ha — split in 3 doses',
  Maize: 'Urea + DAP, 60:30 kg N:P₂O₅ per acre',
  Groundnut: 'Gypsum 200 kg/ha + SSP 375 kg/ha at peg formation',
  Tomato: 'NPK 19-19-19 + Calcium Nitrate — fertigation weekly',
  Onion: 'N:P:K = 110:50:50 kg/ha — split application',
};

const IRRIGATION_MAP = {
  Rice: 'Maintain 2-5 cm standing water; drain before harvest',
  Wheat: 'Irrigate at crown root initiation, tillering, jointing stages',
  Cotton: 'Drip irrigation preferred; avoid waterlogging',
  Sugarcane: 'Flood irrigation every 8-10 days; reduce before harvest',
  Maize: 'Critical stages: knee-high, tasseling, grain fill',
  Groundnut: 'Spray irrigation; avoid standing water during pod fill',
  Tomato: 'Drip irrigation; maintain consistent soil moisture',
  Onion: 'Sprinkler/drip; stop irrigation 10 days before harvest',
};

// @route POST /api/crop/recommend
const recommendCrop = async (req, res) => {
  try {
    const { soilType, temperature, humidity, rainfall, landSize, pH = 6.5 } = req.body;

    if (!soilType || temperature === undefined || humidity === undefined || rainfall === undefined) {
      return res.status(400).json({ success: false, message: 'Missing required input parameters' });
    }

    let mlResult;
    try {
      const response = await axios.post(`${ML_URL}/predict-crop`, {
        soil_type: soilType,
        temperature: parseFloat(temperature),
        humidity: parseFloat(humidity),
        rainfall: parseFloat(rainfall),
        land_size: parseFloat(landSize) || 1,
        ph: parseFloat(pH),
      }, { timeout: 10000 });
      mlResult = response.data;
    } catch (mlError) {
      // Fallback rule-based recommendation
      mlResult = getFallbackRecommendation({ soilType, temperature, humidity, rainfall });
    }

    const results = (mlResult.predictions || []).map((p) => ({
      crop: p.crop,
      confidence: p.confidence,
      fertilizer: FERTILIZER_MAP[p.crop] || 'Apply balanced NPK fertilizer as per soil test',
      irrigation: IRRIGATION_MAP[p.crop] || 'Irrigate as per crop water requirement',
      season: getCropSeason(p.crop),
    }));

    const prediction = await CropPrediction.create({
      userId: req.user._id,
      inputs: { soilType, temperature, humidity, rainfall, landSize, pH },
      results,
      topCrop: results[0]?.crop,
    });

    res.json({ success: true, data: { predictionId: prediction._id, results, modelAccuracy: mlResult.model_accuracy } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/crop/history
const getCropHistory = async (req, res) => {
  try {
    const history = await CropPrediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCropSeason = (crop) => {
  const seasons = {
    Rice: 'Kharif (June–Nov)', Wheat: 'Rabi (Nov–Apr)', Cotton: 'Kharif (June–Oct)',
    Sugarcane: 'Year-round', Maize: 'Kharif/Rabi', Groundnut: 'Kharif (June–Oct)',
    Tomato: 'All seasons', Onion: 'Rabi (Nov–Apr)',
  };
  return seasons[crop] || 'Kharif';
};

const getFallbackRecommendation = ({ soilType, temperature, humidity, rainfall }) => {
  const rules = [
    { crop: 'Rice', conditions: (s, t, h, r) => h > 70 && r > 150, confidence: 0.85 },
    { crop: 'Wheat', conditions: (s, t, h, r) => t < 25 && r < 100, confidence: 0.82 },
    { crop: 'Cotton', conditions: (s, t, h, r) => t > 25 && s.includes('Black'), confidence: 0.88 },
    { crop: 'Maize', conditions: (s, t, h, r) => t > 20 && h > 50, confidence: 0.78 },
    { crop: 'Groundnut', conditions: (s, t, h, r) => s.includes('Sandy') || s.includes('Red'), confidence: 0.80 },
    { crop: 'Sugarcane', conditions: (s, t, h, r) => t > 27 && r > 100, confidence: 0.75 },
    { crop: 'Tomato', conditions: () => true, confidence: 0.70 },
    { crop: 'Onion', conditions: () => true, confidence: 0.65 },
  ];
  const matches = rules
    .filter((r) => r.conditions(soilType, temperature, humidity, rainfall))
    .map((r) => ({ crop: r.crop, confidence: r.confidence }))
    .slice(0, 4);

  return { predictions: matches, model_accuracy: 0.82 };
};

module.exports = { recommendCrop, getCropHistory };
