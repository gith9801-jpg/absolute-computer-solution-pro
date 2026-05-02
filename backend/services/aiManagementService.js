const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Testimonial = require('../models/Testimonial');

class AIManagementService {
  
  // ==================== INVENTORY MANAGEMENT ====================
  static async getInventoryInsights() {
    const products = await Product.find();
    const orders = await Order.find().populate('items.product');
    
    const insights = {
      lowStock: [],
      outOfStock: [],
      bestSellers: [],
      slowMoving: [],
      reorderSuggestions: []
    };
    
    products.forEach(product => {
      if (!product.isService) {
        if (product.stock === 0) {
          insights.outOfStock.push(product);
        } else if (product.stock < 10) {
          insights.lowStock.push(product);
        }
        
        // Calculate monthly sales velocity
        const last30Days = new Date();
        last30Days.setDate(last30Days.getDate() - 30);
        const monthlySales = orders.reduce((sum, order) => {
          const orderItem = order.items.find(item => 
            item.product?._id?.toString() === product._id.toString() ||
            item.product?.toString() === product._id.toString()
          );
          if (orderItem && new Date(order.createdAt) > last30Days) {
            return sum + orderItem.quantity;
          }
          return sum;
        }, 0);
        
        if (monthlySales > 10) {
          insights.bestSellers.push({ ...product.toObject(), monthlySales });
        }
        
        if (monthlySales === 0 && product.stock > 20) {
          insights.slowMoving.push(product);
        }
        
        // Reorder suggestions
        if (product.stock < monthlySales * 2 && monthlySales > 0) {
          insights.reorderSuggestions.push({
            product: product.name,
            currentStock: product.stock,
            monthlySales,
            suggestedOrder: monthlySales * 3 - product.stock,
            priority: product.stock < monthlySales ? 'HIGH' : 'MEDIUM'
          });
        }
      }
    });
    
    return insights;
  }

  // ==================== PRICE OPTIMIZATION ====================
  static async getPriceOptimization() {
    const products = await Product.find();
    const orders = await Order.find();
    
    const priceInsights = [];
    
    for (const product of products) {
      if (product.isService) continue;
      
      // Calculate price elasticity
      const productOrders = orders.filter(order =>
        order.items.some(item => 
          item.product?._id?.toString() === product._id.toString()
        )
      );
      
      const totalSold = productOrders.reduce((sum, order) => {
        const item = order.items.find(i => 
          i.product?._id?.toString() === product._id.toString()
        );
        return sum + (item?.quantity || 0);
      }, 0);
      
      const revenue = product.price * totalSold;
      const competitorPrice = product.price * (product.salesCount > 50 ? 1.1 : 0.9);
      
      priceInsights.push({
        product: product.name,
        currentPrice: product.price,
        suggestedPrice: competitorPrice,
        reason: totalSold > 50 ? 'High demand -可以考虑提高价格' : 'Low sales - consider discount',
        potentialRevenueIncrease: (competitorPrice - product.price) * totalSold,
        action: competitorPrice > product.price ? 'INCREASE' : 'DISCOUNT'
      });
    }
    
    return priceInsights;
  }

  // ==================== CUSTOMER SEGMENTATION ====================
  static async getCustomerSegmentation() {
    const users = await User.find({ role: 'user' });
    const orders = await Order.find();
    
    const customerData = users.map(user => {
      const userOrders = orders.filter(o => o.user?.toString() === user._id.toString());
      const totalSpent = userOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      const orderCount = userOrders.length;
      const lastOrder = userOrders.length > 0 ? userOrders[userOrders.length - 1].createdAt : null;
      const daysSinceLastOrder = lastOrder ? Math.floor((Date.now() - new Date(lastOrder)) / (1000 * 60 * 60 * 24)) : null;
      
      return {
        user: user.username,
        email: user.email,
        totalSpent,
        orderCount,
        averageOrderValue: orderCount > 0 ? totalSpent / orderCount : 0,
        lastOrderDays: daysSinceLastOrder,
        segment: this.getCustomerSegment(totalSpent, orderCount, daysSinceLastOrder)
      };
    });
    
    return {
      segments: {
        vip: customerData.filter(c => c.segment === 'VIP'),
        regular: customerData.filter(c => c.segment === 'Regular'),
        new: customerData.filter(c => c.segment === 'New'),
        atRisk: customerData.filter(c => c.segment === 'At Risk')
      },
      recommendations: this.getCustomerRecommendations(customerData)
    };
  }
  
