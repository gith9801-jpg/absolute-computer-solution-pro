const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// Create new order
router.post('/', auth, async (req, res) => {
  try {
    console.log('=== NEW ORDER REQUEST ===');
    console.log('User ID:', req.user.id);
    console.log('Order data:', JSON.stringify(req.body, null, 2));
    
    const { items, totalAmount, customerInfo, paymentMethod } = req.body;
    
    // Validation
    if (!items || !Array.isArray(items) || items.length === 0) {
      console.log('Error: No items in cart');
      return res.status(400).json({ 
        success: false, 
        message: 'Cart cannot be empty' 
      });
    }
    
    if (!customerInfo || !customerInfo.name || !customerInfo.phone || !customerInfo.address) {
      console.log('Error: Missing customer info', customerInfo);
      return res.status(400).json({ 
        success: false, 
        message: 'Customer information (name, phone, address) is required' 
      });
    }
    
    if (!totalAmount || totalAmount <= 0) {
      console.log('Error: Invalid total amount', totalAmount);
      return res.status(400).json({ 
        success: false, 
        message: 'Valid total amount is required' 
      });
    }
    
    // Process items - handle both products (with ObjectId) and services (with string IDs)
    const processedItems = items.map(item => {
      // Check if product is a valid MongoDB ObjectId (24 hex chars)
      const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(item.product);
      
      return {
        // Only set product field if it's a valid ObjectId, otherwise leave undefined
        ...(isValidObjectId && { product: item.product }),
        name: item.name,
        price: item.price,
        quantity: item.quantity
      };
    });
    
    // Create order
    const order = new Order({
      user: req.user.id,
      items: processedItems,
      totalAmount: totalAmount,
      customerInfo: {
        name: customerInfo.name,
        phone: customerInfo.phone,
        address: customerInfo.address
      },
      paymentMethod: paymentMethod || 'cash',
      status: 'pending',
      notifications: [{
        message: 'Your order has been placed successfully! We will confirm it soon.',
        createdAt: new Date()
      }]
    });
    
    await order.save();
    console.log('✅ Order created successfully! Order ID:', order._id);
    
    res.status(201).json({ 
      success: true, 
      order: order,
      message: 'Order placed successfully!' 
    });
    
  } catch (error) {
    console.error('❌ Error creating order:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Internal server error while creating order',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get user's orders
router.get('/my-orders', auth, async (req, res) => {
  try {
    console.log('Fetching orders for user:', req.user.id);
    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 });
    console.log(`Found ${orders.length} orders`);
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get all orders (admin only)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const orders = await Order.find()
      .populate('user', 'username phoneNumber')
      .populate('items.product', 'name price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get single order
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name price images');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Check if user owns the order or is admin
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update order status (admin only)
router.put('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const { status, message } = req.body;
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    order.status = status;
    if (message) {
      order.notifications.push({ 
        message: message, 
        createdAt: new Date() 
      });
    }
    
    await order.save();
    res.json(order);
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ message: error.message });
  }
});

// Cancel order
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Check if user owns order or is admin
    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    if (order.status === 'delivered') {
      return res.status(400).json({ message: 'Cannot cancel delivered order' });
    }
    
    order.status = 'cancelled';
    order.notifications.push({
      message: 'Your order has been cancelled.',
      createdAt: new Date()
    });
    
    await order.save();
    res.json(order);
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;