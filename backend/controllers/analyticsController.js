const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Testimonial = require('../models/Testimonial');
const AIAutomationService = require('../services/aiAutomationService');
const GeminiInsightsService = require('../services/geminiInsightsService'); // Added Gemini integration

// Public stats - no authentication required
exports.getPublicStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    res.json({
      yearsExperience: 15,
      happyCustomers: totalUsers,
      totalOrders: totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0
    });
  } catch (err) {
    console.error('Error fetching public stats:', err);
    res.status(500).json({ message: err.message });
  }
};

// Admin stats - requires authentication
exports.getDashboardStats = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalRevenue = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    const topProducts = await Product.find()
      .sort({ salesCount: -1 })
      .limit(5);
    
    const recentOrders = await Order.find()
      .populate('user', 'username')
      .sort({ createdAt: -1 })
      .limit(10);
    
    const monthlySales = await Order.aggregate([
      {
        $group: {
          _id: { $month: '$createdAt' },
          total: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      }
    ]);
    
    res.json({
      totalOrders,
      totalUsers,
      totalRevenue: totalRevenue[0]?.total || 0,
      topProducts,
      recentOrders,
      monthlySales
    });
  } catch (err) {
    console.error('Error fetching dashboard stats:', err);
    res.status(500).json({ message: err.message });
  }
};

// AI Chat endpoint - Working version with real data
exports.aiChat = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ message: 'Query is required' });
    }
    
    console.log('AI Query:', query);
    
    // Process the query with AI service
    const answer = await AIAutomationService.processQuery(query, req.user.role);
    
    // Generate context-aware suggestions
    let suggestions = [];
    const queryLower = query.toLowerCase();
    
    if (queryLower.includes('sales')) {
      suggestions = ['Show inventory status', 'Customer analytics', 'Top products'];
    } else if (queryLower.includes('inventory')) {
      suggestions = ['Auto-reorder low stock', 'Sales report', 'Product performance'];
    } else if (queryLower.includes('customer')) {
      suggestions = ['Customer retention', 'Sales report', 'Send promotions'];
    } else if (queryLower.includes('order')) {
      suggestions = ['Process pending orders', 'Sales report', 'Shipping status'];
    } else {
      suggestions = ['Sales report', 'Inventory status', 'Customer analytics', 'Pending orders', 'Business health'];
    }
    
    res.json({
      answer: answer,
      suggestions: suggestions,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('AI Chat error:', err);
    res.status(500).json({ 
      answer: 'Sorry, I encountered an error. Please try again.',
      suggestions: ['Sales report', 'Inventory status', 'Customer stats']
    });
  }
};

// AI Predictions with Gemini Integration - Updated
exports.getAIPredictions = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Try to get insights from Gemini AI first
    let geminiInsights = null;
    try {
      geminiInsights = await GeminiInsightsService.getDashboardInsights();
      console.log('Gemini insights loaded successfully');
    } catch (geminiError) {
      console.error('Gemini error, using fallback:', geminiError.message);
    }
    
    // If Gemini succeeded, return its insights
    if (geminiInsights && geminiInsights.recommendations && geminiInsights.recommendations.length > 0) {
      return res.json(geminiInsights);
    }
    
    // Fallback to original logic if Gemini fails
    const products = await Product.find();
    const orders = await Order.find();
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const topProducts = products.sort((a, b) => b.salesCount - a.salesCount).slice(0, 5);
    const lowPerforming = products.filter(p => p.salesCount === 0).slice(0, 5);
    
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);
    const recentRevenue = orders.filter(o => new Date(o.createdAt) > last30Days)
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const previousRevenue = orders.filter(o => new Date(o.createdAt) <= last30Days)
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const growthPercent = previousRevenue > 0 ? ((recentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1) : 0;
    
    res.json({
      recommendations: topProducts.slice(0, 3).map(p => ({
        product: p.name,
        reason: `High sales volume with ${p.salesCount} units sold. Consider increasing stock.`,
        action: 'Restock',
        priority: 'high'
      })),
      predictedNextMonthSales: Math.round(totalRevenue * 1.15),
      forecastConfidence: 75,
      forecastTrend: growthPercent > 0 ? 'upward' : 'downward',
      insights: { message: `Sales ${growthPercent > 0 ? 'increased' : 'decreased'} by ${Math.abs(growthPercent)}%` },
      topProducts: topProducts,
      lowPerformingItems: lowPerforming,
      customerBehavior: { conversionRate: 'N/A', repeatRate: 'N/A' },
      performance: { totalRevenue, growthPercent },
      automatedResponses: [
        { situation: 'Order inquiry', response: 'Your order is being processed. You will receive updates via email.' },
        { situation: 'Technical issue', response: 'Our technical team will investigate and get back to you.' }
      ]
    });
  } catch (err) {
    console.error('AI Predictions error:', err);
    res.json({ 
      recommendations: [], 
      predictedNextMonthSales: 0, 
      insights: { message: 'Add more data' },
      automatedResponses: [
        { situation: 'General inquiry', response: 'Thank you for contacting support. How can I help you?' }
      ]
    });
  }
};