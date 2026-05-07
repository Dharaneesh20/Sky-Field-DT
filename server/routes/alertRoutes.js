const express = require('express');
const router = express.Router();
const { getAlerts, markAlertRead, markAllRead } = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getAlerts);
router.put('/read-all', protect, markAllRead);
router.put('/:id/read', protect, markAlertRead);

module.exports = router;
