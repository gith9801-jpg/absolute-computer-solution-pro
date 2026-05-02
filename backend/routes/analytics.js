const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

// Public stats
router.get('/public-stats', analyticsController.getPublicStats);

// Admin only routes
router.get('/stats', auth, analyticsController.getDashboardStats);
router.get('/ai-predictions', auth, analyticsController.getAIPredictions);
router.post('/ai-chat', auth, analyticsController.aiChat);

module.exports = router;