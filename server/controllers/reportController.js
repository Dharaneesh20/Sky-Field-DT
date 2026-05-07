const Report = require('../models/Report');

// @route POST /api/reports/generate
const generateReport = async (req, res) => {
  try {
    const { title, sections, type = 'full' } = req.body;

    const report = await Report.create({
      userId: req.user._id,
      title: title || `SkyField AI Report — ${new Date().toLocaleDateString('en-IN')}`,
      type,
      sections: {
        farmerDetails: sections?.farmerDetails || {},
        cropRecommendation: sections?.cropRecommendation || {},
        yieldPrediction: sections?.yieldPrediction || {},
        weatherSummary: sections?.weatherSummary || {},
        marketInsights: sections?.marketInsights || {},
      },
    });

    res.status(201).json({
      success: true,
      message: 'Report generated successfully',
      data: report,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/reports
const getReports = async (req, res) => {
  try {
    const reports = await Report.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('-sections');
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @route GET /api/reports/:id
const getReport = async (req, res) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { generateReport, getReports, getReport };
