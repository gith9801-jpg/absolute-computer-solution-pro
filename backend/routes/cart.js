const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');

// Get cart by user ID - Allow guest access (no authentication required)
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('Fetching cart for userId:', userId);
    
    let cart = await Cart.findOne({ userId }).populate('items.product');
    
    if (!cart) {
      return res.json({ items: [], userId });
    }
    
    res.json(cart);
  } catch (err) {
    console.error('Error fetching cart:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Sync cart - Allow guest access
// Sync cart - Allow guest access
router.post('/sync', async (req, res) => {
  try {
    const { userId, items } = req.body;
    
    console.log('Sync cart request:', { userId, itemsCount: items?.length });
    
    if (!userId) {
      // Generate a temporary guest ID if none provided
      const tempGuestId = 'temp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      console.log('No userId provided, using temp guest ID:', tempGuestId);
      
      // Still save with temp ID
      let cart = await Cart.findOne({ userId: tempGuestId });
      if (!cart) {
        cart = new Cart({ userId: tempGuestId, items: [] });
      }
      
      const sanitizedItems = (items || []).map(item => ({
        product: item.product,
        quantity: Number(item.quantity) || 1,
        itemType: item.itemType || 'product',
        addedAt: item.addedAt || new Date()
      }));
      
      cart.items = sanitizedItems;
      cart.updatedAt = Date.now();
      await cart.save();
      
      return res.json({ success: true, cart, tempId: tempGuestId });
    }
    
    let cart = await Cart.findOne({ userId });
    
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }
    
    const sanitizedItems = (items || []).map(item => ({
      product: item.product,
      quantity: Number(item.quantity) || 1,
      itemType: item.itemType || 'product',
      addedAt: item.addedAt || new Date()
    }));
    
    cart.items = sanitizedItems;
    cart.updatedAt = Date.now();
    
    await cart.save();
    await cart.populate('items.product');
    
    res.json({ success: true, cart });
  } catch (err) {
    console.error('Error syncing cart:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});
// Merge guest cart with user cart
router.post('/merge', async (req, res) => {
  try {
    const { guestId, userId, items } = req.body;
    
    console.log('Merge carts:', { guestId, userId, itemsCount: items?.length });
    
    if (!guestId || !userId) {
      return res.status(400).json({ message: 'guestId and userId are required' });
    }
    
    // Get or create user cart
    let userCart = await Cart.findOne({ userId });
    
    if (!userCart) {
      userCart = new Cart({ userId, items: [] });
    }
    
    // Merge items from request
    if (items && items.length > 0) {
      for (const guestItem of items) {
        const existingIndex = userCart.items.findIndex(
          item => item.product.toString() === guestItem.product && 
          item.itemType === guestItem.itemType
        );
        
        if (existingIndex !== -1) {
          userCart.items[existingIndex].quantity += guestItem.quantity;
        } else {
          userCart.items.push({
            product: guestItem.product,
            quantity: guestItem.quantity,
            itemType: guestItem.itemType,
            addedAt: new Date()
          });
        }
      }
      
      await userCart.save();
    }
    
    // Delete guest cart if exists
    await Cart.findOneAndDelete({ userId: guestId });
    
    await userCart.populate('items.product');
    
    console.log('Merge successful, user cart has:', userCart.items.length, 'items');
    
    res.json({ success: true, cart: userCart });
  } catch (err) {
    console.error('Error merging carts:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;