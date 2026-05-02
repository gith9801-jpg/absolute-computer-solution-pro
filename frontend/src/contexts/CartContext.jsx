import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(true);

  // Generate unique guest ID
  const getGuestId = () => {
    let guestId = localStorage.getItem('guestId');
    if (!guestId) {
      guestId = 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('guestId', guestId);
    }
    return guestId;
  };

  // Get current user ID (guest or logged in)
 // Get current user ID (guest or logged in)
const getCurrentUserId = () => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  
  if (token && userStr) {
    try {
      const user = JSON.parse(userStr);
      setIsGuest(false);
      console.log('Logged in user ID:', user.id);
      return user.id;
    } catch (e) {
      console.error('Error parsing user:', e);
    }
  }
  
  setIsGuest(true);
  const guestId = getGuestId();
  console.log('Guest user ID:', guestId);
  return guestId;
};

  // Load guest cart from localStorage
  const loadGuestCartFromLocalStorage = () => {
    const savedCart = localStorage.getItem('guest_cart');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        if (parsedCart.length > 0) {
          setCart(parsedCart);
          return true;
        }
      } catch (e) {
        console.error('Error parsing guest cart:', e);
      }
    }
    return false;
  };

  // Save guest cart to localStorage
  const saveGuestCartToLocalStorage = (cartItems) => {
    localStorage.setItem('guest_cart', JSON.stringify(cartItems));
  };

  // Clear guest cart from localStorage
  const clearGuestCartFromLocalStorage = () => {
    localStorage.removeItem('guest_cart');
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
      duration: product.duration || '',
      warranty: product.warranty || '',
      oldPrice: product.oldPrice || null
    };
  };

  // Load user cart from backend (ONLY for logged-in users)
  const loadUserCartFromBackend = async (userId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('No token, skipping backend load');
      return [];
    }
    
    try {
      const response = await axios.get(`/cart/${userId}`, {
        headers: { 'x-auth-token': token }
      });
      
      console.log('User cart from backend:', response.data);
      
      if (response.data && response.data.items) {
        const sanitizedItems = response.data.items.map(item => ({
          product: sanitizeProduct(item.product),
          quantity: item.quantity,
          itemType: item.itemType,
          addedAt: item.addedAt
        }));
        return sanitizedItems;
      }
      return [];
    } catch (err) {
      console.error('Error loading user cart:', err);
      return [];
    }
  };

  // Save user cart to backend (ONLY for logged-in users)
  const saveUserCartToBackend = async (userId, cartItems) => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('No token, skipping backend save');
      return;
    }
    
    try {
      const sanitizedItems = cartItems.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        itemType: item.itemType,
        addedAt: item.addedAt
      }));
      
      await axios.post('/cart/sync', 
        { userId, items: sanitizedItems },
        { headers: { 'x-auth-token': token } }
      );
      console.log('Cart saved to backend successfully');
    } catch (err) {
      console.error('Error saving user cart:', err);
    }
  };

  // Merge guest cart with user cart (ONLY for logged-in users)
  const mergeGuestCartWithUserCart = async (guestCart, userId) => {
    if (!guestCart || guestCart.length === 0) return [];
    
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('No token, cannot merge');
      return guestCart;
    }
    
    try {
      const itemsToMerge = guestCart.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        itemType: item.itemType
      }));
      
      const response = await axios.post('/cart/merge', 
        { guestId: getGuestId(), userId, items: itemsToMerge },
        { headers: { 'x-auth-token': token } }
      );
      
      console.log('Merge response:', response.data);
      
      if (response.data && response.data.cart) {
        const mergedItems = response.data.cart.items.map(item => ({
          product: sanitizeProduct(item.product),
          quantity: item.quantity,
          itemType: item.itemType,
          addedAt: item.addedAt
        }));
        return mergedItems;
      }
      return guestCart;
    } catch (err) {
      console.error('Error merging carts:', err);
      return guestCart;
    }
  };

  // Main load cart function
  const loadCart = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    const isLoggedIn = !!token;
    
    console.log('Loading cart - isLoggedIn:', isLoggedIn);
    
    if (!isLoggedIn) {
      // Guest user - ONLY localStorage, NO API calls
      console.log('Guest user - loading from localStorage ONLY');
      loadGuestCartFromLocalStorage();
      setLoading(false);
      return;
    }
    
    // Logged in user - load from backend
    console.log('Logged in user - loading from backend');
    const userId = getCurrentUserId();
    const userCart = await loadUserCartFromBackend(userId);
    
    // Check if there's a guest cart to merge
    const guestCartData = localStorage.getItem('guest_cart');
    if (guestCartData) {
      const guestCart = JSON.parse(guestCartData);
      if (guestCart.length > 0) {
        console.log('Merging guest cart with user cart');
        const mergedCart = await mergeGuestCartWithUserCart(guestCart, userId);
        setCart(mergedCart);
        await saveUserCartToBackend(userId, mergedCart);
        clearGuestCartFromLocalStorage();
      } else {
        setCart(userCart);
      }
    } else {
      setCart(userCart);
    }
    setLoading(false);
  };

  // Save cart (handles both guest and logged in)
