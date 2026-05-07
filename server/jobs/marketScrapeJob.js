const cron = require('node-cron');
const { refreshMarketPrices } = require('../services/marketScraper');

const startMarketScrapeJob = () => {
  const schedule = process.env.MARKET_SCRAPE_CRON || '0 */6 * * *';
  if (schedule === 'off') return;

  cron.schedule(schedule, async () => {
    try {
      await refreshMarketPrices(['tamilnadu', 'chennai']);
    } catch (error) {
      console.error('Market scrape job failed:', error.message);
    }
  });

  refreshMarketPrices(['tamilnadu', 'chennai']).catch((error) => {
    console.error('Initial market scrape failed:', error.message);
  });
};

module.exports = { startMarketScrapeJob };
