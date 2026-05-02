const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

class AIService {
  // Analyze sales performance
  static async analyzeSalesPerformance(products, orders) {
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
    
    // Calculate sales trends
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);
    const recentOrders = orders.filter(o => new Date(o.createdAt) > last30Days);
    const previousOrders = orders.filter(o => new Date(o.createdAt) <= last30Days);
    
    const recentRevenue = recentOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const previousRevenue = previousOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    
    const growthPercent = previousRevenue > 0 ? ((recentRevenue - previousRevenue) / previousRevenue * 100).toFixed(1) : 0;
    
    return {
      totalRevenue,
      averageOrderValue,
      recentRevenue,
      previousRevenue,
      growthPercent,
      totalOrders: orders.length,
      recentOrders: recentOrders.length
    };
  }

  // Identify top performing products
  static async getTopProducts(products, orders) {
    const productSales = new Map();
    
    orders.forEach(order => {
      order.items.forEach(item => {
        const productId = item.product?._id || item.product;
        if (!productSales.has(productId)) {
          productSales.set(productId, { quantity: 0, revenue: 0, name: item.name });
        }
        const current = productSales.get(productId);
        current.quantity += item.quantity;
        current.revenue += (item.price * item.quantity);
        productSales.set(productId, current);
      });
    });
    
    const sortedProducts = Array.from(productSales.entries())
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.revenue - a.revenue);
    
    return sortedProducts.slice(0, 5);
  }

  // Identify low performing products
  static async getLowPerformingProducts(products, orders) {
    const soldProductIds = new Set();
    orders.forEach(order => {
      order.items.forEach(item => {
        soldProductIds.add(item.product?._id || item.product);
      });
    });
    
    const unsoldProducts = products.filter(p => !soldProductIds.has(p._id) && !p.isService);
    return unsoldProducts.slice(0, 5);
  }

  // Analyze customer behavior
  static async analyzeCustomerBehavior(users, orders) {
    const activeUsers = users.filter(u => u.role === 'user');
    const usersWithOrders = new Set();
    orders.forEach(order => usersWithOrders.add(order.user?.toString()));
    
    const returningCustomers = orders.reduce((acc, order) => {
      const userId = order.user?.toString();
      if (userId) {
        acc[userId] = (acc[userId] || 0) + 1;
      }
      return acc;
    }, {});
    
    const repeatCustomers = Object.values(returningCustomers).filter(count => count > 1).length;
    
    return {
      totalUsers: activeUsers.length,
      usersWithOrders: usersWithOrders.size,
      conversionRate: activeUsers.length > 0 ? ((usersWithOrders.size / activeUsers.length) * 100).toFixed(1) : 0,
      repeatCustomers,
      repeatRate: usersWithOrders.size > 0 ? ((repeatCustomers / usersWithOrders.size) * 100).toFixed(1) : 0
    };
  }

  // Generate AI recommendations
  static async generateRecommendations(products, topProducts, lowPerforming, salesData, customerData) {
    const recommendations = [];
    
    // Stock recommendations
    if (topProducts.length > 0) {
      recommendations.push({
        type: 'inventory',
        priority: 'high',
        product: topProducts[0].name,
        reason: `Top-selling product with ${topProducts[0].quantity} units sold. Increase stock by 50% to meet demand.`,
        action: 'Increase stock levels'
      });
    }
    
    // Promotional recommendations
    if (lowPerforming.length > 0) {
      recommendations.push({
        type: 'promotion',
        priority: 'medium',
        product: lowPerforming[0].name,
        reason: 'Low sales volume. Consider running a promotion or discount.',
        action: 'Create flash sale'
      });
    }
    
    // Marketing recommendations
    if (customerData.conversionRate < 10) {
      recommendations.push({
        type: 'marketing',
        priority: 'high',
        reason: `Low conversion rate at ${customerData.conversionRate}%. Improve user experience and checkout process.`,
        action: 'Optimize checkout flow'
      });
    }
    
    // Inventory recommendations
    if (salesData.growthPercent > 20) {
      recommendations.push({
        type: 'inventory',
        priority: 'high',
        reason: `Sales up ${salesData.growthPercent}% last month. Increase inventory for top products.`,
        action: 'Stock up on bestsellers'
      });
    }
    
    // Pricing recommendations
    if (salesData.averageOrderValue < 100) {
      recommendations.push({
        type: 'pricing',
        priority: 'medium',
        reason: `Low average order value ($${salesData.averageOrderValue}). Consider upsell strategies.`,
        action: 'Implement bundle deals'
      });
    }
    
    return recommendations;
  }

  // Generate sales forecast using simple moving average
  static async generateSalesForecast(orders) {
    const monthlySales = {};
    orders.forEach(order => {
      const month = new Date(order.createdAt).getMonth();
      if (!monthlySales[month]) monthlySales[month] = 0;
      monthlySales[month] += order.totalAmount || 0;
    });
    
    const last3Months = [];
    const currentMonth = new Date().getMonth();
    for (let i = 1; i <= 3; i++) {
      const monthIndex = (currentMonth - i + 12) % 12;
      if (monthlySales[monthIndex]) {
        last3Months.push(monthlySales[monthIndex]);
      }
    }
    
    const movingAverage = last3Months.length > 0 
      ? last3Months.reduce((a, b) => a + b, 0) / last3Months.length 
      : 0;
    
    const growthFactor = last3Months.length >= 2 
      ? (last3Months[0] - last3Months[last3Months.length - 1]) / (last3Months[last3Months.length - 1] || 1)
      : 0.15;
    
    const predictedSales = movingAverage * (1 + growthFactor);
    
    return {
      predictedNextMonth: Math.round(predictedSales),
      confidence: Math.min(95, Math.abs(growthFactor * 100) + 70),
      trend: growthFactor > 0 ? 'upward' : growthFactor < 0 ? 'downward' : 'stable',
      percentageChange: (growthFactor * 100).toFixed(1)
    };
  }

  // Get AI insights for dashboard
  static async getDashboardInsights(req, res) {
    try {
      const [products, orders, users] = await Promise.all([
        Product.find(),
        Order.find().populate('items.product'),
        User.find()
      ]);
      
      const salesData = await this.analyzeSalesPerformance(products, orders);
      const topProducts = await this.getTopProducts(products, orders);
      const lowPerforming = await this.getLowPerformingProducts(products, orders);
      const customerData = await this.analyzeCustomerBehavior(users, orders);
      const recommendations = await this.generateRecommendations(products, topProducts, lowPerforming, salesData, customerData);
      const forecast = await this.generateSalesForecast(orders);
      
      // Generate smart insights
      const insights = [];
      
      if (salesData.growthPercent > 0) {
        insights.push(`📈 Sales increased by ${salesData.growthPercent}% compared to last month. Great progress!`);
      } else if (salesData.growthPercent < 0) {
        insights.push(`📉 Sales decreased by ${Math.abs(salesData.growthPercent)}%. Consider running promotions.`);
      }
      
      if (customerData.repeatRate > 30) {
        insights.push(`👥 Strong customer loyalty with ${customerData.repeatRate}% repeat purchase rate!`);
      }
      
      if (topProducts.length > 0) {
        insights.push(`🏆 ${topProducts[0].name} is your best performing product this month.`);
      }
      
      if (forecast.trend === 'upward') {
        insights.push(`🚀 Sales forecast shows ${forecast.percentageChange}% growth next month. Prepare inventory!`);
      }
      
      return {
        salesData,
        topProducts,
        lowPerforming,
        customerData,
        recommendations,
        forecast,
        insights: insights.slice(0, 5)
      };
    } catch (error) {
      console.error('AI Insights error:', error);
      return this.getFallbackInsights();
    }
  }

  static getFallbackInsights() {
    return {
      salesData: { totalRevenue: 0, growthPercent: 0, averageOrderValue: 0, totalOrders: 0, recentOrders: 0, recentRevenue: 0, previousRevenue: 0 },
      topProducts: [],
      lowPerforming: [],
      customerData: { totalUsers: 0, usersWithOrders: 0, conversionRate: 0, repeatCustomers: 0, repeatRate: 0 },
      recommendations: [
        { type: 'marketing', priority: 'medium', reason: 'Add more products to increase sales', action: 'Add new products' },
        { type: 'promotion', priority: 'low', reason: 'Run promotions to attract customers', action: 'Create sales' }
      ],
      forecast: { predictedNextMonth: 0, confidence: 0, trend: 'stable', percentageChange: 0 },
      insights: ['Welcome to AI Assistant! Add products and orders to see insights.']
    };
  }
}

module.exports = AIService;