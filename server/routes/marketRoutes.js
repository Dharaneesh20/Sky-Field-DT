const express = require('express');
const router = express.Router();
const { getMarketPrices, getCropTrend, predictCropPrice, scrapeMarketPrices, getVegetableList } = require('../controllers/marketController');
const { protect } = require('../middleware/authMiddleware');

router.get('/prices', protect, getMarketPrices);
router.get('/vegetables', protect, getVegetableList);
router.get('/trends/:crop', protect, getCropTrend);
router.get('/predict/:crop', protect, predictCropPrice);
router.post('/scrape', protect, scrapeMarketPrices);

module.exports = router;