  static getCustomerSegment(totalSpent, orderCount, daysSinceLastOrder) {
    if (totalSpent > 1000 && orderCount > 5) return 'VIP';
    if (orderCount > 2 && daysSinceLastOrder && daysSinceLastOrder < 30) return 'Regular';
    if (orderCount === 1 && daysSinceLastOrder && daysSinceLastOrder < 7) return 'New';
    if (daysSinceLastOrder && daysSinceLastOrder > 60) return 'At Risk';
    return 'Active';
  }
  
  static getCustomerRecommendations(customerData) {
    const recommendations = [];
    
    const atRiskCustomers = customerData.filter(c => c.segment === 'At Risk');
    if (atRiskCustomers.length > 0) {
      recommendations.push({
        type: 'RETENTION',
        target: atRiskCustomers.map(c => c.user),
        action: 'Send discount coupon to re-engage',
        expectedImpact: '20-30% recovery rate'
      });
    }
    
    const vipCustomers = customerData.filter(c => c.segment === 'VIP');
    if (vipCustomers.length > 0) {
      recommendations.push({
        type: 'LOYALTY',
        target: vipCustomers.map(c => c.user),
        action: 'Exclusive early access to new products',
        expectedImpact: 'Increased lifetime value'
      });
    }
    
    return recommendations;
  }

  // ==================== MARKETING OPTIMIZATION ====================
  static async getMarketingInsights() {
    const products = await Product.find();
    const orders = await Order.find();
    const testimonials = await Testimonial.find();
    
    // Calculate product performance
    const productPerformance = products.map(product => {
      const sales = orders.reduce((sum, order) => {
        const item = order.items.find(i => 
          i.product?._id?.toString() === product._id.toString()
        );
        return sum + (item?.quantity || 0);
      }, 0);
      
      const rating = testimonials
        .filter(t => t.productId?.toString() === product._id.toString())
        .reduce((sum, t) => sum + t.rating, 0) / (testimonials.length || 1);
      
      return {
        product: product.name,
        sales,
        rating: rating || 4,
        profitMargin: (product.price - (product.cost || product.price * 0.6)) / product.price * 100,
        recommendation: this.getProductRecommendation(sales, rating)
      };
    });
    
    return {
      topPerformers: productPerformance.sort((a, b) => b.sales - a.sales).slice(0, 5),
      needsPromotion: productPerformance.filter(p => p.sales < 5 && p.recommendation === 'PROMOTE'),
      suggestedCampaigns: this.getCampaignSuggestions(productPerformance)
    };
  }
  
  static getProductRecommendation(sales, rating) {
    if (sales > 50 && rating > 4) return 'FEATURE';
    if (sales < 10 && rating > 4) return 'PROMOTE';
    if (sales < 5 && rating < 3) return 'IMPROVE';
    return 'MAINTAIN';
  }
  
  static getCampaignSuggestions(products) {
    const campaigns = [];
    const promoteProducts = products.filter(p => p.recommendation === 'PROMOTE');
    
    if (promoteProducts.length > 0) {
      campaigns.push({
        name: 'Flash Sale Campaign',
        products: promoteProducts.slice(0, 3).map(p => p.product),
        discount: '20% off',
        duration: '48 hours',
        expectedROI: 'High'
      });
    }
    
    return campaigns;
  }

  // ==================== AUTOMATED TASKS ====================
  static async getAutomatedTasks() {
    const insights = await this.getInventoryInsights();
    const tasks = [];
    
    // Auto-generate tasks based on insights
    if (insights.lowStock.length > 0) {
      tasks.push({
        type: 'REORDER',
        title: 'Restock Low Inventory',
        description: `${insights.lowStock.length} products are running low`,
        items: insights.lowStock.map(p => ({ product: p.name, currentStock: p.stock, suggestedOrder: 50 })),
        priority: 'HIGH',
        deadline: '3 days'
      });
    }
    
    if (insights.slowMoving.length > 0) {
      tasks.push({
        type: 'PROMOTION',
        title: 'Clear Slow-Moving Stock',
        description: `${insights.slowMoving.length} products have low sales velocity`,
        items: insights.slowMoving.map(p => ({ product: p.name, currentStock: p.stock })),
        priority: 'MEDIUM',
        deadline: '7 days'
      });
    }
    
    const customerInsights = await this.getCustomerSegmentation();
    if (customerInsights.segments.atRisk.length > 0) {
      tasks.push({
        type: 'RETENTION',
        title: 'Re-engage At-Risk Customers',
        description: `${customerInsights.segments.atRisk.length} customers haven't ordered in 60+ days`,
        priority: 'HIGH',
        deadline: '5 days'
      });
    }
    
    return tasks;
  }

