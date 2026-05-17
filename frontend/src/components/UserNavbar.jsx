import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';
import io from 'socket.io-client';
import { 
  FaShoppingCart, FaUser, FaSearch, FaBars, FaTimes, 
  FaPhone, FaMapMarkerAlt, FaEnvelope, FaGlobe, FaTachometerAlt,
  FaBox, FaWrench, FaInfoCircle, FaEnvelopeOpen, FaHome, FaSignOutAlt,
  FaBell, FaSun, FaMoon, FaTrash, FaCheckCircle, FaSpinner,
  FaHeart, FaHistory
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const UserNavbar = () => {
  const { user, logout } = useAuth();
  const { cart, getCartCount } = useCart();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [cartCount, setCartCount] = useState(0);
  
  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [socket, setSocket] = useState(null);
  const notificationsRef = useRef(null);

  useEffect(() => {
    if (getCartCount) {
      setCartCount(getCartCount());
    } else if (cart && Array.isArray(cart)) {
      const count = cart.reduce((total, item) => total + (item.quantity || 0), 0);
      setCartCount(count);
    }
  }, [cart, getCartCount]);

  // Load notifications from backend
  const loadNotifications = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/notifications', {
        headers: { 'x-auth-token': token }
      });
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      console.error('Error loading notifications:', err);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`/notifications/${notificationId}/read`, {}, {
        headers: { 'x-auth-token': token }
      });
      setNotifications(prev => prev.map(n => 
        n._id === notificationId ? { ...n, read: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification read:', err);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put('/notifications/read-all', {}, {
        headers: { 'x-auth-token': token }
      });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      console.error('Error marking all read:', err);
    }
  };

  // Clear all notifications
  const clearAllNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete('/notifications', {
        headers: { 'x-auth-token': token }
      });
      setNotifications([]);
      setUnreadCount(0);
      toast.success('All notifications cleared');
    } catch (err) {
      console.error('Error clearing notifications:', err);
    }
  };

  // Delete single notification
  const deleteNotification = async (notificationId, e) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem('token');
      const notification = notifications.find(n => n._id === notificationId);
      await axios.delete(`/notifications/${notificationId}`, {
        headers: { 'x-auth-token': token }
      });
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      toast.success('Notification removed');
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  // Setup socket for real-time notifications
  useEffect(() => {
    if (!user) return;
    
    // Load initial notifications
    loadNotifications();
    
    // Connect to socket
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    });
    
    newSocket.on('connect', () => {
      console.log('Notification socket connected');
      newSocket.emit('joinRoom', { userId: user.id, role: user.role || 'user' });
    });
    
    newSocket.on('newNotification', (notification) => {
      console.log('New notification received:', notification);
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
      // Show toast for new notification
      toast(notification.title, {
        icon: notification.type === 'success' ? '✅' : notification.type === 'error' ? '❌' : '🔔',
        duration: 5000,
      });
    });
    
    setSocket(newSocket);
    
    return () => {
      if (newSocket) newSocket.close();
    };
  }, [user]);

  // Load dark mode preference
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'true') {
      setDarkMode(true);
      document.body.classList.add('dark-mode');
    }
  }, []);

  // Save dark mode preference
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('darkMode', 'false');
    }
  }, [darkMode]);

  // Click outside to close notifications
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${searchTerm}`);
      setSearchTerm('');
      setIsMenuOpen(false);
    }
  };

  const handleLogout = () => {
    if (socket) socket.close();
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  // Cycle through languages without page refresh
  const cycleLanguage = () => {
    const languages = ['en', 'fr', 'rw'];
    const currentIndex = languages.indexOf(language);
    const nextIndex = (currentIndex + 1) % languages.length;
    setLanguage(languages[nextIndex]);
  };

  // Navigation items with translation keys
  const navItems = [
    { key: 'home', path: '/', label: 'Home', icon: <FaHome className="text-xl" /> },
    { key: 'products', path: '/products', label: 'Products', icon: <FaBox className="text-xl" /> },
    { key: 'services', path: '/services', label: 'Services', icon: <FaWrench className="text-xl" /> },
    { key: 'about', path: '/about', label: 'About', icon: <FaInfoCircle className="text-xl" /> },
    { key: 'contact', path: '/contact', label: 'Contact', icon: <FaEnvelopeOpen className="text-xl" /> }
  ];

  // Bottom navigation items for mobile
  const bottomNavItems = [
    { key: 'home', path: '/', label: 'Home', icon: <FaHome className="text-2xl" /> },
    { key: 'products', path: '/products', label: 'Shop', icon: <FaBox className="text-2xl" /> },
    { key: 'services', path: '/services', label: 'Services', icon: <FaWrench className="text-2xl" /> },
    { key: 'cart', path: '/cart', label: 'Cart', icon: <FaShoppingCart className="text-2xl" />, badge: 'cartCount' },
    { key: 'account', path: user ? '/dashboard' : '/login', label: 'Account', icon: <FaUser className="text-2xl" /> }
  ];

  // Get user menu items with translations
  const getUserMenuItems = () => {
    const items = [
      { key: 'dashboard', path: '/dashboard', label: 'Dashboard', icon: <FaTachometerAlt className="mr-2" /> },
      { key: 'profile', path: '/dashboard?tab=profile', label: 'My Profile', icon: <FaUser className="mr-2" /> },
      { key: 'orders', path: '/dashboard?tab=orders', label: 'My Orders', icon: <FaShoppingCart className="mr-2" /> },
      { key: 'wishlist', path: '/wishlist', label: 'Wishlist', icon: <FaHeart className="mr-2" /> },
    ];
    
    if (user?.role === 'admin') {
      items.push({ key: 'admin', path: '/admin', label: 'Admin Panel', icon: <FaTachometerAlt className="mr-2" /> });
    }
    
    return items;
  };

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    switch(type) {
      case 'success':
        return <FaCheckCircle className="text-green-500" />;
      case 'error':
        return <FaTimes className="text-red-500" />;
      case 'order':
        return <FaShoppingCart className="text-blue-500" />;
      case 'product':
        return <FaBox className="text-purple-500" />;
      case 'service':
        return <FaWrench className="text-orange-500" />;
      default:
        return <FaInfoCircle className="text-blue-500" />;
    }
  };

  // Check if a path is active
  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Top Bar - Modern Style (Hidden on mobile) */}
      <div className="bg-gray-900 text-white text-sm py-3 hidden lg:block border-b border-gray-800">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            {/* Left Side - Contact Info */}
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 group cursor-pointer">
                <div className="w-7 h-7 bg-yellow-500 rounded-full flex items-center justify-center group-hover:scale-110 transition duration-300">
                  <FaPhone className="w-3.5 h-3.5 text-black" />
                </div>
                <span className="text-gray-300 group-hover:text-yellow-500 transition">+1 (403) 306-2405</span>
              </div>
              
              <div className="w-px h-4 bg-gray-700"></div>
              
              <div className="flex items-center space-x-2 group cursor-pointer">
                <div className="w-7 h-7 bg-yellow-500 rounded-full flex items-center justify-center group-hover:scale-110 transition duration-300">
                  <FaMapMarkerAlt className="w-3.5 h-3.5 text-black" />
                </div>
                <span className="text-gray-300 group-hover:text-yellow-500 transition">107, 4781 49th Street, Red Deer, AB</span>
              </div>
              
              <div className="w-px h-4 bg-gray-700"></div>
              
              <div className="flex items-center space-x-2 group cursor-pointer">
                <div className="w-7 h-7 bg-yellow-500 rounded-full flex items-center justify-center group-hover:scale-110 transition duration-300">
                  <FaEnvelope className="w-3.5 h-3.5 text-black" />
                </div>
                <span className="text-gray-300 group-hover:text-yellow-500 transition">info@absolutecomputer.com</span>
              </div>
            </div>

            {/* Right Side - Language Toggle Button */}
            <button 
              onClick={cycleLanguage}
              className="flex items-center space-x-2 px-4 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 transition group"
            >
              <FaGlobe className="text-yellow-500 group-hover:scale-110 transition" />
              <span className="font-medium">
                {language === 'en' && 'EN'}
                {language === 'fr' && 'FR'}
                {language === 'rw' && 'RW'}
              </span>
              <span className="text-xs text-gray-400">▼</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                <span className="text-black font-bold text-lg">AC</span>
              </div>
              <span className="font-bold text-gray-800 dark:text-white hidden sm:inline">Absolute Computer</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-6">
              {navItems.map((item) => (
                <Link 
                  key={item.key}
                  to={item.path} 
                  className={`text-gray-700 dark:text-gray-300 hover:text-yellow-500 transition flex items-center space-x-1 ${isActive(item.path) ? 'text-yellow-500 font-semibold' : ''}`}
                >
                  {item.icon}
                  <span>{t(item.key) || item.label}</span>
                </Link>
              ))}
            </div>

            {/* Search Bar - Hidden on mobile (moved to bottom nav) */}
            <div className="hidden lg:flex flex-1 max-w-md mx-4">
              <form onSubmit={handleSearch} className="w-full">
                <div className="relative">
                  <input
                    type="text"
                    placeholder={t('search') || 'Search products...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:text-white"
                  />
                  <button type="submit" className="absolute right-2 top-1/2 transform -translate-y-1/2">
                    <FaSearch className="text-gray-400 hover:text-yellow-500" />
                  </button>
                </div>
              </form>
            </div>

            {/* Right Icons - Desktop only, some hidden on mobile */}
            <div className="hidden lg:flex items-center space-x-3">
              {/* Cart Icon */}
              <Link to="/cart" className="relative">
                <FaShoppingCart className="text-gray-700 dark:text-gray-300 text-xl hover:text-yellow-500 transition" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Notifications Bell */}
              <div className="relative" ref={notificationsRef}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  <FaBell className="text-gray-700 dark:text-gray-300 text-xl" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
                
                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-xl shadow-lg border dark:border-gray-700 z-50 overflow-hidden">
                    <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
                      <h3 className="font-bold text-gray-800 dark:text-white">
                        {t('notifications') || 'Notifications'}
                      </h3>
                      <div className="flex gap-2">
                        {notifications.length > 0 && (
                          <>
                            <button 
                              onClick={markAllAsRead}
                              className="text-xs text-blue-500 hover:text-blue-600 transition"
                            >
                              {t('markAllRead') || 'Mark all read'}
                            </button>
                            <button 
                              onClick={clearAllNotifications}
                              className="text-xs text-red-500 hover:text-red-600 transition"
                            >
                              {t('clearAll') || 'Clear all'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <FaBell className="text-3xl mx-auto mb-2 opacity-50" />
                          <p className="text-sm">{t('noNotifications') || 'No notifications'}</p>
                        </div>
                      ) : (
                        notifications.map(notif => (
                          <div 
                            key={notif._id || notif.id} 
                            className={`p-3 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition cursor-pointer ${!notif.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                            onClick={() => markAsRead(notif._id || notif.id)}
                          >
                            <div className="flex gap-3">
                              <div className="flex-shrink-0 mt-0.5">
                                {getNotificationIcon(notif.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm text-gray-800 dark:text-white">
                                  {notif.title}
                                </p>
                                <p className="text-xs text-gray-500 mt-1 break-words">
                                  {notif.message}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString()}
                                </p>
                              </div>
                              <button 
                                onClick={(e) => deleteNotification(notif._id || notif.id, e)} 
                                className="flex-shrink-0 text-gray-400 hover:text-red-500 transition"
                              >
                                <FaTrash size={12} />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                title={darkMode ? (t('lightMode') || 'Light Mode') : (t('darkMode') || 'Dark Mode')}
              >
                {darkMode ? <FaSun className="text-yellow-500 text-xl" /> : <FaMoon className="text-gray-700 dark:text-gray-300 text-xl" />}
              </button>
              
              {/* User Menu */}
              {user ? (
                <div className="relative group">
                  <button className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                      <FaUser className="text-black text-sm" />
                    </div>
                    <span className="text-gray-700 dark:text-gray-300 hidden md:inline">{user.username}</span>
                  </button>
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg hidden group-hover:block z-50 overflow-hidden border dark:border-gray-700">
                    <Link 
                      to="/dashboard" 
                      className="block px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 hover:text-yellow-600 transition border-b dark:border-gray-700"
                    >
                      <div className="flex items-center">
                        <FaTachometerAlt className="mr-3 text-yellow-500" />
                        <div>
                          <p className="font-semibold">{t('dashboard') || 'Dashboard'}</p>
                          <p className="text-xs text-gray-500">{t('viewOverview') || 'View your account overview'}</p>
                        </div>
                      </div>
                    </Link>
                    
                    {getUserMenuItems().map((item) => (
                      <Link 
                        key={item.key}
                        to={item.path} 
                        className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                      >
                        <div className="flex items-center">
                          {item.icon}
                          <span>{t(item.key) || item.label}</span>
                        </div>
                      </Link>
                    ))}
                    
                    <div className="border-t dark:border-gray-700 my-1"></div>
                    
                    <button 
                      onClick={handleLogout} 
                      className="block w-full text-left px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                    >
                      <div className="flex items-center">
                        <FaSignOutAlt className="mr-2" />
                        <span>{t('logout') || 'Logout'}</span>
                      </div>
                    </button>
                  </div>
                </div>
              ) : (
                <Link to="/login" className="bg-yellow-500 text-black px-4 py-2 rounded-lg font-semibold hover:bg-yellow-600 transition">
                  {t('login') || 'Login'}
                </Link>
              )}
            </div>

            {/* Mobile Menu Button - Only visible on mobile, but we keep it for search/menu access */}
            <div className="flex items-center space-x-3 lg:hidden">
              {/* Search button on mobile */}
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2">
                <FaSearch className="text-gray-700 dark:text-gray-300 text-xl" />
              </button>
              {/* Menu button */}
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2">
                {isMenuOpen ? <FaTimes className="text-gray-700 dark:text-gray-300 text-xl" /> : <FaBars className="text-gray-700 dark:text-gray-300 text-xl" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu (Slide down for search and extra options) */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-gray-800 border-t dark:border-gray-700 shadow-lg fixed top-16 left-0 right-0 z-50 max-h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="container mx-auto px-4 py-4 space-y-3">
              <form onSubmit={handleSearch} className="mb-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder={t('search') || 'Search products...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-3 pr-10 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:text-white text-base"
                    autoFocus
                  />
                  <button type="submit" className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <FaSearch className="text-gray-400 text-lg" />
                  </button>
                </div>
              </form>
              
              {user && (
                <Link 
                  to="/dashboard" 
                  className="block py-3 px-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-yellow-700 dark:text-yellow-400 font-semibold"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="flex items-center">
                    <FaTachometerAlt className="mr-2 text-yellow-500" />
                    {t('dashboard') || 'My Dashboard'}
                  </div>
                </Link>
              )}
              
              {navItems.map((item) => (
                <Link 
                  key={item.key}
                  to={item.path} 
                  className="block py-2 text-gray-700 dark:text-gray-300 hover:text-yellow-500 flex items-center"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.icon}
                  <span className="ml-2">{t(item.key) || item.label}</span>
                </Link>
              ))}
              
              {user && (
                <>
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
                    <Link 
                      to="/dashboard?tab=profile" 
                      className="block py-2 text-gray-700 dark:text-gray-300 hover:text-yellow-500"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {t('profile') || 'My Profile'}
                    </Link>
                    <Link 
                      to="/dashboard?tab=orders" 
                      className="block py-2 text-gray-700 dark:text-gray-300 hover:text-yellow-500"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {t('orders') || 'My Orders'}
                    </Link>
                    <Link 
                      to="/wishlist" 
                      className="block py-2 text-gray-700 dark:text-gray-300 hover:text-yellow-500"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <div className="flex items-center">
                        <FaHeart className="mr-2" />
                        {t('wishlist') || 'Wishlist'}
                      </div>
                    </Link>
                  </div>
                </>
              )}
              
              {/* Dark Mode Toggle in mobile menu */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-2">
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  <span className="flex items-center">
                    {darkMode ? <FaSun className="mr-2 text-yellow-500" /> : <FaMoon className="mr-2" />}
                    {darkMode ? (t('lightMode') || 'Light Mode') : (t('darkMode') || 'Dark Mode')}
                  </span>
                  <span className="text-xs">{darkMode ? '🌞' : '🌙'}</span>
                </button>
              </div>
              
              {/* Language selector in mobile menu */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-2">
                <p className="text-xs text-gray-500 mb-2">{t('language') || 'Select Language'}</p>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => setLanguage('en')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition ${language === 'en' ? 'bg-yellow-500 text-black' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                  >
                    English
                  </button>
                  <button 
                    onClick={() => setLanguage('fr')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition ${language === 'fr' ? 'bg-yellow-500 text-black' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                  >
                    Français
                  </button>
                  <button 
                    onClick={() => setLanguage('rw')}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition ${language === 'rw' ? 'bg-yellow-500 text-black' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}
                  >
                    Kinyarwanda
                  </button>
                </div>
              </div>
              
              {!user && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-2">
                  <Link 
                    to="/login" 
                    className="block py-2 text-yellow-500 font-semibold text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('login') || 'Login'} / {t('register') || 'Register'}
                  </Link>
                </div>
              )}
              
              {user && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-2">
                  <button 
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }} 
                    className="block w-full text-left py-2 text-red-500 font-semibold"
                  >
                    <div className="flex items-center">
                      <FaSignOutAlt className="mr-2" />
                      {t('logout') || 'Logout'}
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* BOTTOM NAVIGATION BAR - ONLY VISIBLE ON MOBILE (lg:hidden) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg z-50">
        <div className="flex justify-around items-center py-2 px-2">
          {bottomNavItems.map((item) => {
            const active = isActive(item.path);
            let badgeValue = null;
            if (item.badge === 'cartCount' && cartCount > 0) {
              badgeValue = cartCount;
            }
            
            return (
              <Link
                key={item.key}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className="relative flex flex-col items-center py-1 px-3 rounded-lg transition-all duration-200"
              >
                <div className={`relative ${active ? 'text-yellow-500' : 'text-gray-500 dark:text-gray-400'}`}>
                  {item.icon}
                  {badgeValue && (
                    <span className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {badgeValue > 9 ? '9+' : badgeValue}
                    </span>
                  )}
                  {unreadCount > 0 && item.key === 'account' && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                  )}
                </div>
                <span className={`text-xs mt-1 font-medium ${active ? 'text-yellow-500' : 'text-gray-500 dark:text-gray-400'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Add padding bottom to main content on mobile to prevent overlap with bottom nav */}
      <style jsx>{`
        @media (max-width: 1023px) {
          body {
            padding-bottom: 65px;
          }
        }
      `}</style>
      
      {/* Inject global style for body padding */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @media (max-width: 1023px) {
            body {
              padding-bottom: 65px !important;
            }
          }
        `
      }} />
    </>
  );
};

export default UserNavbar;