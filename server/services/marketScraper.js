const axios = require('axios');
const cheerio = require('cheerio');
const MarketPrice = require('../models/MarketPrice');

const BASE_URL = 'https://vegetablemarketprice.com/market';
const DEFAULT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

const MARKET_NAME_MAP = {
  tamilnadu: 'Tamil Nadu',
  chennai: 'Chennai',
  madurai: 'Madurai',
  coimbatore: 'Coimbatore',
  salem: 'Salem',
  trichy: 'Trichy',
  tirunelveli: 'Tirunelveli',
};

const getMarketMandiName = (market) => MARKET_NAME_MAP[market] || titleCase(market);

const titleCase = (value) => value
  .split('-')
  .map((part) => part ? part[0].toUpperCase() + part.slice(1) : part)
  .join(' ');

const normalizeText = (value) => value.replace(/\s+/g, ' ').trim();

const parsePrice = (value) => {
  const cleaned = value.replace(/,/g, '');
  const match = cleaned.match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : null;
};

const findPriceTable = ($) => {
  let target = null;
  $('table').each((_, table) => {
    const headers = $(table)
      .find('thead th')
      .map((_, th) => normalizeText($(th).text()).toLowerCase())
      .get();

    const hasVeg = headers.some((h) => h.includes('vegetable') || h.includes('item'));
    const hasPrice = headers.some((h) => h.includes('price') || h.includes('rs'));

    if (hasVeg && hasPrice) {
      target = table;
      return false;
    }
    return true;
  });

  return target;
};

const parseTodayPrices = (html) => {
  const $ = cheerio.load(html);
  const table = findPriceTable($) || $('table').first();
  if (!table || $(table).length === 0) return [];

  const headers = $(table)
    .find('thead th')
    .map((_, th) => normalizeText($(th).text()).toLowerCase())
    .get();

  let vegIndex = headers.findIndex((h) => h.includes('vegetable') || h.includes('item'));
  let priceIndex = headers.findIndex((h) => h.includes('price') || h.includes('rs'));

  const rows = $(table).find('tbody tr').length ? $(table).find('tbody tr') : $(table).find('tr').slice(1);

  const results = [];
  rows.each((_, row) => {
    const cells = $(row).find('td').map((_, td) => normalizeText($(td).text())).get();
    if (cells.length < 2) return;

    if (vegIndex < 0 || vegIndex >= cells.length) vegIndex = 0;
    if (priceIndex < 0 || priceIndex >= cells.length) priceIndex = 1;

    const vegetable = cells[vegIndex];
    const price = parsePrice(cells[priceIndex]);
    if (!vegetable || price === null) return;

    results.push({ vegetable, price });
  });

  return results;
};

const fetchTodayPrices = async (market) => {
  const url = `${BASE_URL}/${market}/today`;
  const response = await axios.get(url, { headers: DEFAULT_HEADERS, timeout: 15000 });
  return parseTodayPrices(response.data);
};

const upsertPrices = async (market, prices) => {
  const mandi = getMarketMandiName(market);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const operations = prices.map((item) => ({
    updateOne: {
      filter: { crop: item.vegetable, mandi, date: today },
      update: {
        $set: {
          crop: item.vegetable,
          mandi,
          state: 'Tamil Nadu',
          price: item.price,
          unit: 'kg',
          source: 'vegetablemarketprice.com',
          fetchedAt: new Date(),
          date: today,
        },
      },
      upsert: true,
    },
  }));

  if (operations.length === 0) return [];
  await MarketPrice.bulkWrite(operations, { ordered: false });
  return prices;
};

const refreshMarketPrices = async (markets, options = {}) => {
  const force = options.force === true;
  const ttlMinutes = parseInt(process.env.MARKET_SCRAPE_TTL_MINUTES || '360', 10);
  const results = [];

  for (const market of markets) {
    const mandi = getMarketMandiName(market);
    const latest = await MarketPrice.findOne({ mandi, source: 'vegetablemarketprice.com' })
      .sort({ fetchedAt: -1 });

    const isFresh = latest && (Date.now() - latest.fetchedAt.getTime()) < ttlMinutes * 60 * 1000;
    if (!force && isFresh) {
      results.push({ market, skipped: true });
      continue;
    }

    const prices = await fetchTodayPrices(market);
    await upsertPrices(market, prices);
    results.push({ market, count: prices.length });
  }

  return results;
};

module.exports = { refreshMarketPrices, getMarketMandiName };
