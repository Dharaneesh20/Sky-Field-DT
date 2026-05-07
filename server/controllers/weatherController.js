const axios = require('axios');
const WeatherCache = require('../models/WeatherCache');
const Alert = require('../models/Alert');

const OWM_BASE = 'https://api.openweathermap.org/data/2.5';
const CACHE_TTL_MINUTES = 30;

const generateFarmingAdvice = (weather) => {
  const advice = [];
  const temp = weather.main?.temp;
  const humidity = weather.main?.humidity;
  const windSpeed = weather.wind?.speed;
  const rain = weather.rain?.['1h'] || 0;

  if (temp > 38) advice.push('🌡️ Extreme heat — irrigate crops early morning or evening');
  if (temp < 15) advice.push('❄️ Cold weather — protect sensitive crops with mulching');
  if (humidity > 85) advice.push('💧 High humidity — risk of fungal diseases, apply fungicide');
  if (humidity < 30) advice.push('🏜️ Low humidity — increase irrigation frequency');
  if (windSpeed > 10) advice.push('💨 Strong winds — avoid spraying pesticides today');
  if (rain > 5) advice.push('🌧️ Heavy rain expected — delay fertilizer application');
  if (advice.length === 0) advice.push('✅ Weather conditions are favorable for farming activities');

  return advice;
};

// @route GET /api/weather/:location
const getWeather = async (req, res) => {
  try {
    const location = req.params.location.toLowerCase().trim();
    const now = new Date();

    // Check cache first
    const cached = await WeatherCache.findOne({
      location,
      expiresAt: { $gt: now },
    });

    if (cached) {
      return res.json({
        success: true,
        fromCache: true,
        data: {
          current: cached.current,
          advice: generateFarmingAdvice(cached.current),
        },
      });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey || apiKey === 'your_openweathermap_api_key_here') {
      // Return mock data if no API key
      const mockData = getMockWeatherData(location);
      return res.json({ success: true, mock: true, data: mockData });
    }

    const response = await axios.get(`${OWM_BASE}/weather`, {
      params: { q: `${location},IN`, appid: apiKey, units: 'metric' },
      timeout: 5000,
    });

    const weatherData = response.data;

    // Cache the result
    const expiresAt = new Date(now.getTime() + CACHE_TTL_MINUTES * 60 * 1000);
    await WeatherCache.findOneAndUpdate(
      { location },
      { current: weatherData, fetchedAt: now, expiresAt, lat: weatherData.coord?.lat, lon: weatherData.coord?.lon },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      fromCache: false,
      data: {
        current: weatherData,
        advice: generateFarmingAdvice(weatherData),
      },
    });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ success: false, message: 'Location not found' });
    }
    // Fallback to mock on API failure
    const mockData = getMockWeatherData(req.params.location);
    res.json({ success: true, mock: true, data: mockData });
  }
};

// @route GET /api/weather/forecast/:location
const getForecast = async (req, res) => {
  try {
    const location = req.params.location.toLowerCase().trim();
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey || apiKey === 'your_openweathermap_api_key_here') {
      return res.json({ success: true, mock: true, data: getMockForecastData(location) });
    }

    const response = await axios.get(`${OWM_BASE}/forecast`, {
      params: { q: `${location},IN`, appid: apiKey, units: 'metric', cnt: 40 },
      timeout: 5000,
    });

    res.json({ success: true, data: response.data });
  } catch (error) {
    res.json({ success: true, mock: true, data: getMockForecastData(req.params.location) });
  }
};

const getMockWeatherData = (location) => {
  const temp = 28 + Math.random() * 10;
  const current = {
    name: location,
    main: { temp: parseFloat(temp.toFixed(1)), feels_like: temp - 2, humidity: 65 + Math.floor(Math.random() * 20), pressure: 1013 },
    weather: [{ main: 'Clouds', description: 'partly cloudy', icon: '02d' }],
    wind: { speed: 3 + Math.random() * 5 },
    visibility: 10000,
    clouds: { all: 40 },
    dt: Date.now() / 1000,
    sys: { country: 'IN', sunrise: Date.now() / 1000 - 21600, sunset: Date.now() / 1000 + 21600 },
  };
  return { current, advice: generateFarmingAdvice(current) };
};

const getMockForecastData = (location) => {
  const days = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const temp = 26 + Math.random() * 12;
    days.push({
      dt: date.getTime() / 1000,
      dt_txt: date.toISOString(),
      main: { temp: parseFloat(temp.toFixed(1)), temp_min: temp - 3, temp_max: temp + 3, humidity: 60 + Math.floor(Math.random() * 25) },
      weather: [{ main: i % 3 === 0 ? 'Rain' : 'Clouds', description: i % 3 === 0 ? 'light rain' : 'partly cloudy', icon: i % 3 === 0 ? '10d' : '02d' }],
      wind: { speed: 2 + Math.random() * 6 },
      pop: i % 3 === 0 ? 0.7 : 0.1,
    });
  }
  return { city: { name: location, country: 'IN' }, list: days };
};

module.exports = { getWeather, getForecast };
