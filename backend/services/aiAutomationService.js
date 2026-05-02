const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Testimonial = require('../models/Testimonial');
const Category = require('../models/Category');
const mongoose = require('mongoose');

class AIAutomationService {
  
  // Main AI Query Handler - Handles all types of questions
  static async processQuery(query, userRole) {
    const queryLower = query.toLowerCase();
    
    // Detect intent and route to appropriate handler
    if (this.isSalesQuery(queryLower)) {
      return await this.handleSalesQuery(queryLower);
    }
    if (this.isInventoryQuery(queryLower)) {
      return await this.handleInventoryQuery(queryLower);
    }
    if (this.isCustomerQuery(queryLower)) {
      return await this.handleCustomerQuery(queryLower);
    }
    if (this.isProductQuery(queryLower)) {
      return await this.handleProductQuery(queryLower);
    }
    if (this.isOrderQuery(queryLower)) {
      return await this.handleOrderQuery(queryLower);
    }
    if (this.isAutomationQuery(queryLower)) {
      return await this.handleAutomationAction(queryLower);
    }
    if (this.isAnalyticsQuery(queryLower)) {
      return await this.handleAnalyticsQuery(queryLower);
    }
    if (this.isHelpQuery(queryLower)) {
      return this.getHelpResponse();
    }
    
    return this.getGeneralResponse(queryLower);
  }
  
  // Intent Detection
  static isSalesQuery(query) {
    const keywords = ['sales', 'revenue', 'earnings', 'income', 'profit', 'orders', 'sold', 'best seller', 'top product'];
    return keywords.some(k => query.includes(k));
  }
  
  static isInventoryQuery(query) {
    const keywords = ['inventory', 'stock', 'supply', 'warehouse', 'low stock', 'out of stock', 'reorder'];
    return keywords.some(k => query.includes(k));
  }
  
  static isCustomerQuery(query) {
    const keywords = ['customer', 'user', 'client', 'buyer', 'shopper', 'registration', 'signup'];
    return keywords.some(k => query.includes(k));
  }
  
  static isProductQuery(query) {
    const keywords = ['product', 'item', 'category', 'price', 'cost', 'discount', 'promotion'];
    return keywords.some(k => query.includes(k));
  }
  
  static isOrderQuery(query) {
    const keywords = ['order', 'purchase', 'transaction', 'checkout', 'cart', 'delivery', 'shipping'];
    return keywords.some(k => query.includes(k));
  }
  
  static isAutomationQuery(query) {
    const keywords = ['automate', 'auto', 'schedule', 'task', 'reminder', 'alert', 'notification'];
    return keywords.some(k => query.includes(k));
  }
  
  static isAnalyticsQuery(query) {
    const keywords = ['analytics', 'report', 'trend', 'forecast', 'predict', 'performance', 'insight'];
    return keywords.some(k => query.includes(k));
  }
  
  static isHelpQuery(query) {
    const keywords = ['help', 'what can you do', 'capabilities', 'features', 'how to', 'guide'];
    return keywords.some(k => query.includes(k));
  }
  
