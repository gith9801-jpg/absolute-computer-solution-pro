const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const { sendBulkNotification, sendAdminNotification } = require('../utils/notifications');
const User = require('../models/User');

// Get all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Search products
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json([]);
    }
    
    const products = await Product.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
        { nameFr: { $regex: q, $options: 'i' } },
        { nameRw: { $regex: q, $options: 'i' } }
      ]
    }).limit(10);
    
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create product/service (admin only)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const product = new Product(req.body);
    await product.save();
    
    // Determine if it's a product or service
    const isService = product.isService === true || product.category === 'service';
    const itemType = isService ? 'service' : 'product';
    const emoji = isService ? '🔧' : '🎉';
    const actionText = isService ? 'book' : 'check out';
    
    // Send notification to all users about new product/service
    try {
      const users = await User.find({ role: 'user' }).select('_id');
      const userIds = users.map(u => u._id);
      
      if (userIds.length > 0) {
        await sendBulkNotification(
          userIds,
          isService ? '🔧 New Service Available!' : '🎉 New Product Available!',
          `${emoji} ${product.name} is now available! ${isService ? 'Book your appointment today!' : `Visit our store to ${actionText} this amazing product.`}`,
          itemType,
          { 
            itemId: product._id, 
            itemName: product.name,
            isService: isService
          }
        );
      }
    } catch (notifErr) {
      console.error('Error sending product notifications:', notifErr);
    }
    
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update product/service (admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    
    const isService = product.isService === true || product.category === 'service';
    
    // Notify admins about product/service update
    await sendAdminNotification(
      isService ? 'Service Updated' : 'Product Updated',
      `${product.name} has been updated.`,
      isService ? 'service' : 'product',
      { itemId: product._id, itemName: product.name }
    );
    
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete product/service (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (product) {
      const isService = product.isService === true || product.category === 'service';
      
      // Notify admins about product/service deletion
      await sendAdminNotification(
        isService ? 'Service Deleted' : 'Product Deleted',
        `${product.name} has been removed from the store.`,
        isService ? 'service' : 'product',
        { itemName: product.name }
      );
    }
    
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get products by category
router.get('/category/:category', async (req, res) => {
  try {
    const products = await Product.find({ category: req.params.category });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;