// Save cart (handles both guest and logged in)
const saveCart = async (userId, cartItems) => {
  // Don't proceed if userId is undefined
  if (!userId) {
    console.error('Cannot save cart: userId is undefined');
    saveCartToLocalStorage(cartItems);
    return;
  }
  
  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;
  
  if (!isLoggedIn) {
    // Guest - save to localStorage only
    console.log('Saving guest cart to localStorage');
    saveCartToLocalStorage(cartItems);
    return;
  }
  
  // Logged in - save to backend
  console.log('Saving user cart to backend for userId:', userId);
  await saveUserCartToBackend(userId, cartItems);
  saveCartToLocalStorage(cartItems);
};

  // Add to cart
  const addToCart = async (item, quantity = 1, itemType = 'product') => {
    console.log('=== ADD TO CART ===');
    console.log('Item:', item?.name);
    console.log('Quantity:', quantity);
    console.log('ItemType:', itemType);
    
    if (!item || !item._id) {
      console.error('Invalid item');
      toast.error('Invalid item');
      return false;
    }
    
    const userId = getCurrentUserId();
    console.log('UserId:', userId);
    console.log('Is guest:', isGuest);
    
    if (itemType === 'service') {
      quantity = 1;
    }
    
    // Check for duplicate service
    if (itemType === 'service') {
      const existingService = cart.find(cartItem => 
        cartItem.itemType === 'service' && cartItem.product._id === item._id
      );
      if (existingService) {
        toast.error('This service is already in your cart');
        return false;
      }
    }
    
    const sanitizedProduct = sanitizeProduct(item);
    
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => 
        cartItem.product._id === item._id && cartItem.itemType === itemType
      );
      let newCart;
      
      if (existingItem) {
        if (itemType === 'service') {
          return prevCart;
        }
        const newQuantity = existingItem.quantity + quantity;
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
      
      console.log('New cart length:', newCart.length);
      saveCart(userId, newCart);
      toast.success(`${item.name} added to cart!`);
      return newCart;
    });
    return true;
  };

  const removeFromCart = async (productId, itemType) => {
    const userId = getCurrentUserId();
    
    setCart(prevCart => {
      const newCart = prevCart.filter(item => 
        !(item.product._id === productId && item.itemType === itemType)
      );
      saveCart(userId, newCart);
      toast.success('Item removed from cart');
      return newCart;
    });
  };

  const updateQuantity = async (productId, quantity, itemType) => {
    const userId = getCurrentUserId();
    
    if (itemType === 'service') {
      toast.error('Service quantity cannot be changed');
      return;
    }
    
    if (quantity <= 0) {
      removeFromCart(productId, itemType);
      return;
    }
    
    setCart(prevCart => {
      const newCart = prevCart.map(cartItem =>
        cartItem.product._id === productId && cartItem.itemType === itemType
          ? { ...cartItem, quantity }
          : cartItem
      );
      saveCart(userId, newCart);
      return newCart;
    });
  };

  const clearCart = async () => {
    const userId = getCurrentUserId();
    setCart([]);
    saveCart(userId, []);
    toast.success('Cart cleared');
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  const getServices = () => {
    return cart.filter(item => item.itemType === 'service');
  };

  const getProducts = () => {
    return cart.filter(item => item.itemType === 'product');
  };

  // Initial load
  useEffect(() => {
    loadCart();
  }, []);

  // Listen for login/logout events
  useEffect(() => {
    const handleUserLogin = () => {
      console.log('User logged in - reloading cart');
      loadCart();
    };
    
    const handleUserLogout = () => {
      console.log('User logged out - switching to guest cart');
      setIsGuest(true);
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
      getServices,
      getProducts,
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