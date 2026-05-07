const Alert = require('../models/Alert');

// @route GET /api/alerts
const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    const unreadCount = await Alert.countDocuments({ userId: req.user._id, read: false });
    res.json({ success: true, data: alerts, unreadCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route PUT /api/alerts/:id/read
const markAlertRead = async (req, res) => {
  try {
    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { read: true },
      { new: true }
    );
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
    res.json({ success: true, data: alert });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route PUT /api/alerts/read-all
const markAllRead = async (req, res) => {
  try {
    await Alert.updateMany({ userId: req.user._id, read: false }, { read: true });
    res.json({ success: true, message: 'All alerts marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Called internally to generate weather-based alerts
const generateWeatherAlerts = async (userId, location, weatherData) => {
  const alerts = [];
  const temp = weatherData?.main?.temp;
  const humidity = weatherData?.main?.humidity;
  const windSpeed = weatherData?.wind?.speed;
  const rain = weatherData?.rain?.['1h'] || 0;

  if (temp > 40) {
    alerts.push({ userId, type: 'heatwave', title: '🌡️ Heatwave Alert', message: `Temperature is ${temp}°C in ${location}. Irrigate crops early morning and evening.`, severity: 'high', location });
  }
  if (rain > 10) {
    alerts.push({ userId, type: 'rain', title: '🌧️ Heavy Rain Alert', message: `Heavy rain expected in ${location}. Drain fields and delay fertilizer application.`, severity: 'high', location });
  }
  if (windSpeed > 12) {
    alerts.push({ userId, type: 'wind', title: '💨 Strong Wind Warning', message: `Wind speed ${windSpeed} m/s in ${location}. Avoid pesticide spraying today.`, severity: 'medium', location });
  }
  if (humidity < 25) {
    alerts.push({ userId, type: 'drought', title: '🏜️ Low Humidity Alert', message: `Humidity at ${humidity}% — risk of drought stress. Increase irrigation frequency.`, severity: 'medium', location });
  }

  if (alerts.length > 0) {
    await Alert.insertMany(alerts);
  }
};

module.exports = { getAlerts, markAlertRead, markAllRead, generateWeatherAlerts };