  // ==================== PERFORMANCE PREDICTIONS ====================
  static async getPerformancePredictions() {
    const orders = await Order.find();
    const products = await Product.find();
    
    // Calculate growth trends
    const monthlyData = {};
    orders.forEach(order => {
      const month = new Date(order.createdAt).toLocaleString('default', { month: 'short' });
      if (!monthlyData[month]) monthlyData[month] = { revenue: 0, orders: 0 };
      monthlyData[month].revenue += order.totalAmount;
      monthlyData[month].orders += 1;
    });
    
    const months = Object.keys(monthlyData);
    const lastMonth = months[months.length - 1];
    const previousMonth = months[months.length - 2];
    
    const growth = previousMonth ? 
      ((monthlyData[lastMonth]?.revenue - monthlyData[previousMonth]?.revenue) / monthlyData[previousMonth]?.revenue) * 100 : 0;
    
    // Predict next month performance
    const predictedRevenue = monthlyData[lastMonth]?.revenue * (1 + growth / 100) || 0;
    const predictedOrders = monthlyData[lastMonth]?.orders * (1 + growth / 100) || 0;
    
    return {
      currentMonth: {
        revenue: monthlyData[lastMonth]?.revenue || 0,
        orders: monthlyData[lastMonth]?.orders || 0
      },
      predictedNextMonth: {
        revenue: Math.round(predictedRevenue),
        orders: Math.round(predictedOrders),
        growthRate: growth.toFixed(1)
      },
      recommendations: this.getPredictionRecommendations(growth)
    };
  }
  
  static getPredictionRecommendations(growth) {
    if (growth < 0) {
      return ['Increase marketing spend', 'Run promotions', 'Improve customer engagement'];
    } else if (growth < 10) {
      return ['Maintain current strategy', 'Optimize conversion funnel', 'Expand product range'];
    } else {
      return ['Scale inventory', 'Hire additional staff', 'Expand to new markets'];
    }
  }

  // ==================== COMPLETE DASHBOARD API ====================
  static async getCompleteManagementDashboard() {
    const [
      inventoryInsights,
      priceOptimization,
      customerSegmentation,
      marketingInsights,
      automatedTasks,
      performancePredictions
    ] = await Promise.all([
      this.getInventoryInsights(),
      this.getPriceOptimization(),
      this.getCustomerSegmentation(),
      this.getMarketingInsights(),
      this.getAutomatedTasks(),
      this.getPerformancePredictions()
    ]);
    
    // Generate AI-powered decision summary
    const criticalIssues = [];
    if (inventoryInsights.outOfStock.length > 0) criticalIssues.push(`${inventoryInsights.outOfStock.length} products out of stock`);
    if (priceOptimization.filter(p => p.action === 'DISCOUNT').length > 5) criticalIssues.push('Multiple products need price adjustment');
    if (customerSegmentation.segments.atRisk.length > 10) criticalIssues.push('High number of at-risk customers');
    
    const opportunityAreas = [];
    if (inventoryInsights.bestSellers.length > 0) opportunityAreas.push('Scale best-selling products');
    if (customerSegmentation.segments.vip.length > 0) opportunityAreas.push('Launch VIP loyalty program');
    if (priceOptimization.filter(p => p.action === 'INCREASE').length > 3) opportunityAreas.push('Price optimization opportunity');
    
    return {
      success: true,
      timestamp: new Date(),
      summary: {
        criticalIssues,
        opportunityAreas,
        overallHealth: criticalIssues.length === 0 ? 'EXCELLENT' : criticalIssues.length < 3 ? 'GOOD' : 'NEEDS_ATTENTION'
      },
      inventory: inventoryInsights,
      pricing: priceOptimization,
      customers: customerSegmentation,
      marketing: marketingInsights,
      tasks: automatedTasks,
      predictions: performancePredictions,
      // AI Chatbot responses for common queries
      chatbotResponses: {
        sales: `Current month sales: $${performancePredictions.currentMonth.revenue}. Projected next month: $${performancePredictions.predictedNextMonth.revenue} (${performancePredictions.predictedNextMonth.growthRate}% growth)`,
        inventory: `Low stock: ${inventoryInsights.lowStock.length} products. Out of stock: ${inventoryInsights.outOfStock.length} products.`,
        customers: `Total customers: ${customerSegmentation.segments.vip.length + customerSegmentation.segments.regular.length + customerSegmentation.segments.new.length}. VIP customers: ${customerSegmentation.segments.vip.length}`,
        tasks: `Pending tasks: ${automatedTasks.length}. Priority: ${automatedTasks.filter(t => t.priority === 'HIGH').length} high priority items`
      }
    };
  }
}

module.exports = AIManagementService;