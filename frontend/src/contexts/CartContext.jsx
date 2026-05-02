import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isGuest, setIsGuest] = useState(true);

  // Get or create guest ID
  const getGuestId = () => {
    let guestId = localStorage.getItem('guestId');
    if (!guestId) {
      guestId = 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('guestId', guestId);
    }
    return guestId;
  };

  // Get current user ID (logged in user or guest)
  const getCurrentUserId = () => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        setIsGuest(false);
        return user.id;
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    }
    
    setIsGuest(true);
    return getGuestId();
  };

  // Load cart from localStorage
  const loadCartFromLocalStorage = () => {
    const savedCart = localStorage.getItem('cart_data');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        if (parsedCart.length > 0) {
          setCart(parsedCart);
          return true;
        }
      } catch (e) {
        console.error('Error parsing saved cart:', e);
      }
    }
    return false;
  };

  // Save cart to localStorage
  const saveCartToLocalStorage = (cartItems) => {
    localStorage.setItem('cart_data', JSON.stringify(cartItems));
  };

  // Sanitize product data
  const sanitizeProduct = (product) => {
    if (!product) return {};
    
    return {
      _id: product._id || product.id,
      name: product.name || '',
      nameFr: product.nameFr || '',
      nameRw: product.nameRw || '',
      description: product.description || '',
      descriptionFr: product.descriptionFr || '',
      descriptionRw: product.descriptionRw || '',
      price: product.price || 0,
      category: product.category || '',
      stock: product.stock || 0,
      images: product.images || [],
      isService: product.isService || false,
      salesCount: product.salesCount || 0,
      duration: product.duration || '',
      warranty: product.warranty || '',
      discount: product.discount || 0,
      oldPrice: product.oldPrice || null
    };
  };

  // Save cart to backend
  const saveCartToBackend = async (userId, cartItems) => {
    try {
      const token = localStorage.getItem('token');
      
      // Prepare items for backend - send product IDs only
      const sanitizedItems = cartItems.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        itemType: item.itemType,
        addedAt: item.addedAt || new Date()
      }));
      
      await axios.post(`/cart/sync`, 
        { userId, items: sanitizedItems },
        { headers: token ? { 'x-auth-token': token } : {} }
      );
      
      // Also save to localStorage as backup
      saveCartToLocalStorage(cartItems);
    } catch (err) {
      console.error('Error saving cart to server:', err);
      // Still save to localStorage even if server fails
      saveCartToLocalStorage(cartItems);
    }
  };

  // Load cart from backend
  const loadCart = async () => {
    const userId = getCurrentUserId();
    setCurrentUserId(userId);
    
    // First, show localStorage items immediately
    const hasLocalCart = loadCartFromLocalStorage();
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/cart/${userId}`, {
        headers: token ? { 'x-auth-token': token } : {}
      });
      
      if (response.data && response.data.items && Array.isArray(response.data.items)) {
        const sanitizedItems = response.data.items.map(item => ({
          product: sanitizeProduct(item.product),
          quantity: item.quantity || 1,
          itemType: item.itemType || (item.product?.isService ? 'service' : 'product'),
          addedAt: item.addedAt || new Date()
        }));
        
        if (sanitizedItems.length > 0) {
          setCart(sanitizedItems);
          saveCartToLocalStorage(sanitizedItems);
        } else if (!hasLocalCart) {
          setCart([]);
        }
      } else if (!hasLocalCart) {
        setCart([]);
      }
    } catch (err) {
      console.error('Error loading cart from server:', err);
      if (!hasLocalCart) {
        setCart([]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Add to cart
  const addToCart = async (item, quantity = 1, itemType = 'product') => {
    if (!item || !item._id) {
      toast.error('Invalid item');
      return false;
    }
    
    const userId = getCurrentUserId();
    
    // Services always quantity 1
    if (itemType === 'service') {
      quantity = 1;
    }
    
    // Check if service already exists
    if (itemType === 'service') {
      const existingService = cart.find(cartItem => 
        cartItem.itemType === 'service' && cartItem.product._id === item._id
      );
      
      if (existingService) {
        toast.error('This service is already in your cart. You can only book one appointment per service.');
        return false;
      }
    }
    
    // Check stock for products
    if (itemType === 'product' && item.stock !== undefined && quantity > item.stock) {
      toast.error(`Only ${item.stock} items available in stock.`);
      return false;
    }
    
    const sanitizedProduct = sanitizeProduct(item);
    
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => 
        cartItem.product._id === item._id && cartItem.itemType === itemType
      );
      let newCart;
      
      if (existingItem) {
        if (itemType === 'service') {
          toast.error('This service is already in your cart');
          return prevCart;
        }
        
        const newQuantity = existingItem.quantity + quantity;
        if (item.stock && newQuantity > item.stock) {
          toast.error(`Cannot add more. Only ${item.stock} items available.`);
          return prevCart;
        }
        
        newCart = prevCart.map(cartItem =>
          cartItem.product._id === item._id && cartItem.itemType === itemType
            ? { ...cartItem, quantity: newQuantity }
            : cartItem
        );
      } else {
        newCart = [...prevCart, { 
          product: sanitizedProduct, 
          quantity: quantity, 
          itemType: itemType,
          addedAt: new Date() 
        }];
      }
      
      saveCartToBackend(userId, newCart);
      
      if (itemType === 'service') {
        toast.success(`${item.name} booked successfully!`);
      } else {
        toast.success(`${item.name} added to cart!`);
      }
      return newCart;
    });
    return true;
  };

  // Remove from cart
  const removeFromCart = async (productId, itemType) => {
    const userId = getCurrentUserId();
    
    setCart(prevCart => {
      const newCart = prevCart.filter(item => 
        !(item.product._id === productId && item.itemType === itemType)
      );
      saveCartToBackend(userId, newCart);
      
      toast.success('Item removed from cart');
      return newCart;
    });
  };

  // Update quantity
  const updateQuantity = async (productId, quantity, itemType) => {
    const userId = getCurrentUserId();
    
    if (itemType === 'service') {
      toast.error('Service quantity cannot be changed. Remove and re-book if needed.');
      return;
    }
    
    if (quantity <= 0) {
      removeFromCart(productId, itemType);
      return;
    }
    
    setCart(prevCart => {
      const item = prevCart.find(i => i.product._id === productId && i.itemType === itemType);
      
      if (item && item.product.stock && quantity > item.product.stock) {
        toast.error(`Only ${item.product.stock} items available in stock.`);
        return prevCart;
      }
      
      const newCart = prevCart.map(cartItem =>
        cartItem.product._id === productId && cartItem.itemType === itemType
          ? { ...cartItem, quantity }
          : cartItem
      );
      saveCartToBackend(userId, newCart);
      return newCart;
    });
  };

  // Clear entire cart
  const clearCart = async () => {
    const userId = getCurrentUserId();
    setCart([]);
    saveCartToBackend(userId, []);
    saveCartToLocalStorage([]);
    toast.success('Cart cleared');
  };

  // Get cart total price
  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  // Get total number of items
  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  // Get number of services
  const getServiceCount = () => {
    return cart.filter(item => item.itemType === 'service').length;
  };

  // Get number of products
  const getProductCount = () => {
    return cart.filter(item => item.itemType === 'product').length;
  };

  // Get all services in cart
  const getServices = () => {
    return cart.filter(item => item.itemType === 'service');
  };

  // Get all products in cart
  const getProducts = () => {
    return cart.filter(item => item.itemType === 'product');
  };

  // Refresh cart
  const refreshCart = async () => {
    await loadCart();
  };

  // After login - merge guest cart with user cart
  const afterLogin = async () => {
    const guestId = localStorage.getItem('guestId');
    const userStr = localStorage.getItem('user');
    
    if (guestId && userStr) {
      try {
        const user = JSON.parse(userStr);
        await mergeGuestCart(guestId, user.id);
        localStorage.removeItem('guestId');
        await loadCart();
      } catch (err) {
        console.error('Error after login:', err);
        await loadCart();
      }
    } else {
      await loadCart();
    }
  };

  // Merge guest cart with user cart
  const mergeGuestCart = async (guestId, userId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/cart/merge', { guestId, userId }, {
        headers: token ? { 'x-auth-token': token } : {}
      });
      return response.data;
    } catch (err) {
      console.error('Error merging carts:', err);
      return null;
    }
  };

  // Initial load
  useEffect(() => {
    loadCart();
    
    const handleStorageChange = () => {
      loadCart();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Listen for login/logout events
  useEffect(() => {
    const handleUserLogin = () => {
      afterLogin();
    };
    
    const handleUserLogout = () => {
      loadCart();
    };
    
    window.addEventListener('userLoggedIn', handleUserLogin);
    window.addEventListener('userLoggedOut', handleUserLogout);
    
    return () => {
      window.removeEventListener('userLoggedIn', handleUserLogin);
      window.removeEventListener('userLoggedOut', handleUserLogout);
    };
  }, []);

  return (
    <CartContext.Provider value={{
      cart,
      loading,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartTotal,
      getCartCount,
      getServiceCount,
      getProductCount,
      getServices,
      getProducts,
      refreshCart,
      afterLogin,
      isGuest
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};