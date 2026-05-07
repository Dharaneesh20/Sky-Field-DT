const express = require('express');
const router = express.Router();
const { getWeather, getForecast } = require('../controllers/weatherController');
const { protect } = require('../middleware/authMiddleware');

router.get('/forecast/:location', protect, getForecast);
router.get('/:location', protect, getWeather);

module.exports = router;
