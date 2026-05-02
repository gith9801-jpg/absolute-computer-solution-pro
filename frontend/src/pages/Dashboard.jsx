import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  FaBox, FaCheckCircle, FaClock, FaUser, FaComments, FaCog, 
  FaShoppingBag, FaBell, FaSignOutAlt, FaTruck, 
  FaCheck, FaSpinner, FaTimes, FaPaperPlane, FaImage, 
  FaEdit, FaSave, FaMoon, FaSun, FaGlobe, FaCamera,
  FaPhone, FaMapMarkerAlt, FaEnvelope, FaReply, 
  FaCheckCircle as FaCheckCircleIcon, FaTrash, FaEye,
  FaStar, FaStarHalfAlt, FaWallet, FaHistory, FaHeart,
  FaShare, FaPrint, FaDownload, FaFilter, FaSearch
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import io from 'socket.io-client';
import { showSuccessAlert, showErrorAlert, showConfirmDialog, showToast } from '../utils/sweetAlert';

const Dashboard = () => {
  const { user, loading: authLoading, logout, updateUser, uploadProfileImage } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchOrder, setSearchOrder] = useState('');
  const fileInputRef = useRef(null);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef(null);
  const [adminTyping, setAdminTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState(null);
  const notificationsRef = useRef(null);
  
  const [profileForm, setProfileForm] = useState({
    username: '',
    phoneNumber: '',
    location: ''
  });

  // ========== NOTIFICATION FUNCTIONS ==========
  
  // Add notification
  const addNotification = (title, message, type = 'info', action = null) => {
    const newNotification = {
      id: Date.now(),
      title,
      message,
      type,
      action,
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [newNotification, ...prev]);
    setUnreadCount(prev => prev + 1);
    
    // Show toast for notification
    if (type === 'success') showToast('success', title, 'top-end', 3000);
    else if (type === 'error') showToast('error', title, 'top-end', 3000);
    else if (type === 'warning') showToast('warning', title, 'top-end', 3000);
    else showToast('info', title, 'top-end', 3000);
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    setNotifications(prev => prev.map(notif => 
      notif.id === notificationId ? { ...notif, read: true } : notif
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
    
    // Save to localStorage
    const updatedNotifications = notifications.map(notif => 
      notif.id === notificationId ? { ...notif, read: true } : notif
    );
    localStorage.setItem('user_notifications', JSON.stringify(updatedNotifications));
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
    setUnreadCount(0);
    localStorage.setItem('user_notifications', JSON.stringify(notifications.map(notif => ({ ...notif, read: true }))));
    showToast('success', 'All notifications marked as read', 'top-end', 2000);
  };

  // Clear notification
  const clearNotification = (notificationId) => {
    setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
    if (notifications.find(n => n.id === notificationId && !n.read)) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
    localStorage.setItem('user_notifications', JSON.stringify(notifications.filter(n => n.id !== notificationId)));
  };

  // Clear all notifications
  const clearAllNotifications = () => {
    if (notifications.length === 0) return;
    showConfirmDialog('Clear All', 'Are you sure you want to clear all notifications?', 'Yes, clear all', 'Cancel')
      .then(result => {
        if (result.isConfirmed) {
          setNotifications([]);
          setUnreadCount(0);
          localStorage.removeItem('user_notifications');
          showToast('success', 'All notifications cleared', 'top-end', 2000);
        }
      });
  };

  // Load notifications from localStorage
  useEffect(() => {
    const savedNotifications = localStorage.getItem('user_notifications');
    if (savedNotifications) {
      const parsed = JSON.parse(savedNotifications);
      setNotifications(parsed);
      setUnreadCount(parsed.filter(n => !n.read).length);
    }
  }, []);

  // Save notifications to localStorage
  useEffect(() => {
    localStorage.setItem('user_notifications', JSON.stringify(notifications));
  }, [notifications]);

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

  // ========== ORDER FUNCTIONS ==========
  
  const fetchOrders = async () => {
    if (!user) return;
    try {
      const res = await axios.get('/orders/my-orders');
      setOrders(res.data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setOrders([]);
    }
  };

  const cancelOrder = async (orderId) => {
    const result = await showConfirmDialog(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      'Yes, cancel it',
      'No, keep it'
    );
    
    if (result.isConfirmed) {
      try {
        await axios.put(`/orders/${orderId}/cancel`);
        showSuccessAlert('Cancelled!', 'Your order has been cancelled successfully');
        fetchOrders();
        
        // Add notification
        addNotification(
          'Order Cancelled',
          `Order #${orderId.slice(-8)} has been cancelled`,
          'warning'
        );
      } catch (err) {
        showErrorAlert('Error', 'Failed to cancel order');
      }
    }
  };

  // ========== CHAT FUNCTIONS ==========
  
  const fetchMessages = async () => {
    if (!user || !user.id) {
      setMessages([]);
      setMessagesLoading(false);
      return;
    }
    
    setMessagesLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMessages([]);
        setMessagesLoading(false);
        return;
      }
      
      try {
        const res = await axios.get(`/chat/conversation/${user.id}`, {
          headers: { 'x-auth-token': token }
        });
        setMessages(res.data || []);
      } catch (convErr) {
        const res = await axios.get('/chat/messages', {
          headers: { 'x-auth-token': token }
        });
        const userMessages = res.data.filter(msg => 
          msg.receiver === user.id || 
          msg.sender === user.id ||
          msg.sender?._id === user.id ||
          msg.receiver?._id === user.id
        );
        setMessages(userMessages || []);
      }
      
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      
    } catch (err) {
      console.error('Error fetching messages:', err);
      setMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleTyping = () => {
    if (!socket || !socket.connected || !user || !user.id) return;
    
    socket.emit('typing', { userId: user.id, isTyping: true });
    
    if (typingTimeout) clearTimeout(typingTimeout);
    const timeout = setTimeout(() => {
      if (socket && socket.connected) {
        socket.emit('typing', { userId: user.id, isTyping: false });
      }
    }, 1000);
    setTypingTimeout(timeout);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || !user.id) {
      showErrorAlert('Error', 'Unable to send message');
      return;
    }
    
    const messageText = newMessage.trim();
    setNewMessage('');
    setSendingMessage(true);
    
    const optimisticMessage = {
      _id: Date.now(),
      message: messageText,
      role: 'user',
      sender: user.id,
      senderName: user.username,
      createdAt: new Date().toISOString(),
      status: 'sending'
    };
    setMessages(prev => [...prev, optimisticMessage]);
    
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
    
    try {
      const token = localStorage.getItem('token');
      const usersRes = await axios.get('/users', {
        headers: { 'x-auth-token': token }
      });
      const adminUser = usersRes.data.find(u => u.role === 'admin');
      
      if (!adminUser) {
        showErrorAlert('Error', 'Support team not available');
        setMessages(prev => prev.filter(msg => msg._id !== optimisticMessage._id));
        setNewMessage(messageText);
        setSendingMessage(false);
        return;
      }
      
      const messageData = {
        receiver: adminUser._id,
        message: messageText,
        role: 'user'
      };
      
      const res = await axios.post('/chat/send', messageData, {
        headers: { 'x-auth-token': token }
      });
      
      setMessages(prev => prev.map(msg => 
        msg._id === optimisticMessage._id ? res.data : msg
      ));
      
      if (socket && socket.connected) {
        socket.emit('sendMessage', {
          message: messageText,
          role: 'user',
          userId: user.id,
          sender: user.id,
          senderName: user.username
        });
      }
      
    } catch (err) {
      console.error('Error sending message:', err);
      showErrorAlert('Error', 'Failed to send message');
      setMessages(prev => prev.filter(msg => msg._id !== optimisticMessage._id));
      setNewMessage(messageText);
    } finally {
      setSendingMessage(false);
    }
  };

  const setupSocket = () => {
    if (!user || !user.id) return;
    
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    });
    
    newSocket.on('connect', () => {
      console.log('Socket connected');
      newSocket.emit('joinRoom', { userId: user.id, role: 'user' });
    });
    
    newSocket.on('receiveMessage', (data) => {
      console.log('New message received:', data);
      setMessages(prev => {
        if (prev.some(msg => msg._id === data._id)) return prev;
        return [...prev, data];
      });
      
      // Add notification for new message
      addNotification(
        'New Message',
        'You have a new message from support',
        'info'
      );
      
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });
    
    newSocket.on('adminTyping', (data) => {
      setAdminTyping(data.isTyping);
    });
    
    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });
    
    setSocket(newSocket);
    
    return () => {
      if (newSocket) newSocket.close();
    };
  };

  // ========== PROFILE FUNCTIONS ==========
  
  const handleProfileUpdate = async () => {
    const success = await updateUser(profileForm);
    if (success) {
      setEditingProfile(false);
      addNotification(
        'Profile Updated',
        'Your profile information has been updated successfully',
        'success'
      );
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const success = await uploadProfileImage(file);
      if (success) {
        addNotification(
          'Photo Updated',
          'Your profile photo has been updated',
          'success'
        );
      }
    }
  };

  // ========== STATUS BADGE ==========
  
  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { icon: <FaClock />, color: 'bg-yellow-500', text: 'Pending' },
      confirmed: { icon: <FaCheckCircle />, color: 'bg-blue-500', text: 'Confirmed' },
      processing: { icon: <FaSpinner className="animate-spin" />, color: 'bg-purple-500', text: 'Processing' },
      shipped: { icon: <FaTruck />, color: 'bg-orange-500', text: 'Shipped' },
      delivered: { icon: <FaCheck />, color: 'bg-green-500', text: 'Delivered' },
      cancelled: { icon: <FaTimes />, color: 'bg-red-500', text: 'Cancelled' }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`${config.color} text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit`}>
        {config.icon}
        <span>{config.text}</span>
      </span>
    );
  };

  // ========== FILTERED ORDERS ==========
  const filteredOrders = orders.filter(order => {
    if (filterStatus !== 'all' && order.status !== filterStatus) return false;
    if (searchOrder && !order._id.includes(searchOrder) && !order.user?.username?.toLowerCase().includes(searchOrder.toLowerCase())) return false;
    return true;
  });

  // ========== USE EFFECTS ==========
  
  useEffect(() => {
    if (!authLoading && user) {
      setProfileForm({
        username: user.username || '',
        phoneNumber: user.phoneNumber || '',
        location: user.location || ''
      });
      fetchOrders();
      fetchMessages();
      setPageLoading(false);
    } else if (!authLoading && !user) {
      window.location.href = '/login';
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (user && !socket) {
      setupSocket();
    }
    return () => {
      if (socket) {
        socket.close();
      }
    };
  }, [user]);

  // Show loading state
  if (authLoading || pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-yellow-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const sidebarTabs = [
    { id: 'orders', label: 'My Orders', icon: <FaShoppingBag />, count: orders.length },
    { id: 'profile', label: 'Profile', icon: <FaUser /> },
    { id: 'chat', label: 'Support Chat', icon: <FaComments /> },
    { id: 'settings', label: 'Settings', icon: <FaCog /> }
  ];

  // Stats cards
  const statsCards = [
    { title: 'Total Orders', value: orders.length, icon: <FaShoppingBag />, color: 'bg-blue-500' },
    { title: 'Completed', value: orders.filter(o => o.status === 'delivered').length, icon: <FaCheckCircle />, color: 'bg-green-500' },
    { title: 'Pending', value: orders.filter(o => o.status === 'pending').length, icon: <FaClock />, color: 'bg-yellow-500' },
    { title: 'Total Spent', value: `FRW ${orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0).toLocaleString()}`, icon: <FaWallet />, color: 'bg-purple-500' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
     

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden sticky top-24">
              {/* Profile Summary */}
              <div className="text-center p-6 border-b dark:border-gray-700">
                <div className="relative inline-block group">
                  <div className="w-24 h-24 mx-auto bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center mb-3 overflow-hidden">
                    {user?.profileImage ? (
                      <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <FaUser size={40} className="text-white" />
                    )}
                  </div>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-yellow-500 p-2 rounded-full hover:bg-yellow-600 transition"
                  >
                    <FaCamera size={12} />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{user?.username}</h3>
                <p className="text-sm text-gray-500">{user?.phoneNumber}</p>
              </div>
              
              {/* Navigation Tabs */}
              <div className="p-3 space-y-1">
                {sidebarTabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-yellow-500 text-black font-semibold'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-lg">{tab.icon}</span>
                      <span>{tab.label}</span>
                    </div>
                    {tab.count > 0 && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              
              {/* Logout Button */}
              <div className="p-4 border-t dark:border-gray-700">
                <button
                  onClick={logout}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition"
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {/* Stats Cards */}
            {activeTab === 'orders' && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {statsCards.map((stat, idx) => (
                  <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md">
                    <div className={`${stat.color} w-10 h-10 rounded-full flex items-center justify-center text-white mb-2`}>
                      {stat.icon}
                    </div>
                    <p className="text-2xl font-bold text-gray-800 dark:text-white">{stat.value}</p>
                    <p className="text-xs text-gray-500">{stat.title}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white">My Orders</h2>
                  
                  <div className="flex gap-3">
                    {/* Search */}
                    <div className="relative">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search orders..."
                        value={searchOrder}
                        onChange={(e) => setSearchOrder(e.target.value)}
                        className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
                      />
                    </div>
                    
                    {/* Filter */}
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <FaShoppingBag className="text-6xl text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No orders found</p>
                    <button 
                      onClick={() => window.location.href = '/'}
                      className="mt-4 bg-yellow-500 text-black px-6 py-2 rounded-full hover:bg-yellow-600 transition"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((order) => (
                      <div key={order._id} className="border dark:border-gray-700 rounded-xl p-4 hover:shadow-md transition">
                        <div className="flex flex-wrap justify-between items-start mb-3">
                          <div>
                            <p className="text-sm text-gray-500">Order #{order._id?.slice(-8)}</p>
                            <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                          {getStatusBadge(order.status)}
                        </div>
                        
                        <div className="space-y-2 mb-3">
                          {order.items?.slice(0, 2).map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>{item.name} x {item.quantity}</span>
                              <span>{(item.price * item.quantity).toFixed(2)} Frw</span>
                            </div>
                          ))}
                          {order.items?.length > 2 && (
                            <p className="text-xs text-gray-500">+{order.items.length - 2} more items</p>
                          )}
                        </div>
                        
                        <div className="flex justify-between items-center pt-3 border-t dark:border-gray-700">
                          <span className="font-bold text-yellow-600">Total: {order.totalAmount} Frw</span>
                          {order.status === 'pending' && (
                            <button 
                              onClick={() => cancelOrder(order._id)} 
                              className="text-red-500 text-sm hover:underline"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Profile Information</h2>
                  <button
                    onClick={() => editingProfile ? handleProfileUpdate() : setEditingProfile(true)}
                    className="bg-yellow-500 text-black px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-yellow-600 transition"
                  >
                    {editingProfile ? <FaSave /> : <FaEdit />}
                    <span>{editingProfile ? 'Save' : 'Edit Profile'}</span>
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Username</label>
                    {editingProfile ? (
                      <input
                        type="text"
                        value={profileForm.username}
                        onChange={(e) => setProfileForm({...profileForm, username: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-800 dark:text-white">{user?.username}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Phone Number</label>
                    {editingProfile ? (
                      <input
                        type="tel"
                        value={profileForm.phoneNumber}
                        onChange={(e) => setProfileForm({...profileForm, phoneNumber: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-800 dark:text-white">{user?.phoneNumber}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Location</label>
                    {editingProfile ? (
                      <textarea
                        value={profileForm.location}
                        onChange={(e) => setProfileForm({...profileForm, location: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
                        rows="2"
                        placeholder="Your address"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-800 dark:text-white">{user?.location || 'Not specified'}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Chat Tab */}
            {activeTab === 'chat' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden flex flex-col h-[550px]">
                <div className="bg-gradient-to-r from-green-800 to-green-700 p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold flex items-center">
                        <FaComments className="mr-2" /> Support Chat
                      </h2>
                      <p className="text-sm opacity-90 mt-1">Chat with our support team</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                      </span>
                      <span className="text-xs">Online</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-900" ref={messagesEndRef}>
                  {messagesLoading ? (
                    <div className="flex justify-center items-center h-64">
                      <FaSpinner className="animate-spin text-3xl text-yellow-500" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <FaComments className="text-5xl mx-auto mb-3 opacity-50" />
                      <p className="font-medium">No messages yet</p>
                      <p className="text-sm mt-1">Start a conversation with our support team</p>
                    </div>
                  ) : (
                    messages.map((msg, idx) => {
                      const isUser = msg.sender === user?.id || msg.sender?._id === user?.id || msg.role === 'user';
                      return (
                        <div key={msg._id || idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                          {!isUser && (
                            <div className="flex-shrink-0 mr-2">
                              <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                                <span className="text-black text-xs font-bold">S</span>
                              </div>
                            </div>
                          )}
                          <div className={`max-w-[75%] ${isUser ? 'order-2' : 'order-1'}`}>
                            <div className={`p-3 rounded-2xl ${
                              isUser 
                                ? 'bg-yellow-500 text-black rounded-br-none' 
                                : 'bg-white dark:bg-gray-700 rounded-bl-none shadow'
                            }`}>
                              <p className="text-sm break-words">{msg.message}</p>
                              <p className="text-xs mt-1 opacity-70">
                                {isUser ? 'You' : 'Support'} • 
                                {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>
                
                {adminTyping && (
                  <div className="px-4 py-2 bg-gray-100 dark:bg-gray-800 border-t dark:border-gray-700">
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <FaUser />
                      <span>Support is typing</span>
                      <span className="flex space-x-1">
                        <span className="animate-bounce">.</span>
                        <span className="animate-bounce delay-100">.</span>
                        <span className="animate-bounce delay-200">.</span>
                      </span>
                    </div>
                  </div>
                )}
                
                <div className="p-4 border-t dark:border-gray-700 bg-white dark:bg-gray-800">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => {
                        setNewMessage(e.target.value);
                        handleTyping();
                      }}
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      placeholder="Type your message..."
                      disabled={sendingMessage}
                      className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600 disabled:opacity-50"
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || sendingMessage}
                      className="bg-yellow-500 text-black px-5 py-2 rounded-full hover:bg-yellow-600 transition flex items-center space-x-2 disabled:opacity-50"
                    >
                      {sendingMessage ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                      <span className="hidden md:inline">Send</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Settings</h2>
                
                <div className="space-y-6">
                  <div className="flex justify-between items-center py-3 border-b dark:border-gray-700">
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-white">Language Preference</h3>
                      <p className="text-sm text-gray-500">Choose your preferred language</p>
                    </div>
                    <div className="flex space-x-2">
                      <button onClick={() => setLanguage('en')} className={`px-3 py-1 rounded ${language === 'en' ? 'bg-yellow-500 text-black' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>English</button>
                      <button onClick={() => setLanguage('fr')} className={`px-3 py-1 rounded ${language === 'fr' ? 'bg-yellow-500 text-black' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>Français</button>
                      <button onClick={() => setLanguage('rw')} className={`px-3 py-1 rounded ${language === 'rw' ? 'bg-yellow-500 text-black' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>Kinyarwanda</button>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center py-3 border-b dark:border-gray-700">
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-white">Dark Mode</h3>
                      <p className="text-sm text-gray-500">Toggle dark/light theme</p>
                    </div>
                    <button onClick={() => setDarkMode(!darkMode)} className={`relative w-12 h-6 rounded-full transition ${darkMode ? 'bg-yellow-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-0.5'}`}></div>
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center py-3 border-b dark:border-gray-700">
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-white">Notifications</h3>
                      <p className="text-sm text-gray-500">Receive order updates and promotions</p>
                    </div>
                    <button className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm hover:bg-yellow-600 transition">
                      Configure
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;