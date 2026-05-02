const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const auth = require('../middleware/auth');
const { sendNotification, sendAdminNotification } = require('../utils/notifications');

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
        // Only set product field if it's a valid ObjectId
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
    
    // Send notification to customer (if notification system exists)
    try {
      const { sendNotification, sendAdminNotification } = require('../utils/notifications');
      if (sendNotification) {
        await sendNotification(
          req.user.id,
          'Order Placed Successfully!',
          `Your order #${order._id.toString().slice(-8)} has been placed successfully. Total: $${totalAmount.toFixed(2)}`,
          'order',
          { orderId: order._id, totalAmount, status: 'pending' }
        );
        
        await sendAdminNotification(
          'New Order Received!',
          `Order #${order._id.toString().slice(-8)} has been placed by ${customerInfo.name}. Total: $${totalAmount.toFixed(2)}`,
          'order',
          { orderId: order._id, customerName: customerInfo.name, totalAmount }
        );
      }
    } catch (notifErr) {
      console.error('Error sending notifications:', notifErr);
      // Don't fail the order if notification fails
    }
    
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
      message: error.message || 'Internal server error while creating order'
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
    
    const oldStatus = order.status;
    order.status = status;
    
    if (message) {
      order.notifications.push({ 
        message: message, 
        createdAt: new Date() 
      });
    }
    
    await order.save();
    
    // Send notification to customer about status change
    let notificationTitle = '';
    let notificationMessage = '';
    
    switch(status) {
      case 'confirmed':
        notificationTitle = 'Order Confirmed!';
        notificationMessage = `Your order #${order._id.toString().slice(-8)} has been confirmed. We'll notify you when it's shipped.`;
        break;
      case 'processing':
        notificationTitle = 'Order Being Processed';
        notificationMessage = `Your order #${order._id.toString().slice(-8)} is now being processed.`;
        break;
      case 'shipped':
        notificationTitle = 'Order Shipped!';
        notificationMessage = `Your order #${order._id.toString().slice(-8)} has been shipped! Track your package for delivery updates.`;
        break;
      case 'delivered':
        notificationTitle = 'Order Delivered!';
        notificationMessage = `Your order #${order._id.toString().slice(-8)} has been delivered. Thank you for shopping with us!`;
        break;
      case 'cancelled':
        notificationTitle = 'Order Cancelled';
        notificationMessage = `Your order #${order._id.toString().slice(-8)} has been cancelled.`;
        break;
      default:
        notificationTitle = 'Order Status Updated';
        notificationMessage = `Your order #${order._id.toString().slice(-8)} status has been updated to ${status}.`;
    }
    
    await sendNotification(
      order.user,
      notificationTitle,
      notificationMessage,
      'order',
      { orderId: order._id, status, oldStatus }
    );
    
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
    
    // Send notification to customer
    await sendNotification(
      order.user,
      'Order Cancelled',
      `Your order #${order._id.toString().slice(-8)} has been cancelled. If this was a mistake, please contact support.`,
      'order',
      { orderId: order._id, status: 'cancelled' }
    );
    
    // Notify admins
    await sendAdminNotification(
      'Order Cancelled',
      `Order #${order._id.toString().slice(-8)} has been cancelled by the customer.`,
      'order',
      { orderId: order._id }
    );
    
    res.json(order);
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;