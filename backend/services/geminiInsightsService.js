const { GoogleGenerativeAI } = require('@google/generative-ai');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MODEL_NAME = 'gemini-1.5-flash';

class GeminiInsightsService {
  
  static async getDashboardInsights() {
    try {
      // Fetch real data from database
      const orders = await Order.find();
      const products = await Product.find();
      const users = await User.find({ role: 'user' });
      
      // Calculate metrics
      const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const totalOrders = orders.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      
      // Get top products
      const productSales = {};
      orders.forEach(order => {
        order.items.forEach(item => {
          productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
        });
      });
      const topProducts = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, sales]) => ({ name, sales }));
      
      // Get low stock products
      const lowStock = products.filter(p => p.stock < 10 && p.stock > 0 && !p.isService);
      const outOfStock = products.filter(p => p.stock === 0 && !p.isService);
      
      // Calculate growth
      const last30Days = new Date();
      last30Days.setDate(last30Days.getDate() - 30);
      const recentRevenue = orders.filter(o => new Date(o.createdAt) > last30Days)
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const previousRevenue = orders.filter(o => new Date(o.createdAt) <= last30Days)
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const growthPercent = previousRevenue > 0 
        ? ((recentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1) 
        : 0;
      
      // Default insights (fallback if Gemini fails)
      const defaultInsights = {
        recommendations: [
          {
            product: topProducts[0]?.name || 'Products',
            reason: topProducts[0] 
              ? `High seller with ${topProducts[0].sales} units sold. Increase stock.`
              : 'Start adding products to your store',
            action: topProducts[0] ? 'Restock now' : 'Add Products',
            priority: 'high'
          },
          {
            product: lowStock[0]?.name || 'Inventory',
            reason: lowStock[0] 
              ? `Only ${lowStock[0].stock} units left. Risk of stockout.`
              : lowStock.length > 0 
                ? `${lowStock.length} items need reordering`
                : 'Inventory levels are healthy',
            action: lowStock[0] ? 'Reorder immediately' : 'Monitor stock',
            priority: lowStock[0] ? 'high' : 'medium'
          },
          {
            product: 'Marketing',
            reason: users.length > 0 
              ? `${users.length} customers, but only ${orders.length} orders. Improve conversion.`
              : 'No customers yet. Build your customer base.',
            action: 'Launch campaign',
            priority: 'medium'
          }
        ],
        predictedNextMonthSales: Math.round(totalRevenue * 1.15),
        forecastConfidence: 75,
        forecastTrend: growthPercent > 0 ? 'upward' : 'downward',
        insights: {
          message: `Sales ${growthPercent > 0 ? 'increased' : 'decreased'} by ${Math.abs(growthPercent)}%`,
          details: [`Revenue: $${totalRevenue.toLocaleString()}`, `Orders: ${totalOrders}`, `Growth: ${growthPercent}%`]
        },
        topProducts: topProducts,
        performance: {
          totalRevenue,
          averageOrderValue,
          growthPercent: parseFloat(growthPercent),
          totalOrders,
          recentOrders: orders.filter(o => new Date(o.createdAt) > last30Days).length
        },
        customerBehavior: {
          conversionRate: users.length > 0 ? ((orders.length / users.length) * 100).toFixed(1) : 0,
          repeatRate: 'N/A',
          totalCustomers: users.length,
          activeCustomers: orders.length
        },
        automatedResponses: [
          { situation: 'Order inquiry', response: 'Your order is being processed. You will receive updates via email.' },
          { situation: 'Technical issue', response: 'Our technical team will investigate and get back to you.' },
          { situation: 'Refund request', response: 'I have processed your refund request. Please allow 3-5 business days.' },
          { situation: 'Product availability', response: 'Let me check our inventory for you.' }
        ]
      };
      
      // Try Gemini API for enhanced insights (non-blocking)
      try {
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });
        
        const businessData = `
          Business Data:
          - Revenue: $${totalRevenue}
          - Orders: ${totalOrders}
          - Growth: ${growthPercent}%
          - Customers: ${users.length}
          - Top Products: ${topProducts.map(p => p.name).join(', ')}
        `;
        
        const prompt = `As a business analyst, provide 3 quick recommendations for this e-commerce store: ${businessData}. Keep each under 20 words.`;
        
        // Don't await - let it run in background, use default if it fails
        const result = await Promise.race([
          model.generateContent(prompt),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
        ]).catch(() => null);
        
        if (result) {
          const text = result.response.text();
          const lines = text.split('\n').filter(l => l.trim());
          if (lines.length >= 3) {
            defaultInsights.recommendations = lines.slice(0, 3).map((line, idx) => ({
              product: defaultInsights.recommendations[idx]?.product || 'System',
              reason: line.substring(0, 100),
              action: 'Review',
              priority: idx === 0 ? 'high' : 'medium'
            }));
          }
        }
      } catch (geminiError) {
        console.log('Gemini enhancement skipped:', geminiError.message);
      }
      
      return defaultInsights;
      
    } catch (error) {
      console.error('Gemini Insights Error:', error);
      return null;
    }
  }
}

module.exports = GeminiInsightsService;