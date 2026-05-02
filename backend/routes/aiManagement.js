const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// AI Dashboard Data
router.get('/dashboard', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    // Return AI insights data
    const aiData = {
      summary: {
        criticalIssues: [],
        opportunityAreas: ['Start adding products', 'Create promotions', 'Engage with customers'],
        overallHealth: 'GOOD'
      },
      inventory: {
        lowStock: [],
        bestSellers: [],
        outOfStock: []
      },
      pricing: [],
      customers: {
        segments: {
          vip: [],
          regular: [],
          new: [],
          atRisk: []
        }
      },
      tasks: [
        { title: 'Add Products', description: 'Start adding products to your store', priority: 'HIGH' },
        { title: 'Configure Settings', description: 'Review and update store settings', priority: 'MEDIUM' }
      ],
      predictions: {
        currentMonth: { revenue: 0, orders: 0 },
        predictedNextMonth: { revenue: 0, orders: 0, growthRate: 0 },
        recommendations: ['Add more products to get AI predictions']
      },
      chatbotResponses: {
        sales: 'No sales data yet. Start selling to see insights!',
        inventory: 'No inventory data available.',
        customers: 'No customer data yet.',
        tasks: 'Complete your store setup to see tasks.'
      }
    };
    
    res.json(aiData);
  } catch (err) {
    console.error('AI Dashboard error:', err);
    res.status(500).json({ message: err.message });
  }
});

// AI Chat endpoint
router.post('/chat', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const { query } = req.body;
    const queryLower = query.toLowerCase();
    
    let response = {
      answer: "I'm your AI assistant. How can I help you manage your store today?",
      suggestions: ['Show me sales', 'Inventory status', 'Customer insights', 'Pending tasks']
    };
    
    if (queryLower.includes('sales') || queryLower.includes('revenue')) {
      response.answer = "Your sales data is ready. Go to the Analytics tab to see detailed sales reports and performance metrics.";
    } else if (queryLower.includes('inventory') || queryLower.includes('stock')) {
      response.answer = "Check your Products tab to manage inventory levels, add new products, and track stock status.";
    } else if (queryLower.includes('customer')) {
      response.answer = "View customer information in the Users tab. You can see all registered customers and their order history.";
    } else if (queryLower.includes('task')) {
      response.answer = "Your pending tasks are displayed in the AI panel. Complete them to improve your store performance.";
    } else if (queryLower.includes('help')) {
      response.answer = "I can help you with: Sales reports, Inventory management, Customer insights, and Task management. What would you like to know?";
    }
    
    res.json(response);
  } catch (err) {
    console.error('AI Chat error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get inventory insights
router.get('/inventory', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    res.json({
      lowStock: [],
      outOfStock: [],
      bestSellers: [],
      reorderSuggestions: []
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get pricing insights
router.get('/pricing', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    res.json([]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get customer insights
router.get('/customers', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    res.json({
      segments: { vip: [], regular: [], new: [], atRisk: [] },
      recommendations: []
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get automated tasks
router.get('/tasks', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    res.json([
      { title: 'Complete Store Setup', description: 'Add products and configure your store', priority: 'HIGH' },
      { title: 'Review Analytics', description: 'Check your store performance', priority: 'MEDIUM' }
    ]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get performance predictions
router.get('/predictions', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    res.json({
      currentMonth: { revenue: 0, orders: 0 },
      predictedNextMonth: { revenue: 0, orders: 0, growthRate: 0 },
      recommendations: ['Add products and start selling to get predictions']
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Execute automated action
router.post('/actions/:actionType', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    const { actionType } = req.params;
    console.log(`AI Action executed: ${actionType}`, { admin: req.user.id });
    
    res.json({ 
      success: true, 
      message: `Action ${actionType} executed successfully`,
      actionId: Date.now()
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;