  // Sales Query Handler
  static async handleSalesQuery(query) {
    const orders = await Order.find();
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    // Calculate daily, weekly, monthly sales
    const today = new Date();
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const weeklySales = orders.filter(o => new Date(o.createdAt) > lastWeek);
    const monthlySales = orders.filter(o => new Date(o.createdAt) > lastMonth);
    
    const weeklyRevenue = weeklySales.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const monthlyRevenue = monthlySales.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    
    // Get top products
    const products = await Product.find();
    const productSales = new Map();
    orders.forEach(order => {
      order.items.forEach(item => {
        const current = productSales.get(item.name) || 0;
        productSales.set(item.name, current + item.quantity);
      });
    });
    const topProducts = Array.from(productSales.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    let response = `📊 SALES REPORT\n\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    response += `💰 Total Revenue: $${totalRevenue.toLocaleString()}\n`;
    response += `📦 Total Orders: ${totalOrders}\n`;
    response += `💵 Average Order: $${avgOrderValue.toFixed(2)}\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    if (query.includes('weekly') || query.includes('this week')) {
      response += `📅 THIS WEEK (Last 7 days):\n`;
      response += `   • Revenue: $${weeklyRevenue.toLocaleString()}\n`;
      response += `   • Orders: ${weeklySales.length}\n`;
      response += `   • Daily Average: $${(weeklyRevenue / 7).toFixed(2)}\n\n`;
    }
    
    if (query.includes('monthly') || query.includes('this month')) {
      response += `📅 THIS MONTH (Last 30 days):\n`;
      response += `   • Revenue: $${monthlyRevenue.toLocaleString()}\n`;
      response += `   • Orders: ${monthlySales.length}\n`;
      response += `   • Daily Average: $${(monthlyRevenue / 30).toFixed(2)}\n\n`;
    }
    
    if (query.includes('top') || query.includes('best')) {
      response += `🏆 TOP SELLING PRODUCTS:\n`;
      topProducts.forEach(([name, qty], idx) => {
        response += `   ${idx + 1}. ${name}: ${qty} sold\n`;
      });
      response += `\n`;
    }
    
    // Growth calculation
    if (orders.length > 0) {
      const last30Days = orders.filter(o => new Date(o.createdAt) > lastMonth);
      const previous30Days = orders.filter(o => new Date(o.createdAt) <= lastMonth);
      const revenueGrowth = previous30Days.length > 0 
        ? ((last30Days.reduce((s, o) => s + o.totalAmount, 0) - previous30Days.reduce((s, o) => s + o.totalAmount, 0)) / previous30Days.reduce((s, o) => s + o.totalAmount, 0) * 100).toFixed(1)
        : 100;
      
      response += `📈 GROWTH TREND:\n`;
      response += `   • ${revenueGrowth > 0 ? '↑' : '↓'} ${Math.abs(revenueGrowth)}% vs last month\n`;
      response += `   • ${revenueGrowth > 0 ? 'Positive momentum! Keep it up!' : 'Consider running promotions to boost sales.'}\n`;
    }
    
    return response;
  }
  
  // Inventory Query Handler
  static async handleInventoryQuery(query) {
    const products = await Product.find();
    const totalProducts = products.length;
    const physicalProducts = products.filter(p => !p.isService);
    const services = products.filter(p => p.isService);
    
    const lowStock = physicalProducts.filter(p => p.stock < 10 && p.stock > 0);
    const outOfStock = physicalProducts.filter(p => p.stock === 0);
    const inStock = physicalProducts.filter(p => p.stock > 0);
    
    let response = `📦 INVENTORY REPORT\n\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    response += `📊 Total Products: ${totalProducts}\n`;
    response += `   • Physical Products: ${physicalProducts.length}\n`;
    response += `   • Services: ${services.length}\n`;
    response += `✅ In Stock: ${inStock.length}\n`;
    response += `⚠️ Low Stock (<10): ${lowStock.length}\n`;
    response += `❌ Out of Stock: ${outOfStock.length}\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    if (lowStock.length > 0) {
      response += `⚠️ URGENT - LOW STOCK ALERT:\n`;
      lowStock.slice(0, 5).forEach(p => {
        response += `   • ${p.name}: Only ${p.stock} left!\n`;
      });
      response += `\n💡 ACTION: Reorder these items immediately to avoid stockouts.\n\n`;
    }
    
    if (outOfStock.length > 0) {
      response += `❌ OUT OF STOCK ITEMS:\n`;
      outOfStock.slice(0, 5).forEach(p => {
        response += `   • ${p.name}\n`;
      });
      response += `\n💡 ACTION: Restock these items to not miss sales opportunities.\n\n`;
    }
    
    if (query.includes('value') || query.includes('worth')) {
      const totalValue = physicalProducts.reduce((sum, p) => sum + (p.price * p.stock), 0);
      response += `💰 Inventory Value: $${totalValue.toLocaleString()}\n\n`;
    }
    
    if (query.includes('category')) {
      const categories = await Category.find();
      response += `📁 BY CATEGORY:\n`;
      for (const cat of categories) {
        const count = physicalProducts.filter(p => p.category === cat.name.toLowerCase()).length;
        if (count > 0) {
          response += `   • ${cat.name}: ${count} products\n`;
        }
      }
      response += `\n`;
    }
    
    return response;
  }
  
  // Customer Query Handler
  static async handleCustomerQuery(query) {
    const users = await User.find({ role: 'user' });
    const orders = await Order.find();
    const testimonials = await Testimonial.find();
    
    const customersWithOrders = new Set(orders.map(o => o.user?.toString())).size;
    const conversionRate = users.length > 0 ? (customersWithOrders / users.length * 100).toFixed(1) : 0;
    
    // Calculate customer retention
    const repeatCustomers = {};
    orders.forEach(order => {
      const userId = order.user?.toString();
      if (userId) {
        repeatCustomers[userId] = (repeatCustomers[userId] || 0) + 1;
      }
    });
    const repeatCount = Object.values(repeatCustomers).filter(count => count > 1).length;
    const retentionRate = customersWithOrders > 0 ? (repeatCount / customersWithOrders * 100).toFixed(1) : 0;
    
    let response = `👥 CUSTOMER ANALYTICS\n\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    response += `👤 Total Registered: ${users.length}\n`;
    response += `🛍️ Active (with orders): ${customersWithOrders}\n`;
    response += `📈 Conversion Rate: ${conversionRate}%\n`;
    response += `🔄 Retention Rate: ${retentionRate}%\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    if (query.includes('recent')) {
      const recentUsers = users.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
      response += `🆕 RECENT CUSTOMERS:\n`;
      recentUsers.forEach(u => {
        response += `   • ${u.username} - Joined ${new Date(u.createdAt).toLocaleDateString()}\n`;
      });
      response += `\n`;
    }
    
    if (query.includes('inactive')) {
      const activeUserIds = new Set(orders.map(o => o.user?.toString()));
      const inactiveUsers = users.filter(u => !activeUserIds.has(u._id.toString()));
      response += `💤 INACTIVE CUSTOMERS (no purchases):\n`;
      response += `   • ${inactiveUsers.length} customers\n`;
      response += `💡 ACTION: Send re-engagement emails with special offers.\n\n`;
    }
    
    if (query.includes('ratings') || query.includes('reviews')) {
      const avgRating = testimonials.length > 0 
        ? (testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length).toFixed(1)
        : 0;
      response += `⭐ CUSTOMER RATINGS:\n`;
      response += `   • Average Rating: ${avgRating}/5\n`;
      response += `   • Total Reviews: ${testimonials.length}\n`;
      response += `   • Pending Approval: ${testimonials.filter(t => !t.isApproved).length}\n\n`;
    }
    
    return response;
  }
  
  // Product Query Handler
  static async handleProductQuery(query) {
    const products = await Product.find();
    const categories = await Category.find();
    
    let response = `🛍️ PRODUCT CATALOG\n\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    response += `📊 Total Products: ${products.length}\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    if (query.includes('category')) {
      response += `📁 PRODUCT CATEGORIES:\n`;
      for (const cat of categories) {
        const count = products.filter(p => p.category === cat.name.toLowerCase()).length;
        response += `   • ${cat.name}: ${count} products\n`;
      }
      response += `\n`;
    }
    
    if (query.includes('price')) {
      const cheapest = products.sort((a, b) => a.price - b.price)[0];
      const mostExpensive = products.sort((a, b) => b.price - a.price)[0];
      const avgPrice = products.reduce((sum, p) => sum + p.price, 0) / (products.length || 1);
      
      response += `💰 PRICE ANALYSIS:\n`;
      response += `   • Average Price: $${avgPrice.toFixed(2)}\n`;
      response += `   • Cheapest: ${cheapest?.name} ($${cheapest?.price})\n`;
      response += `   • Most Expensive: ${mostExpensive?.name} ($${mostExpensive?.price})\n\n`;
    }
    
    if (query.includes('service')) {
      const services = products.filter(p => p.isService);
      response += `🔧 SERVICES OFFERED:\n`;
      services.slice(0, 10).forEach(s => {
        response += `   • ${s.name} - $${s.price}\n`;
      });
      response += `\n`;
    }
    
    return response;
  }
  
  // Order Query Handler
  static async handleOrderQuery(query) {
    const orders = await Order.find().populate('user', 'username');
    
    const pendingOrders = orders.filter(o => o.status === 'pending');
    const processingOrders = orders.filter(o => o.status === 'processing');
    const shippedOrders = orders.filter(o => o.status === 'shipped');
    const deliveredOrders = orders.filter(o => o.status === 'delivered');
    const cancelledOrders = orders.filter(o => o.status === 'cancelled');
    
    let response = `📋 ORDER STATUS\n\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    response += `⏳ Pending: ${pendingOrders.length}\n`;
    response += `⚙️ Processing: ${processingOrders.length}\n`;
    response += `🚚 Shipped: ${shippedOrders.length}\n`;
    response += `✅ Delivered: ${deliveredOrders.length}\n`;
    response += `❌ Cancelled: ${cancelledOrders.length}\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    if (query.includes('pending')) {
      response += `⚠️ PENDING ORDERS NEED ATTENTION:\n`;
      pendingOrders.slice(0, 5).forEach(o => {
        response += `   • Order #${o._id.toString().slice(-8)} - ${o.user?.username || 'Guest'} - $${o.totalAmount}\n`;
      });
      response += `\n💡 ACTION: Process these orders to improve customer satisfaction.\n\n`;
    }
    
    if (query.includes('recent')) {
      const recentOrders = orders.sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
      response += `🆕 RECENT ORDERS:\n`;
      recentOrders.forEach(o => {
        response += `   • #${o._id.toString().slice(-8)} - $${o.totalAmount} - ${o.status}\n`;
      });
      response += `\n`;
    }
    
    return response;
  }
  
  // Automation Actions Handler
  static async handleAutomationAction(query) {
    let response = `🤖 AUTOMATION ACTIONS\n\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    
    if (query.includes('reorder') || query.includes('restock')) {
      const products = await Product.find();
      const lowStock = products.filter(p => p.stock < 10 && p.stock > 0);
      
      if (lowStock.length > 0) {
        response += `✅ AUTO-REORDER SUGGESTIONS:\n`;
        for (const product of lowStock.slice(0, 5)) {
          const suggestedOrder = Math.max(50, product.stock * 2);
          response += `   • ${product.name}: Order ${suggestedOrder} units (current: ${product.stock})\n`;
        }
        response += `\n💡 Would you like me to generate purchase orders for these items?\n`;
      } else {
        response += `✅ No items need reordering at this time.\n`;
      }
    }
    
    if (query.includes('discount') || query.includes('promotion')) {
      const products = await Product.find();
      const slowMoving = products.filter(p => p.salesCount < 5 && p.stock > 20);
      
      if (slowMoving.length > 0) {
        response += `🎯 PROMOTION SUGGESTIONS:\n`;
        for (const product of slowMoving.slice(0, 5)) {
          const suggestedDiscount = Math.min(30, Math.floor(product.stock / 10) + 10);
          response += `   • ${product.name}: ${suggestedDiscount}% off to clear stock\n`;
        }
        response += `\n💡 Create a flash sale for these items?\n`;
      }
    }
    
    if (query.includes('email') || query.includes('newsletter')) {
      const users = await User.find({ role: 'user' });
      response += `📧 EMAIL CAMPAIGN SUGGESTIONS:\n`;
      response += `   • Target: ${users.length} subscribers\n`;
      response += `   • Suggested subject: "Special offer just for you!"\n`;
      response += `   • Best time to send: Tuesday 10 AM\n`;
      response += `\n💡 Would you like me to draft an email template?\n`;
    }
    
    return response;
  }
  
  // Analytics Query Handler
  static async handleAnalyticsQuery(query) {
    const orders = await Order.find();
    const products = await Product.find();
    const users = await User.find({ role: 'user' });
    
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
    
    let response = `📈 BUSINESS ANALYTICS\n\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    
    if (query.includes('forecast') || query.includes('predict')) {
      const monthlyTrend = orders.length > 0 ? totalRevenue / (orders.length / 30) * 30 : 0;
      response += `🔮 SALES FORECAST:\n`;
      response += `   • Next 30 days: $${Math.round(monthlyTrend * 1.1).toLocaleString()}\n`;
      response += `   • Next 90 days: $${Math.round(monthlyTrend * 3.3).toLocaleString()}\n`;
      response += `   • Year-end: $${Math.round(monthlyTrend * 12).toLocaleString()}\n\n`;
    }
    
    if (query.includes('health') || query.includes('overview')) {
      const conversionRate = users.length > 0 ? (orders.length / users.length * 100).toFixed(1) : 0;
      const avgRating = await Testimonial.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]);
      
      response += `💪 BUSINESS HEALTH SCORE:\n`;
      response += `   • Revenue Health: ${totalRevenue > 10000 ? 'Excellent' : totalRevenue > 1000 ? 'Good' : 'Needs Improvement'}\n`;
      response += `   • Conversion Rate: ${conversionRate}%\n`;
      response += `   • Customer Satisfaction: ${avgRating[0]?.avg?.toFixed(1) || 'N/A'}/5\n`;
      response += `   • Overall Score: ${Math.min(100, Math.floor(totalRevenue / 1000 + conversionRate * 2))}/100\n\n`;
    }
    
