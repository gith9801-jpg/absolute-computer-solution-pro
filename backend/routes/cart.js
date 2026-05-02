const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Cart = require('../models/Cart');

// Get cart by user ID
router.get('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    let cart = await Cart.findOne({ userId }).populate('items.product');
    
    if (!cart) {
      return res.json({ items: [] });
    }
    
    res.json(cart);
  } catch (err) {
    console.error('Error fetching cart:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Sync cart (create or update)
router.post('/sync', auth, async (req, res) => {
  try {
    const { userId, items } = req.body;
    
    console.log('Sync cart request:', { userId, itemsCount: items?.length });
    
    if (!userId) {
      return res.status(400).json({ message: 'userId is required' });
    }
    
    // Find or create cart
    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }
    
    // Update items - only store product IDs, not full objects
    const sanitizedItems = items.map(item => ({
      product: item.product._id || item.product, // Get the product ID
      quantity: item.quantity,
      itemType: item.itemType,
      addedAt: item.addedAt || new Date()
    }));
    
    cart.items = sanitizedItems;
    cart.updatedAt = Date.now();
    
    await cart.save();
    
    // Populate products before sending response
    await cart.populate('items.product');
    
    res.json({ success: true, cart });
  } catch (err) {
    console.error('Error syncing cart:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Merge guest cart with user cart
router.post('/merge', auth, async (req, res) => {
  try {
    const { guestId, userId } = req.body;
    
    console.log('Merge carts:', { guestId, userId });
    
    if (!guestId || !userId) {
      return res.status(400).json({ message: 'guestId and userId are required' });
    }
    
    // Get guest cart
    const guestCart = await Cart.findOne({ userId: guestId });
    // Get or create user cart
    let userCart = await Cart.findOne({ userId });
    
    if (!userCart) {
      userCart = new Cart({ userId, items: [] });
    }
    
    // Merge items
    if (guestCart && guestCart.items.length > 0) {
      for (const guestItem of guestCart.items) {
        const existingIndex = userCart.items.findIndex(
          item => item.product.toString() === guestItem.product.toString() && 
          item.itemType === guestItem.itemType
        );
        
        if (existingIndex !== -1) {
          userCart.items[existingIndex].quantity += guestItem.quantity;
        } else {
          userCart.items.push(guestItem);
        }
      }
      
      await userCart.save();
      
      // Delete guest cart
      await Cart.findOneAndDelete({ userId: guestId });
    }
    
    // Populate products
    await userCart.populate('items.product');
    
    res.json({ success: true, cart: userCart });
  } catch (err) {
    console.error('Error merging carts:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;