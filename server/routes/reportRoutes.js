const express = require('express');
const router = express.Router();
const { generateReport, getReports, getReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.post('/generate', protect, generateReport);
router.get('/', protect, getReports);
router.get('/:id', protect, getReport);

module.exports = router;