    if (query.includes('trend')) {
      const last30Days = orders.filter(o => new Date(o.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
      const previous30Days = orders.filter(o => new Date(o.createdAt) <= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
      const growth = previous30Days.length > 0 
        ? ((last30Days.length - previous30Days.length) / previous30Days.length * 100).toFixed(1)
        : 100;
      
      response += `📊 TREND ANALYSIS:\n`;
      response += `   • Order Volume: ${growth > 0 ? '↑' : '↓'} ${Math.abs(growth)}%\n`;
      response += `   • ${growth > 0 ? 'Growing trend! Keep marketing.' : 'Declining trend. Consider new strategies.'}\n\n`;
    }
    
    return response;
  }
  
  // General Response Handler
  static async getGeneralResponse(query) {
    const products = await Product.countDocuments();
    const orders = await Order.countDocuments();
    const users = await User.countDocuments({ role: 'user' });
    
    let response = `🤖 I'm your AI Business Assistant!\n\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    response += `📊 CURRENT SNAPSHOT:\n`;
    response += `   • Products: ${products}\n`;
    response += `   • Orders: ${orders}\n`;
    response += `   • Customers: ${users}\n`;
    response += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    if (query.includes('question') || !query) {
      response += `💡 Here are some questions you can ask me:\n\n`;
      response += `📊 SALES:\n`;
      response += `   • "Show me sales report"\n`;
      response += `   • "What are my top selling products?"\n`;
      response += `   • "How much did I earn this month?"\n\n`;
      
      response += `📦 INVENTORY:\n`;
      response += `   • "What is my inventory status?"\n`;
      response += `   • "Show low stock items"\n`;
      response += `   • "What needs reordering?"\n\n`;
      
      response += `👥 CUSTOMERS:\n`;
      response += `   • "How many customers do I have?"\n`;
      response += `   • "Show inactive customers"\n`;
      response += `   • "What is my retention rate?"\n\n`;
      
      response += `🛍️ PRODUCTS:\n`;
      response += `   • "Show product categories"\n`;
      response += `   • "What services do you offer?"\n`;
      response += `   • "Price analysis"\n\n`;
      
      response += `📋 ORDERS:\n`;
      response += `   • "Show pending orders"\n`;
      response += `   • "Order status summary"\n`;
      response += `   • "Recent orders"\n\n`;
      
      response += `🤖 AUTOMATION:\n`;
      response += `   • "Auto-reorder low stock"\n`;
      response += `   • "Suggest promotions"\n`;
      response += `   • "Create email campaign"\n\n`;
      
      response += `📈 ANALYTICS:\n`;
      response += `   • "Business health score"\n`;
      response += `   • "Sales forecast"\n`;
      response += `   • "Trend analysis"\n`;
    }
    
    response += `What would you like to know about your business today? 🚀`;
    
    return response;
  }
  
  static getHelpResponse() {
    return `🤖 AI ASSISTANT HELP\n\n` +
           `I'm your intelligent business manager. I can help you with:\n\n` +
           `✅ SALES MANAGEMENT - Track revenue, orders, and performance\n` +
           `✅ INVENTORY CONTROL - Monitor stock, reorder alerts\n` +
           `✅ CUSTOMER INSIGHTS - Analytics, retention, behavior\n` +
           `✅ ORDER PROCESSING - Status tracking, pending orders\n` +
           `✅ PRODUCT MANAGEMENT - Catalog, pricing, categories\n` +
           `✅ BUSINESS ANALYTICS - Forecasts, trends, health scores\n` +
           `✅ AUTOMATION - Auto-reordering, promotions, campaigns\n\n` +
           `Just ask me anything about your business! 🚀`;
  }
}

module.exports = AIAutomationService;