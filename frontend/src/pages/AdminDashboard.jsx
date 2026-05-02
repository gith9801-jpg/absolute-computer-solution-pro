import Swal from 'sweetalert2';
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { 
  FaUsers, FaBox, FaDollarSign, FaRobot, FaComments, FaChartLine, 
  FaEdit, FaTrash, FaPlus, FaEye, FaCheck, FaTimes, FaSpinner,
  FaSearch, FaFilter, FaDownload, FaUpload, FaBell, FaCog,
  FaUserPlus, FaUserCog, FaShoppingCart, FaTag, FaStar, FaStarHalfAlt,
  FaStar as FaStarSolid, FaCalendarAlt, FaQuoteLeft, FaClipboardList,
  FaUserCircle, FaCamera, FaSave, FaUserEdit, FaWrench, FaShieldVirus,
  FaDatabase, FaMicrochip, FaDesktop, FaTools, FaFolderOpen, FaArrowRight,
  FaSync, FaPaperPlane, FaPrint, FaUser, FaHeart, FaRegHeart,FaReply, FaPaperclip, FaSmile,FaMoneyBillWave, FaClock, FaCheckCircle, FaTruck,FaTimesCircle, 
  FaChevronDown,FaChartBar   // ← Add FaUser and others here
} from 'react-icons/fa';
import EmojiPicker from 'emoji-picker-react';
import toast from 'react-hot-toast';
import io from 'socket.io-client';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import AIManagementPanel from '../components/AIManagementPanel';
import AdminNavbar from '../components/AdminNavbar';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const { user, updateUser, uploadProfileImage } = useAuth();
  const { t, language } = useLanguage();
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [aiInsights, setAiInsights] = useState({});
  const [socket, setSocket] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const [uploadingProfileImage, setUploadingProfileImage] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  // Category states
const [categories, setCategories] = useState([]);
const [categoriesLoading, setCategoriesLoading] = useState(true);
const [showCategoryModal, setShowCategoryModal] = useState(false);
const [editingCategory, setEditingCategory] = useState(null);
const [categoryForm, setCategoryForm] = useState({
  name: '', 
  nameFr: '', 
  nameRw: '', 
  image: '', 
  active: true,
  order: 0
});
const statusOptions = [
  { value: 'all', label: 'All Status', icon: <FaChartBar className="text-gray-500" /> },
  { value: 'pending', label: 'Pending', icon: <FaClock className="text-yellow-500" /> },
  { value: 'confirmed', label: 'Confirmed', icon: <FaCheckCircle className="text-green-500" /> },
  { value: 'processing', label: 'Processing', icon: <FaCog className="text-blue-500" /> },
  { value: 'shipped', label: 'Shipped', icon: <FaTruck className="text-purple-500" /> },
  { value: 'delivered', label: 'Delivered', icon: <FaBox className="text-green-600" /> },
  { value: 'cancelled', label: 'Cancelled', icon: <FaTimesCircle className="text-red-500" /> },
];
  // Add these with your other useRef declarations (around line 50-60)
const messagesEndRef = useRef(null);
const bottomRef = useRef(null);
const fileInputRef = useRef(null);
const [replyTo, setReplyTo] = useState(null);
const [editingMessage, setEditingMessage] = useState(null);
const [editText, setEditText] = useState('');
const [imageFile, setImageFile] = useState(null);
const [imagePreview, setImagePreview] = useState(null);
// const [showEmojiPicker, setShowEmojiPicker] = useState(false);
const [sendingMessage, setSendingMessage] = useState(false);
  // Service states
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [chartPeriod, setChartPeriod] = useState('6');
  const [serviceForm, setServiceForm] = useState({
    name: '', nameFr: '', nameRw: '',
    description: '', descriptionFr: '', descriptionRw: '',
    price: '', duration: '1-2 hours', warranty: '30-day', icon: 'faWrench'
  });
   // Add these functions (around line 200-250)


  const viewOrderDetails = (order) => {
  setSelectedOrder(order);
  setShowOrderModal(true);
};

const deleteOrder = async (orderId) => {
  if (window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/orders/${orderId}`, {
        headers: { 'x-auth-token': token }
      });
      toast.success('Order deleted successfully');
      fetchDashboardData();
    } catch (err) {
      console.error('Error deleting order:', err);
      toast.error('Failed to delete order');
    }
  }
};

const updateOrderStatus = async (orderId, status) => {
  try {
    const token = localStorage.getItem('token');
    await axios.put(`/orders/${orderId}/status`, { status }, {
      headers: { 'x-auth-token': token }
    });
    toast.success(`Order status updated to ${status}`);
    fetchDashboardData();
    if (showOrderModal) {
      setSelectedOrder(prev => ({ ...prev, status }));
    }
  } catch (err) {
    console.error('Error updating order:', err);
    toast.error('Failed to update order status');
  }
};
  

  const getFilteredChartData = (data, period) => {
  if (!data || data.length === 0) return [];
  if (period === 'all') return data;
  return data.slice(-parseInt(period));
};
  
  // Product image states
  const [imageUrls, setImageUrls] = useState(['', '', '', '']);
  const [uploadingProductImage, setUploadingProductImage] = useState(false);
  const [uploadingImageIndex, setUploadingImageIndex] = useState(null);
  
const [profileForm, setProfileForm] = useState({
  username: '',
  phoneNumber: '',
  location: '',
  newPassword: '',
  confirmPassword: ''
});

  
  // Modal states
  const [showProductModal, setShowProductModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showTestimonialModal, setShowTestimonialModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  
  const [productForm, setProductForm] = useState({
    name: '', nameFr: '', nameRw: '',
    description: '', descriptionFr: '', descriptionRw: '',
    price: '', category: 'computer', stock: 0, images: [], isService: false
  });
  const [userForm, setUserForm] = useState({ username: '', phoneNumber: '', role: 'user', isActive: true });
  const [testimonialForm, setTestimonialForm] = useState({ name: '', location: '', rating: 5, comment: '', isApproved: true });

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');

  // Set axios interceptor for token
  useEffect(() => {
    const interceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers['x-auth-token'] = token;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
    
    return () => axios.interceptors.request.eject(interceptor);
  }, []);
 // Handle image selection
const handleImageSelect = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    toast.error('Please select a valid image file (JPEG, PNG, GIF, or WEBP)');
    return;
  }
  
  // Validate file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    toast.error('Image size must be less than 5MB');
    return;
  }
  
  setImageFile(file);
  const reader = new FileReader();
  reader.onloadend = () => {
    setImagePreview(reader.result);
  };
  reader.onerror = () => {
    toast.error('Failed to read image file');
  };
  reader.readAsDataURL(file);
};

// Upload image message
const uploadImageMessage = async (file, receiverId) => {
  try {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('image', file);
    formData.append('receiver', receiverId);
    formData.append('role', 'admin');
    
    const res = await axios.post('/chat/upload-image', formData, {
      headers: { 
        'x-auth-token': token,
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return res.data;
  } catch (err) {
    console.error('Error uploading image:', err);
    throw err;
  }
};

// Update message
const updateMessage = async () => {
  if (!editText.trim() || !editingMessage) return;
  
  try {
    const token = localStorage.getItem('token');
    const response = await axios.put(`/chat/messages/${editingMessage}`, 
      { message: editText },
      { headers: { 'x-auth-token': token } }
    );
    
    if (response.data) {
      setMessages(prev => prev.map(msg => 
        msg._id === editingMessage ? { ...msg, message: editText, edited: true, editedAt: new Date() } : msg
      ));
      toast.success('Message updated');
    }
    setEditingMessage(null);
    setEditText('');
  } catch (err) {
    console.error('Error updating message:', err);
    toast.error(err.response?.data?.message || 'Failed to update message');
  }
};

// Delete message
const handleDeleteMessage = async (messageId) => {
  if (!messageId) return;
  
  try {
    const token = localStorage.getItem('token');
    await axios.delete(`/chat/messages/${messageId}`, {
      headers: { 'x-auth-token': token }
    });
    
    setMessages(prev => prev.filter(msg => msg._id !== messageId));
    toast.success('Message deleted');
  } catch (err) {
    console.error('Error deleting message:', err);
    toast.error(err.response?.data?.message || 'Failed to delete message');
  }
};

// Send message with image support
// Send message with image support
const sendMessage = async () => {
  if (!newMessage.trim() && !imageFile) return;
  if (!selectedUser) {
    toast.error('No user selected');
    return;
  }
  
  setSendingMessage(true);
  
  try {
    const token = localStorage.getItem('token');
    
    if (imageFile) {
      // Upload image message
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('receiver', selectedUser._id);
      formData.append('role', 'admin');
      if (newMessage.trim()) {
        formData.append('caption', newMessage.trim());
      }
      
      const res = await axios.post('/api/upload/chat-image', formData, {
        headers: { 
          'x-auth-token': token,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (res.data.success) {
        setMessages(prev => [...prev, res.data.message]);
        setNewMessage('');
        setImageFile(null);
        setImagePreview(null);
        
        // Emit via socket
        if (socket && socket.connected) {
          socket.emit('sendMessage', res.data.message);
        }
      }
    } else if (newMessage.trim()) {
      // Send text message
      const res = await axios.post('/api/chat/send', {
        receiver: selectedUser._id,
        message: newMessage.trim(),
        role: 'admin'
      }, {
        headers: { 'x-auth-token': token }
      });
      
      setMessages(prev => [...prev, res.data]);
      setNewMessage('');
      
      if (socket && socket.connected) {
        socket.emit('sendMessage', res.data);
      }
    }
  } catch (err) {
    console.error('Error sending message:', err);
    toast.error(err.response?.data?.message || 'Failed to send message');
  } finally {
    setSendingMessage(false);
  }
};
// Fetch conversation with selected user
const fetchConversation = async () => {
  if (!selectedUser) return;
  
  try {
    const token = localStorage.getItem('token');
    console.log('Fetching conversation with:', selectedUser._id);
    
    const res = await axios.get(`/chat/conversation/${selectedUser._id}`, {
      headers: { 'x-auth-token': token }
    });
    
    console.log('Messages received:', res.data);
    setMessages(res.data || []);
  } catch (err) {
    console.error('Error fetching conversation:', err);
    setMessages([]);
  }
};

// Mark message as read
const markMessageAsRead = async (messageId) => {
  try {
    const token = localStorage.getItem('token');
    await axios.put(`/chat/messages/${messageId}/read`, {}, {
      headers: { 'x-auth-token': token }
    });
  } catch (err) {
    console.error('Error marking message as read:', err);
  }
};

  // Helper function to get category image
  const getCategoryImage = (categoryName) => {
    const imageMap = {
      'Computer': 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400',
      'Gaming': 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400',
      'Gaming PCs': 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400',
      'Components': 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400',
      'Repair Services': 'https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=400',
      'Data Recovery': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400',
      'Accessory': 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400',
      'Service': 'https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=400'
    };
    return imageMap[categoryName] || 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400';
  };



// Fetch categories from database
const fetchCategoriesFromDB = async () => {
  setCategoriesLoading(true);
  try {
    const token = localStorage.getItem('token');
    const res = await axios.get('/categories', {
      headers: { 'x-auth-token': token }
    });
    
    console.log('Categories fetched:', res.data);
    
    if (res.data && res.data.length > 0) {
      // Get product counts for each category
      const productsRes = await axios.get('/products');
      const products = productsRes.data;
      
      const categoriesWithCounts = res.data.map(cat => ({
        _id: cat._id,
        id: cat._id,
        name: cat.name,
        nameFr: cat.nameFr || cat.name,
        nameRw: cat.nameRw || cat.name,
        image: cat.image || 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400',
        active: cat.active !== false,
        order: cat.order || 0,
        productCount: products.filter(p => 
          p.category && p.category.toLowerCase() === cat.name.toLowerCase()
        ).length
      }));
      
      // Sort by order
      categoriesWithCounts.sort((a, b) => (a.order || 0) - (b.order || 0));
      
      setCategories(categoriesWithCounts);
      console.log('Categories set:', categoriesWithCounts.length);
    } else {
      setCategories([]);
    }
  } catch (err) {
    console.error('Error fetching categories:', err);
    toast.error('Failed to load categories');
    setCategories([]);
  } finally {
    setCategoriesLoading(false);
  }
};

// Reset category form
const resetCategoryForm = () => {
  setEditingCategory(null);
  setCategoryForm({ 
    name: '', 
    nameFr: '', 
    nameRw: '', 
    image: '', 
    active: true,
    order: 0
  });
};

// Edit category
const editCategory = (category) => {
  setEditingCategory(category);
  setCategoryForm({
    name: category.name || '',
    nameFr: category.nameFr || '',
    nameRw: category.nameRw || '',
    image: category.image || '',
    active: category.active !== false,
    order: category.order || 0
  });
  setShowCategoryModal(true);
};


// Delete category
const handleDeleteCategory = async (categoryId) => {
  if (window.confirm('Are you sure you want to delete this category? This will not delete products in this category.')) {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/categories/${categoryId}`, {
        headers: { 'x-auth-token': token }
      });
      
      toast.success('Category deleted successfully');
      await fetchCategoriesFromDB();
    } catch (err) {
      console.error('Error deleting category:', err);
      toast.error(err.response?.data?.message || 'Failed to delete category');
    }
  }
};

// Toggle category active status
const handleToggleCategoryStatus = async (categoryId) => {
  try {
    const token = localStorage.getItem('token');
    const category = categories.find(c => c._id === categoryId);
    
    await axios.patch(`/categories/${categoryId}/toggle`, {
      active: !category.active
    }, {
      headers: { 'x-auth-token': token }
    });
    
    toast.success(`Category ${!category.active ? 'activated' : 'deactivated'} successfully`);
    await fetchCategoriesFromDB();
  } catch (err) {
    console.error('Error toggling category:', err);
    toast.error('Failed to update category status');
  }
};
// Call syncProductCategories after adding/updating products

useEffect(() => {
  if (user) {
    setProfileForm({
      username: user.username || '',
      phoneNumber: user.phoneNumber || '',
      location: user.location || ''
    });
  }
  fetchDashboardData();
  fetchServices();
  fetchAIInsights();
  fetchCategoriesFromDB(); // Add this line
  setupSocket();
  return () => socket?.close();
}, [user]);


  useEffect(() => {
    if (user) {
      setProfileForm({
        username: user.username || '',
        phoneNumber: user.phoneNumber || '',
        location: user.location || ''
      });
    }
    fetchDashboardData();
    fetchServices();
    fetchAIInsights();
    // fetchCategoriesFromDB(); 
    setupSocket();
    updateCategoryCounts();
    return () => socket?.close();
  }, [user]);

const setupSocket = () => {
  if (!user) return;
  
  const newSocket = io('http://localhost:5000', {
    transports: ['websocket', 'polling']
  });
  
  newSocket.on('connect', () => {
    console.log('Socket connected');
    newSocket.emit('joinRoom', { userId: user.id, role: 'admin' });
  });
  
  newSocket.on('receiveMessage', (data) => {
    console.log('New message received:', data);
    
    // Check if message is from current selected user
    if (selectedUser && (data.sender?._id === selectedUser._id || data.sender === selectedUser._id)) {
      setMessages(prev => [...prev, data]);
    } else {
      // Show notification for messages from other users
      toast.info(`New message from ${data.sender?.username || 'Customer'}`);
      // Trigger refresh to update unread indicators
      fetchDashboardData();
    }
  });
  
  newSocket.on('messageSent', (data) => {
    console.log('Message sent confirmation:', data);
  });
  
  newSocket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });
  
  setSocket(newSocket);
  
  return () => {
    newSocket.close();
  };
};

 const fetchDashboardData = async () => {
  setLoading(true);
  try {
    const token = localStorage.getItem('token');
    const config = { headers: { 'x-auth-token': token } };
    
    const [statsRes, productsRes, ordersRes, usersRes, testimonialsRes, messagesRes] = await Promise.all([
      axios.get('/analytics/stats', config),
      axios.get('/products', config),
      axios.get('/orders', config),
      axios.get('/users', config),
      axios.get('/testimonials', config),
      axios.get('/chat/messages', config)
    ]);
    
    // Ensure monthlySales is properly formatted
    let monthlySales = statsRes.data.monthlySales || [];
    if (monthlySales.length === 0) {
      // Generate sample data if none exists (for demo)
      monthlySales = [
        { _id: 1, total: 12500, count: 45 },
        { _id: 2, total: 15800, count: 52 },
        { _id: 3, total: 14200, count: 48 },
        { _id: 4, total: 18900, count: 61 },
        { _id: 5, total: 21000, count: 73 },
        { _id: 6, total: 23500, count: 82 }
      ];
    }
    
    setStats({ ...statsRes.data, monthlySales });
    setProducts(productsRes.data);
    setOrders(ordersRes.data);
    setUsers(usersRes.data);
    setTestimonials(testimonialsRes.data);
    setMessages(messagesRes.data);
    updateCategoryCounts(productsRes.data);
  } catch (err) {
    console.error('Error fetching dashboard data:', err);
    if (err.response?.status === 401) {
      toast.error('Session expired. Please login again.');
      window.location.href = '/login';
    } else {
      toast.error('Failed to fetch dashboard data');
    }
  } finally {
    setLoading(false);
  }
};
  const fetchServices = async () => {
    try {
      const res = await axios.get('/products?category=service');
      setServices(res.data);
    } catch (err) {
      console.error('Error fetching services:', err);
    }
  };

  const updateCategoryCounts = (productsData = products) => {
    const updatedCategories = categories.map(cat => ({
      ...cat,
      count: productsData.filter(p => p.category === cat.name.toLowerCase() || 
        p.category?.toLowerCase().includes(cat.name.toLowerCase())).length
    }));
    setCategories(updatedCategories);
  };

  const fetchAIInsights = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/analytics/ai-predictions', {
        headers: { 'x-auth-token': token }
      });
      setAiInsights(res.data);
    } catch (err) {
      console.error('AI Insights error:', err);
      setAiInsights({
        recommendations: [
          { product: 'Gaming PCs', reason: 'High demand, increase stock' },
          { product: 'SSD Upgrades', reason: 'Popular upgrade item' },
          { product: 'Virus Removal', reason: 'Frequent service request' }
        ],
        predictedNextMonthSales: 15499,
        insights: { message: 'Sales expected to grow by 15% next month' },
        topProducts: [{ name: 'Gaming PC', salesCount: 45 }]
      });
    }
  };

 // Profile Management
const handleProfileUpdate = async () => {
  // Validate passwords if they are being changed
  if (profileForm.newPassword || profileForm.confirmPassword) {
    if (profileForm.newPassword !== profileForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (profileForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
  }
  
  try {
    // Prepare update data
    const updateData = {
      username: profileForm.username,
      phoneNumber: profileForm.phoneNumber,
      location: profileForm.location
    };
    
    // Only include password if it's being changed
    if (profileForm.newPassword && profileForm.newPassword.trim() !== '') {
      updateData.password = profileForm.newPassword;
    }
    
    console.log('Sending update data:', { ...updateData, password: updateData.password ? '***' : undefined });
    
    const success = await updateUser(updateData);
    
    if (success) {
      setEditingProfile(false);
      // Clear password fields after successful update
      setProfileForm(prev => ({
        ...prev,
        newPassword: '',
        confirmPassword: ''
      }));
      fetchDashboardData();
    }
  } catch (err) {
    console.error('Update error:', err);
    toast.error(err.response?.data?.message || 'Failed to update profile');
  }
};
const handleProfileImageUpload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    toast.error('Please upload a valid image file (JPEG, PNG, GIF, or WEBP)');
    return;
  }
  
  if (file.size > 5 * 1024 * 1024) {
    toast.error('Image size must be less than 5MB');
    return;
  }
  
  const reader = new FileReader();
  reader.onloadend = () => {
    setProfileImagePreview(reader.result);
  };
  reader.readAsDataURL(file);
  
  setUploadingProfileImage(true);
  try {
    await uploadProfileImage(file);
    toast.success('Profile image updated successfully!');
    fetchDashboardData();
  } catch (err) {
    console.error('Upload error:', err);
    toast.error(err.response?.data?.message || 'Failed to upload image. Please try again.');
  } finally {
    setUploadingProfileImage(false);
  }
};

// Cancel edit function
const cancelEdit = () => {
  setEditingProfile(false);
  setProfileForm({
    username: user?.username || '',
    phoneNumber: user?.phoneNumber || '',
    location: user?.location || '',
    newPassword: '',
    confirmPassword: ''
  });
  setProfileImagePreview(null);
};
  // Service CRUD
  const handleAddService = async () => {
    try {
      const serviceProduct = {
        ...serviceForm,
        category: 'service',
        isService: true,
        stock: 999,
        images: ['https://via.placeholder.com/300']
      };
      await axios.post('/products', serviceProduct);
      toast.success('Service added successfully');
      setShowServiceModal(false);
      resetServiceForm();
      fetchDashboardData();
      fetchServices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add service');
    }
  };

  const handleUpdateService = async () => {
    try {
      await axios.put(`/products/${editingService._id}`, { ...serviceForm, category: 'service', isService: true });
      toast.success('Service updated successfully');
      setShowServiceModal(false);
      resetServiceForm();
      fetchDashboardData();
      fetchServices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update service');
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await axios.delete(`/products/${serviceId}`);
        toast.success('Service deleted successfully');
        fetchDashboardData();
        fetchServices();
      } catch (err) {
        toast.error('Failed to delete service');
      }
    }
  };

// ==================== CATEGORY CRUD OPERATIONS ====================



// Add new category
const handleAddCategory = async () => {
  // Validate required fields
  if (!categoryForm.name.trim()) {
    toast.error('Category name is required');
    return;
  }
  
  try {
    const token = localStorage.getItem('token');
    const res = await axios.post('/categories', categoryForm, {
      headers: { 'x-auth-token': token }
    });
    
    toast.success('Category added successfully');
    setShowCategoryModal(false);
    // resetCategoryForm();
    // await fetchCategoriesFromDB(); // Refresh categories
  } catch (err) {
    console.error('Error adding category:', err);
    const errorMsg = err.response?.data?.message || 'Failed to add category';
    toast.error(errorMsg);
  }
};

// Update existing category
const handleUpdateCategory = async () => {
  // Validate required fields
  if (!categoryForm.name.trim()) {
    toast.error('Category name is required');
    return;
  }
  
  try {
    const token = localStorage.getItem('token');
    const categoryId = editingCategory._id || editingCategory.id;
    
    const res = await axios.put(`/categories/${categoryId}`, categoryForm, {
      headers: { 'x-auth-token': token }
    });
    
    toast.success('Category updated successfully');
    setShowCategoryModal(false);
    resetCategoryForm();
    // await fetchCategoriesFromDB(); // Refresh categories
  } catch (err) {
    console.error('Error updating category:', err);
    const errorMsg = err.response?.data?.message || 'Failed to update category';
    toast.error(errorMsg);
  }
};

  // Product Image Management
  const handleProductImageUpload = async (index, file) => {
    if (!file) return;
    
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a valid image file');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }
    
    setUploadingProductImage(true);
    setUploadingImageIndex(index);
    
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('/upload/product-image', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'x-auth-token': token
        }
      });
      
      const newImageUrls = [...imageUrls];
      newImageUrls[index] = res.data.imageUrl;
      setImageUrls(newImageUrls);
      
      const filteredUrls = newImageUrls.filter(url => url !== '');
      setProductForm({...productForm, images: filteredUrls});
      
      toast.success(`Image ${index + 1} uploaded successfully`);
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Failed to upload image');
    } finally {
      setUploadingProductImage(false);
      setUploadingImageIndex(null);
    }
  };

  const handleProductImageUrlChange = (index, value) => {
    const newImageUrls = [...imageUrls];
    newImageUrls[index] = value;
    setImageUrls(newImageUrls);
    
    const filteredUrls = newImageUrls.filter(url => url !== '');
    setProductForm({...productForm, images: filteredUrls});
  };

  const handleRemoveProductImage = (index) => {
    const newImageUrls = [...imageUrls];
    newImageUrls[index] = '';
    setImageUrls(newImageUrls);
    
    const filteredUrls = newImageUrls.filter(url => url !== '');
    setProductForm({...productForm, images: filteredUrls});
  };

  const resetProductImages = () => {
    setImageUrls(['', '', '', '']);
  };

  // Testimonial CRUD
  const handleAddTestimonial = async () => {
    try {
      await axios.post('/testimonials', testimonialForm);
      toast.success('Testimonial added successfully');
      setShowTestimonialModal(false);
      resetTestimonialForm();
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add testimonial');
    }
  };

  const handleUpdateTestimonial = async () => {
    try {
      await axios.put(`/testimonials/${editingTestimonial._id}`, testimonialForm);
      toast.success('Testimonial updated successfully');
      setShowTestimonialModal(false);
      resetTestimonialForm();
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update testimonial');
    }
  };

  const handleDeleteTestimonial = async (testimonialId) => {
    if (window.confirm('Are you sure you want to delete this testimonial?')) {
      try {
        await axios.delete(`/testimonials/${testimonialId}`);
        toast.success('Testimonial deleted successfully');
        fetchDashboardData();
      } catch (err) {
        toast.error('Failed to delete testimonial');
      }
    }
  };

  const handleToggleTestimonialApproval = async (testimonialId, isApproved) => {
    try {
      await axios.put(`/testimonials/${testimonialId}/approve`, { isApproved: !isApproved });
      toast.success(`Testimonial ${!isApproved ? 'approved' : 'unapproved'} successfully`);
      fetchDashboardData();
    } catch (err) {
      toast.error('Failed to update testimonial status');
    }
  };

  // Product CRUD
  const handleAddProduct = async () => {
    try {
      await axios.post('/products', productForm);
      toast.success('Product added successfully');
      setShowProductModal(false);
      resetProductForm();
      resetProductImages();
      fetchDashboardData();
      updateCategoryCounts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    }
  };

  const handleUpdateProduct = async () => {
    try {
      await axios.put(`/products/${editingProduct._id}`, productForm);
      toast.success('Product updated successfully');
      setShowProductModal(false);
      resetProductForm();
      resetProductImages();
      fetchDashboardData();
      // updateCategoryCounts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update product');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`/products/${productId}`);
        toast.success('Product deleted successfully');
        fetchDashboardData();
        // updateCategoryCounts();
      } catch (err) {
        toast.error('Failed to delete product');
      }
    }
  };

  // User CRUD
  const handleAddUser = async () => {
    try {
      await axios.post('/auth/register', { ...userForm, password: 'password123' });
      toast.success('User added successfully');
      setShowUserModal(false);
      resetUserForm();
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add user');
    }
  };

  const handleUpdateUser = async () => {
    try {
      await axios.put(`/users/${editingUser._id}`, userForm);
      toast.success('User updated successfully');
      setShowUserModal(false);
      resetUserForm();
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/users/${userId}`);
        toast.success('User deleted successfully');
        fetchDashboardData();
      } catch (err) {
        toast.error('Failed to delete user');
      }
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await axios.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order status updated to ${status}`);
      fetchDashboardData();
    } catch (err) {
      toast.error('Failed to update order status');
    }
  };


  const exportData = (type) => {
    let data = [];
    let filename = '';
    
    if (type === 'products') {
      data = products.map(p => ({ Name: p.name, Price: p.price, Stock: p.stock, Sales: p.salesCount }));
      filename = 'products_export.csv';
    } else if (type === 'services') {
      data = services.map(s => ({ Name: s.name, Price: s.price, Duration: s.duration, Warranty: s.warranty }));
      filename = 'services_export.csv';
    } else if (type === 'categories') {
      data = categories.map(c => ({ Name: c.name, Active: c.active, Products: c.count }));
      filename = 'categories_export.csv';
    } else if (type === 'orders') {
      data = orders.map(o => ({ ID: o._id, Customer: o.user?.username, Total: o.totalAmount, Status: o.status }));
      filename = 'orders_export.csv';
    } else if (type === 'users') {
      data = users.map(u => ({ Username: u.username, Phone: u.phoneNumber, Role: u.role, Active: u.isActive }));
      filename = 'users_export.csv';
    } else if (type === 'testimonials') {
      data = testimonials.map(t => ({ Name: t.name, Location: t.location, Rating: t.rating, Comment: t.comment, Approved: t.isApproved }));
      filename = 'testimonials_export.csv';
    }
    
    const csv = convertToCSV(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success(`${type} exported successfully`);
  };

  const convertToCSV = (data) => {
    if (!data.length) return '';
    const headers = Object.keys(data[0]);
    const rows = data.map(obj => headers.map(header => JSON.stringify(obj[header] || '')).join(','));
    return [headers.join(','), ...rows].join('\n');
  };

  const resetProductForm = () => {
    setEditingProduct(null);
    setProductForm({
      name: '', nameFr: '', nameRw: '',
      description: '', descriptionFr: '', descriptionRw: '',
      price: '', category: 'computer', stock: 0, images: [], isService: false
    });
  };

  const resetServiceForm = () => {
    setEditingService(null);
    setServiceForm({
      name: '', nameFr: '', nameRw: '',
      description: '', descriptionFr: '', descriptionRw: '',
      price: '', duration: '1-2 hours', warranty: '30-day', icon: 'faWrench'
    });
  };


  const resetUserForm = () => {
    setEditingUser(null);
    setUserForm({ username: '', phoneNumber: '', role: 'user', isActive: true });
  };

  const resetTestimonialForm = () => {
    setEditingTestimonial(null);
    setTestimonialForm({ name: '', location: '', rating: 5, comment: '', isApproved: true });
  };

  const editProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name, nameFr: product.nameFr || '', nameRw: product.nameRw || '',
      description: product.description, descriptionFr: product.descriptionFr || '',
      descriptionRw: product.descriptionRw || '', price: product.price,
      category: product.category, stock: product.stock, images: product.images || [],
      isService: product.isService || false
    });
    
    const images = product.images || [];
    const newImageUrls = ['', '', '', ''];
    images.forEach((img, idx) => {
      if (idx < 4) newImageUrls[idx] = img;
    });
    setImageUrls(newImageUrls);
    
    setShowProductModal(true);
  };

  const editService = (service) => {
    setEditingService(service);
    setServiceForm({
      name: service.name, nameFr: service.nameFr || '', nameRw: service.nameRw || '',
      description: service.description, descriptionFr: service.descriptionFr || '',
      descriptionRw: service.descriptionRw || '', price: service.price,
      duration: service.duration || '1-2 hours', warranty: service.warranty || '30-day', icon: 'faWrench'
    });
    setShowServiceModal(true);
  };



  const editUser = (userItem) => {
    setEditingUser(userItem);
    setUserForm({
      username: userItem.username, phoneNumber: userItem.phoneNumber,
      role: userItem.role, isActive: userItem.isActive !== false
    });
    setShowUserModal(true);
  };

  const editTestimonial = (testimonial) => {
    setEditingTestimonial(testimonial);
    setTestimonialForm({
      name: testimonial.name,
      location: testimonial.location,
      rating: testimonial.rating,
      comment: testimonial.comment,
      isApproved: testimonial.isApproved !== false
    });
    setShowTestimonialModal(true);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? 
          <FaStarSolid key={i} className="text-yellow-400" /> : 
          <FaStar key={i} className="text-gray-300" />
      );
    }
    return stars;
  };

  const filteredProducts = products.filter(p => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (categoryFilter === 'all' || p.category === categoryFilter) &&
    !p.isService
  );

  const filteredServices = services.filter(s => 
    s.name?.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (serviceFilter === 'all' || true)
  );

  const filteredOrders = orders.filter(o => 
    statusFilter === 'all' || o.status === statusFilter
  );

  const salesData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Sales',
      data: stats.monthlySales?.map(item => item.total) || [0, 0, 0, 0, 0, 0],
      borderColor: '#D4A017',
      backgroundColor: 'rgba(212, 160, 23, 0.1)',
    }],
  };

  const statsCards = [
    { title: 'Total Orders', value: stats.totalOrders || 0, icon: <FaShoppingCart />, color: 'bg-blue-500', change: '+12%' },
    { title: 'Total Users', value: stats.totalUsers || 0, icon: <FaUsers />, color: 'bg-green-500', change: '+8%' },
    { title: 'Total Revenue', value: `FRW:${stats.totalRevenue || 0}`, icon: <FaMoneyBillWave />, color: 'bg-yellow-500', change: '+23%' },
    { title: 'Products', value: products.filter(p => !p.isService).length, icon: <FaBox />, color: 'bg-purple-500', change: '+5%' },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <div className="flex space-x-2">
          <button onClick={() => exportData('products')} className="bg-green-500 text-white px-3 py-2 rounded-lg flex items-center space-x-1">
            <FaDownload size={14} /> <span>Export</span>
          </button>
        </div>
      </div>

      {/* Profile Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center">
            <FaUserCircle className="mr-2 text-dark-yellow" /> Admin Profile
          </h2>
          <button
            onClick={() => editingProfile ? handleProfileUpdate() : setEditingProfile(true)}
            className="bg-dark-yellow text-black px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-yellow-600 transition"
          >
            {editingProfile ? <FaSave /> : <FaUserEdit />}
            <span>{editingProfile ? 'Save Changes' : 'Edit Profile'}</span>
          </button>
        </div>
        
        <div className="flex flex-col md:flex-row gap-8">
          <div className="text-center">
            <div className="relative inline-block">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-dark-yellow flex items-center justify-center">
                {uploadingProfileImage ? (
                  <div className="flex items-center justify-center w-full h-full bg-gray-800">
                    <FaSpinner className="animate-spin text-white text-3xl" />
                  </div>
                ) : profileImagePreview ? (
                  <img src={profileImagePreview} alt="Preview" className="w-full h-full object-cover" />
                ) : user?.profileImage ? (
                  <img src={user.profileImage} alt={user.username} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl text-white font-bold">{user?.username?.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 bg-dark-yellow p-2 rounded-full hover:bg-yellow-600 transition">
                <FaCamera size={14} />
              </button>
              <input type="file" ref={fileInputRef} onChange={handleProfileImageUpload} accept="image/*" className="hidden" />
            </div>
          </div>
          
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
  <div>
    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Username</label>
    {editingProfile ? (
      <input 
        type="text" 
        value={profileForm.username} 
        onChange={(e) => setProfileForm({...profileForm, username: e.target.value})} 
        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
      />
    ) : (
      <p className="text-lg font-semibold text-gray-800 dark:text-white">{user?.username}</p>
    )}
  </div>
  
  <div>
    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Phone Number</label>
    {editingProfile ? (
      <input 
        type="tel" 
        value={profileForm.phoneNumber} 
        onChange={(e) => setProfileForm({...profileForm, phoneNumber: e.target.value})} 
        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
      />
    ) : (
      <p className="text-lg text-gray-800 dark:text-white">{user?.phoneNumber}</p>
    )}
  </div>
  
  {/* Password Field - Only show when editing */}
  {/* Password fields - only show when editing */}
{editingProfile && (
  <>
    <div>
      <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">New Password</label>
      <input 
        type="password" 
        value={profileForm.newPassword} 
        onChange={(e) => setProfileForm({...profileForm, newPassword: e.target.value})} 
        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
        placeholder="Enter new password (optional)"
      />
      <p className="text-xs text-gray-500 mt-1">Leave blank to keep current password</p>
    </div>
    
    <div>
      <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Confirm Password</label>
      <input 
        type="password" 
        value={profileForm.confirmPassword} 
        onChange={(e) => setProfileForm({...profileForm, confirmPassword: e.target.value})} 
        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
        placeholder="Confirm new password"
      />
    </div>
  </>
)}
  
  {/* Password display when not editing - show masked */}
  {!editingProfile && (
    <div>
      <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Password</label>
      <p className="text-lg text-gray-800 dark:text-white">••••••••</p>
      <p className="text-xs text-gray-500 mt-1">Click Edit Profile to change password</p>
    </div>
  )}
  
  <div className="md:col-span-2">
    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Location</label>
    {editingProfile ? (
      <textarea 
        value={profileForm.location} 
        onChange={(e) => setProfileForm({...profileForm, location: e.target.value})} 
        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
        rows="2" 
        placeholder="Your address"
      />
    ) : (
      <p className="text-gray-600 dark:text-gray-400">{user?.location || 'Not specified'}</p>
    )}
  </div>
</div>
        </div>
      </div>

      {/* Tabs - Added services and categories */}
      <div className="flex flex-wrap gap-2 mb-8 border-b">
        {['overview', 'products', 'services', 'categories', 'orders', 'users', 'testimonials', 'chat', 'analytics','ai'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 font-semibold transition ${activeTab === tab ? 'border-b-2 border-dark-yellow text-dark-yellow' : 'text-gray-600'}`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview Tab - Same as before */}
      {activeTab === 'overview' && (
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsCards.map((card, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition">
                <div className="flex items-center justify-between mb-4"><div className={`${card.color} p-3 rounded-full text-white`}>{card.icon}</div><span className="text-green-500 text-sm">{card.change}</span></div>
                <p className="text-gray-500 text-sm">{card.title}</p><p className="text-2xl font-bold">{card.value}</p>
              </div>
            ))}
          </div>

          {/* AI Insights Section - Powered by Google Gemini */}
<div className="bg-dark-green rounded-xl shadow-lg p-6 mb-8 text-white">
  <div className="flex items-center mb-4">
    <FaRobot className="text-3xl mr-3 animate-pulse" />
    <h2 className="text-2xl font-bold">AI Assistant Insights</h2>
    <span className="ml-3 text-xs bg-dark-yellow text-black px-2 py-1 rounded-full font-semibold">Powered by Gemini AI</span>
  </div>
  
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Left Column - Recommendations */}
    <div>
      <h3 className="font-semibold mb-3 flex items-center">
        <FaStar className="text-dark-yellow mr-2" /> Smart Recommendations
      </h3>
      <div className="space-y-3">
        {aiInsights.recommendations?.slice(0, 3).map((rec, idx) => (
          <div key={idx} className="bg-dark-green/40 border border-dark-yellow/30 rounded-lg p-3 hover:bg-dark-green/60 transition">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="font-semibold text-sm text-dark-yellow">{rec.product || rec.type}</p>
                <p className="text-xs opacity-90 mt-1">{rec.reason}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${
                rec.priority === 'high' ? 'bg-red-500 text-white' : 
                rec.priority === 'medium' ? 'bg-yellow-500 text-black' : 'bg-green-500 text-white'
              }`}>
                {rec.priority || 'normal'}
              </span>
            </div>
            <button className="mt-2 text-xs bg-dark-yellow text-black px-3 py-1 rounded-full hover:bg-yellow-600 transition font-semibold">
              {rec.action || 'Take Action'} →
            </button>
          </div>
        ))}
      </div>
      
      {/* Performance Metrics */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-dark-green/40 border border-dark-yellow/30 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-300">Avg Order Value</p>
          <p className="text-xl font-bold text-dark-yellow">${aiInsights.performance?.averageOrderValue || 0}</p>
        </div>
        <div className="bg-dark-green/40 border border-dark-yellow/30 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-300">Growth</p>
          <p className={`text-xl font-bold ${(aiInsights.performance?.growthPercent || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {(aiInsights.performance?.growthPercent || 0) > 0 ? '+' : ''}{aiInsights.performance?.growthPercent || 0}%
          </p>
        </div>
      </div>
    </div>
    
    {/* Right Column - Forecast & Insights */}
    <div>
      <h3 className="font-semibold mb-3 text-dark-yellow">📈 Sales Forecast</h3>
      <div className="bg-dark-green/40 border border-dark-yellow/30 rounded-lg p-4">
        <p className="text-3xl font-bold text-dark-yellow">${aiInsights.predictedNextMonthSales || 0}</p>
        <p className="text-xs text-gray-300 mt-1">Projected next month sales</p>
        <div className="mt-3 flex items-center">
          <div className="flex-1 bg-gray-700 rounded-full h-2">
            <div className="bg-dark-yellow h-2 rounded-full" style={{ width: `${aiInsights.forecastConfidence || 70}%` }}></div>
          </div>
          <span className="text-xs text-gray-300 ml-2">{aiInsights.forecastConfidence || 70}% confidence</span>
        </div>
        <p className="text-sm mt-3 text-gray-200">{aiInsights.insights?.message || 'AI analysis complete'}</p>
      </div>
      
      {/* Customer Behavior */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-dark-green/40 border border-dark-yellow/30 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-300">Conversion Rate</p>
          <p className="text-xl font-bold text-dark-yellow">{aiInsights.customerBehavior?.conversionRate || 0}%</p>
        </div>
        <div className="bg-dark-green/40 border border-dark-yellow/30 rounded-lg p-3 text-center">
          <p className="text-xs text-gray-300">Repeat Rate</p>
          <p className="text-xl font-bold text-dark-yellow">{aiInsights.customerBehavior?.repeatRate || 0}%</p>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        {aiInsights.recommendations?.slice(0, 2).map((rec, idx) => (
          <button key={idx} className="text-xs bg-dark-yellow text-black px-3 py-1 rounded-full hover:bg-yellow-600 transition font-medium">
            {rec.action || 'Take Action'}
          </button>
        ))}
      </div>
    </div>
  </div>
  
  {/* Automated Response Suggestions */}
  {aiInsights.automatedResponses && aiInsights.automatedResponses.length > 0 && (
    <div className="mt-6 pt-4 border-t border-dark-yellow/30">
      <h3 className="font-semibold text-sm mb-3 text-dark-yellow">💬 Suggested Replies for Chat</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {aiInsights.automatedResponses?.slice(0, 2).map((resp, idx) => (
          <div key={idx} className="bg-dark-green/40 border border-dark-yellow/30 rounded-lg p-3">
            <p className="font-semibold text-xs text-dark-yellow">{resp.situation}</p>
            <p className="text-xs text-gray-300 mt-1">{resp.response?.substring(0, 80)}...</p>
            <button className="mt-2 text-xs bg-dark-green text-dark-yellow border border-dark-yellow px-2 py-0.5 rounded hover:bg-dark-yellow hover:text-black transition">
              Copy Response
            </button>
          </div>
        ))}
      </div>
    </div>
  )}

  {/* Gemini Badge */}
  <div className="mt-4 text-center">
    <span className="text-xs text-gray-400 flex items-center justify-center gap-2">
      <FaRobot className="text-dark-yellow" size={12} />
      Powered by Google Gemini AI - Real-time business insights
    </span>
  </div>
</div>

          {/* Recent Orders */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-xl font-bold mb-4">Recent Orders</h2>
            <div className="overflow-x-auto"><table className="w-full"><thead className="bg-gray-50 dark:bg-gray-700"><tr><th className="px-4 py-2 text-left">Order ID</th><th className="px-4 py-2 text-left">Customer</th><th className="px-4 py-2 text-left">Total</th><th className="px-4 py-2 text-left">Status</th></tr></thead>
            <tbody>{orders.slice(0, 5).map(order => (<tr key={order._id} className="border-b"><td className="px-4 py-2">#{order._id?.slice(-8)}</td><td className="px-4 py-2">{order.user?.username}</td><td className="px-4 py-2">${order.totalAmount}</td><td className="px-4 py-2"><span className={`px-2 py-1 rounded-full text-xs ${order.status === 'delivered' ? 'bg-green-100 text-green-700' : order.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{order.status}</span></td></tr>))}</tbody></table></div>
          </div>

          {/* Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6"><h2 className="text-2xl font-bold mb-4">Sales Performance</h2><Line data={salesData} /></div>
        </div>
      )}
       {activeTab === 'ai' && <AIManagementPanel />}
      {/* Products Tab - Filtered to show only non-service products */}
    {activeTab === 'products' && (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
    <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
      <h2 className="text-2xl font-bold">Product Management</h2>
      <div className="flex flex-wrap gap-3">
       
        <select 
          value={categoryFilter} 
          onChange={(e) => setCategoryFilter(e.target.value)} 
          className="px-4 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow"
        >
          <option value="all">All Categories</option>
          {categories.filter(c => c.active !== false).map(cat => (
            <option key={cat.id} value={cat.name.toLowerCase()}>
              {cat.name}
            </option>
          ))}
        </select>
        <button 
          onClick={() => { resetProductForm(); resetProductImages(); setShowProductModal(true); }} 
          className="bg-dark-yellow text-black px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-yellow-600 transition"
        >
          <FaPlus /> <span>Add Product</span>
        </button>
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-gray-700">
          <tr>
            <th className="px-4 py-2 text-left">Image</th>
            <th className="px-4 py-2 text-left">Name</th>
            <th className="px-4 py-2 text-left">Price</th>
            <th className="px-4 py-2 text-left">Stock</th>
            <th className="px-4 py-2 text-left">Sales</th>
            <th className="px-4 py-2 text-left">Category</th>
            <th className="px-4 py-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredProducts.map(product => (
            <tr key={product._id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-700">
              <td className="px-4 py-2">
                <img 
                  src={product.images?.[0] || '/placeholder.jpg'} 
                  alt={product.name} 
                  className="w-10 h-10 object-cover rounded" 
                />
              </td>
              <td className="px-4 py-2">{product.name}</td>
              <td className="px-4 py-2">{product.price} frw</td>
              <td className="px-4 py-2">{product.stock}</td>
              <td className="px-4 py-2">{product.salesCount || 0}</td>
              <td className="px-4 py-2">
                <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                  {product.category}
                </span>
              </td>
              <td className="px-4 py-2">
                <button onClick={() => editProduct(product)} className="text-blue-500 mr-2 hover:text-blue-700">
                  <FaEdit />
                </button>
                <button onClick={() => handleDeleteProduct(product._id)} className="text-red-500 hover:text-red-700">
                  <FaTrash />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}
      {/* Services Tab - Professional Services Management */}
      {activeTab === 'services' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold flex items-center"><FaWrench className="mr-2 text-dark-yellow" /> Professional Services Management</h2>
            <button onClick={() => { resetServiceForm(); setShowServiceModal(true); }} className="bg-dark-yellow text-black px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-yellow-600 transition"><FaPlus /> <span>Add Service</span></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map(service => (
              <div key={service._id} className="border rounded-xl p-4 hover:shadow-lg transition">
                <div className="text-dark-yellow text-3xl mb-3"><FaWrench /></div>
                <h3 className="font-semibold text-lg">{service.name}</h3>
                <p className="text-gray-500 text-sm mt-1 line-clamp-2">{service.description}</p>
                <div className="flex justify-between items-center mt-3">
                  <span className="text-dark-yellow font-bold">{service.price} Frw</span>
                  <div className="flex space-x-2">
                    <button onClick={() => editService(service)} className="text-blue-500 hover:text-blue-700"><FaEdit /></button>
                    <button onClick={() => handleDeleteService(service._id)} className="text-red-500 hover:text-red-700"><FaTrash /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Categories Tab - Shop by Category Management */}

       {activeTab === 'categories' && (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
    {/* Header Section */}
    <div className="flex flex-wrap justify-between items-center gap-4 mb-8 pb-4 border-b dark:border-gray-700">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold flex items-center">
          <FaFolderOpen className="mr-3 text-yellow-500" /> 
          Shop by Category Management
        </h2>
        <p className="text-gray-500 text-sm mt-2">Manage categories displayed on the website homepage</p>
      </div>
      <button 
        onClick={() => { resetCategoryForm(); setShowCategoryModal(true); }} 
        className="bg-yellow-500 text-black px-5 py-2.5 rounded-lg flex items-center space-x-2 hover:bg-yellow-600 transition-all duration-300 shadow-md hover:shadow-lg"
      >
        <FaPlus size={16} /> 
        <span>Add New Category</span>
      </button>
    </div>
    
    {/* Loading State */}
    {categoriesLoading ? (
      <div className="flex flex-col justify-center items-center py-16">
        <FaSpinner className="animate-spin text-4xl text-yellow-500 mb-3" />
        <p className="text-gray-500">Loading categories...</p>
      </div>
    ) : categories.length === 0 ? (
      /* Empty State */
      <div className="text-center py-16 bg-gray-50 dark:bg-gray-900 rounded-2xl">
        <FaFolderOpen className="text-6xl text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">No categories available</p>
        <p className="text-sm text-gray-400 mt-2">Click "Add New Category" to create your first category</p>
        <button 
          onClick={() => { resetCategoryForm(); setShowCategoryModal(true); }} 
          className="mt-6 bg-yellow-500 text-black px-6 py-2 rounded-full hover:bg-yellow-600 transition inline-flex items-center space-x-2"
        >
          <FaPlus size={14} />
          <span>Create Category</span>
        </button>
      </div>
    ) : (
      <>
        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{categories.length}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Categories</p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{categories.filter(c => c.active).length}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-gray-600">{categories.filter(c => !c.active).length}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Inactive</p>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map(category => (
            <div 
              key={category._id} 
              className={`group relative rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 bg-white dark:bg-gray-800 border ${!category.active ? 'opacity-70' : ''}`}
            >
              {/* Category Image */}
              <div className="relative overflow-hidden h-44">
                <img 
                  src={category.image || 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400'} 
                  alt={category.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                
                {/* Status Badge */}
                {!category.active && (
                  <div className="absolute top-3 right-3">
                    <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">Inactive</span>
                  </div>
                )}
              </div>
              
              {/* Category Info */}
              <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                <div className="flex justify-between items-start">
                  <h3 className="text-xl font-bold mb-1 group-hover:text-yellow-500 transition-colors line-clamp-1">
                    {category.name}
                  </h3>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button 
                      onClick={() => editCategory(category)} 
                      className="bg-white/20 backdrop-blur p-1.5 rounded-full hover:bg-white/40 transition"
                      title="Edit Category"
                    >
                      <FaEdit size={14} className="text-white" />
                    </button>
                    <button 
                      onClick={() => handleDeleteCategory(category._id)} 
                      className="bg-white/20 backdrop-blur p-1.5 rounded-full hover:bg-red-500/80 transition"
                      title="Delete Category"
                    >
                      <FaTrash size={14} className="text-white" />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <p className="text-sm opacity-90">
                      {category.productCount || category.count || 0} Products
                    </p>
                    {category.nameFr && category.nameFr !== category.name && (
                      <p className="text-xs opacity-70 mt-1">
                        FR: {category.nameFr}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleToggleCategoryStatus(category._id)} 
                      className={`px-2 py-1 text-xs rounded-full transition ${
                        category.active 
                          ? 'bg-green-500 text-white hover:bg-green-600' 
                          : 'bg-gray-500 text-white hover:bg-gray-600'
                      }`}
                    >
                      {category.active ? 'Active' : 'Inactive'}
                    </button>
                    <a 
                      href={`/category/${category.name.toLowerCase()}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="bg-yellow-500 text-black px-2 py-1 rounded-full text-xs font-semibold hover:bg-yellow-600 transition flex items-center gap-1"
                    >
                      View <FaArrowRight size={10} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </>
    )}
    
    {/* Footer Stats */}
    {categories.length > 0 && (
      <div className="mt-8 pt-6 border-t dark:border-gray-700">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            Showing {categories.length} total categories | 
            <span className="text-green-600 ml-1">{categories.filter(c => c.active).length} active</span> | 
            <span className="text-gray-600 ml-1">{categories.filter(c => !c.active).length} inactive</span>
          </p>
          {categories.length > 8 && (
            <button 
              onClick={() => window.location.href = '/categoryPage'}
              className="text-yellow-600 hover:underline flex items-center text-sm group"
            >
              View All Categories on Site
              <FaArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={12} />
            </button>
          )}
        </div>
      </div>
    )}
  </div>
)}
      {/* Orders Tab - Same as before */}
        {activeTab === 'orders' && (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
    {/* Header with Stats */}
    <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
      <div>
        <h2 className="text-2xl font-bold">Order Management</h2>
        <p className="text-gray-500 text-sm mt-1">Manage and track customer orders</p>
      </div>
      <div className="flex gap-3">
      
        <button 
          onClick={() => exportData('orders')}
          className="bg-green-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-600 transition"
        >
          <FaDownload size={14} /> Export
        </button>
      </div>
    </div>

    {/* Order Statistics Cards */}
    <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-center">
        <p className="text-xl font-bold text-blue-600">{orders.filter(o => o.status === 'pending').length}</p>
        <p className="text-xs text-gray-600">Pending</p>
      </div>
      <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 text-center">
        <p className="text-xl font-bold text-green-600">{orders.filter(o => o.status === 'confirmed').length}</p>
        <p className="text-xs text-gray-600">Confirmed</p>
      </div>
      <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3 text-center">
        <p className="text-xl font-bold text-purple-600">{orders.filter(o => o.status === 'processing').length}</p>
        <p className="text-xs text-gray-600">Processing</p>
      </div>
      <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3 text-center">
        <p className="text-xl font-bold text-orange-600">{orders.filter(o => o.status === 'shipped').length}</p>
        <p className="text-xs text-gray-600">Shipped</p>
      </div>
      <div className="bg-green-100 dark:bg-green-900/40 rounded-lg p-3 text-center">
        <p className="text-xl font-bold text-green-700">{orders.filter(o => o.status === 'delivered').length}</p>
        <p className="text-xs text-gray-600">Delivered</p>
      </div>
      <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3 text-center">
        <p className="text-xl font-bold text-red-600">{orders.filter(o => o.status === 'cancelled').length}</p>
        <p className="text-xs text-gray-600">Cancelled</p>
      </div>
    </div>

    {/* Orders List */}
    <div className="space-y-4">
      {filteredOrders.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <FaShoppingCart className="text-5xl mx-auto mb-3 opacity-50" />
          <p>No orders found</p>
        </div>
      ) : (
        filteredOrders.map(order => (
          <div key={order._id} className="border rounded-lg p-4 hover:shadow-md transition">
            <div className="flex flex-wrap justify-between items-start gap-4">
              {/* Order Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <p className="font-semibold text-lg">Order #{order._id?.slice(-8)}</p>
                  <span className={`px-2 py-1 text-xs rounded-full {
                    order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                    order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    order.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                    order.status === 'processing' ? 'bg-purple-100 text-purple-700' :
                    'bg-orange-100 text-orange-700'
                  } Frw`}>
                    {order.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-600">Customer: {order.user?.username || 'Guest'}</p>
                <p className="text-sm text-gray-600">Phone: {order.customerInfo?.phone || 'N/A'}</p>
                <p className="text-sm text-gray-600">Address: {order.customerInfo?.address || 'N/A'}</p>
                <p className="text-sm text-gray-600">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              
              {/* Order Total & Actions */}
              <div className="text-right">
                <p className="text-2xl font-bold text-dark-yellow">{order.totalAmount?.toFixed(2)} Frw</p>
                <p className="text-xs text-gray-500 mb-2">{order.items?.length || 0} items</p>
                <div className="flex gap-2">
                  <button 
                    onClick={() => viewOrderDetails(order)}
                    className="text-blue-500 hover:text-blue-700 text-sm flex items-center gap-1"
                  >
                    <FaEye size={14} /> View
                  </button>
                  <select 
                    value={order.status} 
                    onChange={(e) => handleOrderStatus(order._id, e.target.value)}
                    className="px-2 py-1 text-sm border rounded-lg focus:outline-none focus:border-dark-yellow"
                  >
                    <option value="pending">📋 Pending</option>
                    <option value="confirmed">✅ Confirmed</option>
                    <option value="processing">⚙️ Processing</option>
                    <option value="shipped">🚚 Shipped</option>
                    <option value="delivered">📦 Delivered</option>
                    <option value="cancelled">❌ Cancelled</option>
                  </select>
                  <button 
                    onClick={() => deleteOrder(order._id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTrash size={14} />
                  </button>
                </div>
              </div>
            </div>
            
            {/* Order Items Preview */}
            <div className="mt-3 pt-3 border-t">
              <p className="text-xs font-semibold mb-2">Items:</p>
              <div className="flex flex-wrap gap-2">
                {order.items?.slice(0, 3).map((item, idx) => (
                  <span key={idx} className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                    {item.name} x{item.quantity}
                  </span>
                ))}
                {order.items?.length > 3 && (
                  <span className="text-xs text-gray-500">+{order.items.length - 3} more</span>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
)}

{/* Order Details Modal */}
{showOrderModal && selectedOrder && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
    <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
      {/* Modal Header */}
      <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 p-4 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Order Details</h2>
          <p className="text-sm text-gray-500">Order #{selectedOrder._id?.slice(-8)}</p>
        </div>
        <button onClick={() => setShowOrderModal(false)} className="text-gray-500 hover:text-gray-700">
          <FaTimes size={24} />
        </button>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Order Status Update */}
        <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500">Current Status</p>
              <p className={`text-lg font-semibold ${
                selectedOrder.status === 'delivered' ? 'text-green-600' :
                selectedOrder.status === 'cancelled' ? 'text-red-600' : 'text-dark-yellow'
              }`}>
                {selectedOrder.status?.toUpperCase()}
              </p>
            </div>
            <div>
              <select
                value={selectedOrder.status}
                onChange={(e) => {
                  handleOrderStatus(selectedOrder._id, e.target.value);
                  setShowOrderModal(false);
                }}
                className="px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow"
              >
                <option value="pending">📋 Pending</option>
                <option value="confirmed">✅ Confirmed</option>
                <option value="processing">⚙️ Processing</option>
                <option value="shipped">🚚 Shipped</option>
                <option value="delivered">📦 Delivered</option>
                <option value="cancelled">❌ Cancelled</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Customer Information */}
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <FaUser className="mr-2 text-dark-yellow" /> Customer Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
            <div>
              <p className="text-xs text-gray-500">Name</p>
              <p className="font-medium">{selectedOrder.customerInfo?.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Phone</p>
              <p className="font-medium">{selectedOrder.customerInfo?.phone || 'N/A'}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs text-gray-500">Address</p>
              <p className="font-medium">{selectedOrder.customerInfo?.address || 'N/A'}</p>
            </div>
          </div>
        </div>
        
        {/* Order Items */}
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <FaShoppingCart className="mr-2 text-dark-yellow" /> Order Items
          </h3>
          <div className="space-y-3">
            {selectedOrder.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                </div>
                <p className="font-semibold text-dark-yellow">{(item.price * item.quantity).toFixed(2)} Frw</p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Order Summary */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Order Summary</h3>
          <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{selectedOrder.totalAmount?.toFixed(2)} Frw</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{selectedOrder.totalAmount > 100 ? 'Free' : '9.99 Frw'}</span>
            </div>
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="text-dark-yellow text-xl">{selectedOrder.totalAmount?.toFixed(2)} Frw</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Payment Method */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Payment Method</h3>
          <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4">
            <p className="capitalize">{selectedOrder.paymentMethod || 'Cash on Delivery'}</p>
          </div>
        </div>
        
        {/* Order Timeline */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Order Timeline</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>
              <div>
                <p className="font-medium">Order Placed</p>
                <p className="text-xs text-gray-500">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>
            </div>
            {selectedOrder.status === 'confirmed' && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>
                <div>
                  <p className="font-medium">Order Confirmed</p>
                  <p className="text-xs text-gray-500">Order has been confirmed</p>
                </div>
              </div>
            )}
            {selectedOrder.status === 'shipped' && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs">📦</div>
                <div>
                  <p className="font-medium">Order Shipped</p>
                  <p className="text-xs text-gray-500">Your order is on the way</p>
                </div>
              </div>
            )}
            {selectedOrder.status === 'delivered' && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">✓</div>
                <div>
                  <p className="font-medium">Delivered</p>
                  <p className="text-xs text-gray-500">Order has been delivered</p>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t">
          <button 
            onClick={() => {
              handleOrderStatus(selectedOrder._id, 'cancelled');
              setShowOrderModal(false);
            }}
            className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition"
            disabled={selectedOrder.status === 'delivered' || selectedOrder.status === 'cancelled'}
          >
            Cancel Order
          </button>
          <button 
            onClick={() => {
              if (window.confirm('Print this order?')) {
                window.print();
              }
            }}
            className="flex-1 border border-dark-yellow text-dark-yellow py-2 rounded-lg hover:bg-dark-yellow hover:text-black transition"
          >
            Print Order
          </button>
        </div>
      </div>
    </div>
  </div>
)}

      {/* Users Tab - Same as before */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-bold">User Management</h2><button onClick={() => { resetUserForm(); setShowUserModal(true); }} className="bg-dark-yellow text-black px-4 py-2 rounded-lg flex items-center space-x-2"><FaUserPlus /> <span>Add User</span></button></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="bg-gray-50 dark:bg-gray-700"><tr><th className="px-4 py-2">Username</th><th className="px-4 py-2">Phone</th><th className="px-4 py-2">Role</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">Actions</th></tr></thead>
          <tbody>{users.map(userItem => (<tr key={userItem._id} className="border-b"><td className="px-4 py-2">{userItem.username}</td><td className="px-4 py-2">{userItem.phoneNumber}</td><td className="px-4 py-2"><span className={`px-2 py-1 text-xs rounded-full ${userItem.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>{userItem.role}</span></td><td className="px-4 py-2"><span className={`px-2 py-1 text-xs rounded-full ${userItem.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{userItem.isActive !== false ? 'Active' : 'Inactive'}</span></td><td className="px-4 py-2"><button onClick={() => editUser(userItem)} className="text-blue-500 mr-2"><FaEdit /></button>{userItem.role !== 'admin' && <button onClick={() => handleDeleteUser(userItem._id)} className="text-red-500"><FaTrash /></button>}</td></tr>))}</tbody></table></div>
        </div>
      )}

      {/* Testimonials Tab - Same as before */}
      {activeTab === 'testimonials' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-bold">Testimonial Management</h2><button onClick={() => { resetTestimonialForm(); setShowTestimonialModal(true); }} className="bg-dark-yellow text-black px-4 py-2 rounded-lg flex items-center space-x-2"><FaPlus /> <span>Add Testimonial</span></button></div>
          <div className="overflow-x-auto"><table className="w-full"><thead className="bg-gray-50 dark:bg-gray-700"><tr><th className="px-4 py-2">Customer</th><th className="px-4 py-2">Location</th><th className="px-4 py-2">Rating</th><th className="px-4 py-2">Comment</th><th className="px-4 py-2">Status</th><th className="px-4 py-2">Actions</th></tr></thead>
          <tbody>{testimonials.map(testimonial => (<tr key={testimonial._id} className="border-b"><td className="px-4 py-2 font-semibold">{testimonial.name}</td><td className="px-4 py-2">{testimonial.location}</td><td className="px-4 py-2"><div className="flex">{renderStars(testimonial.rating)}</div></td><td className="px-4 py-2 max-w-xs truncate">{testimonial.comment}</td><td className="px-4 py-2"><button onClick={() => handleToggleTestimonialApproval(testimonial._id, testimonial.isApproved)} className={`px-2 py-1 text-xs rounded-full ${testimonial.isApproved !== false ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{testimonial.isApproved !== false ? 'Approved' : 'Pending'}</button></td><td className="px-4 py-2"><button onClick={() => editTestimonial(testimonial)} className="text-blue-500 mr-2"><FaEdit /></button><button onClick={() => handleDeleteTestimonial(testimonial._id)} className="text-red-500"><FaTrash /></button></td></tr>))}</tbody></table></div>
        </div>
      )}

      {/* Chat Tab - Same as before */}
{/* Chat Tab */}
{activeTab === 'chat' && (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
    {/* Users List */}
    <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
      <h3 className="font-bold mb-4 flex items-center">
        <FaUsers className="mr-2 text-yellow-500" /> 
        Customers ({users.filter(u => u.role === 'user').length})
      </h3>
      <div className="space-y-2 max-h-[600px] overflow-y-auto">
        {users.filter(u => u.role === 'user').length === 0 ? (
          <div className="text-center py-8 text-gray-500">No customers yet</div>
        ) : (
          users.filter(u => u.role === 'user').map(userItem => (
            <button
              key={userItem._id}
              onClick={() => setSelectedUser(userItem)}
              className={`w-full text-left px-4 py-3 rounded-lg transition ${
                selectedUser?._id === userItem._id 
                  ? 'bg-yellow-500 text-black' 
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-white">
                  {userItem.username?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold">{userItem.username}</p>
                  <p className="text-xs text-gray-500">{userItem.phoneNumber}</p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
    
    {/* Chat Area */}
    <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg flex flex-col h-[600px]">
      {selectedUser ? (
        <>
          {/* Chat Header */}
          <div className="flex items-center space-x-3 border-b pb-3 mb-4 p-4 bg-gray-800 rounded-t-xl">
            <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center text-black font-bold">
              {selectedUser.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-white">{selectedUser.username}</h3>
              <p className="text-xs text-gray-300">{selectedUser.phoneNumber}</p>
            </div>
          </div>
          
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-900" ref={messagesEndRef}>
            {/* Reply Preview */}
            {replyTo && (
              <div className="mb-2 p-2 bg-gray-200 dark:bg-gray-600 rounded-lg flex justify-between items-center">
                <div className="flex-1">
                  <p className="text-xs font-semibold text-yellow-600">Replying to:</p>
                  <p className="text-xs truncate">{replyTo.message}</p>
                </div>
                <button onClick={() => setReplyTo(null)} className="text-gray-500 hover:text-gray-700">
                  <FaTimes size={12} />
                </button>
              </div>
            )}
            
            {/* Edit Message Preview */}
            {editingMessage && (
              <div className="mb-2 p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg flex justify-between items-center">
                <div className="flex-1">
                  <p className="text-xs font-semibold text-blue-600">Editing message:</p>
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="flex-1 text-sm bg-transparent border-none focus:outline-none"
                    autoFocus
                    onKeyPress={(e) => e.key === 'Enter' && updateMessage()}
                  />
                </div>
                <div className="flex gap-2">
                  <button onClick={updateMessage} className="text-green-500 hover:text-green-600">
                    <FaCheck size={14} />
                  </button>
                  <button onClick={() => { setEditingMessage(null); setEditText(''); }} className="text-red-500 hover:text-red-600">
                    <FaTimes size={14} />
                  </button>
                </div>
              </div>
            )}
            
            {messages.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <FaComments className="text-5xl mx-auto mb-3 opacity-50" />
                <p className="font-medium">No messages yet</p>
                <p className="text-sm">Start a conversation with {selectedUser?.username}</p>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isAdmin = msg.sender === user?.id || msg.role === 'admin';
                const isImage = msg.isImage || (msg.message && msg.message.startsWith('[Image]'));
                const imageUrl = msg.imageUrl || (msg.message?.startsWith('[Image]') ? msg.message.replace('[Image]', '').trim() : null);
                
                return (
                  <div key={msg._id || idx} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'} animate-fade-in group`}>
                    {/* Avatar for customer messages */}
                    {!isAdmin && (
                      <div className="flex-shrink-0 mr-2 self-end mb-1">
                        <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {selectedUser?.username?.charAt(0).toUpperCase()}
                        </div>
                      </div>
                    )}
                    
                    {/* Message Bubble */}
                    <div className={`max-w-[75%] ${isAdmin ? 'order-2' : 'order-1'} relative group`}>
                      <div className={`relative p-3 rounded-2xl ${
                        isAdmin 
                          ? 'bg-yellow-500 text-black rounded-br-none' 
                          : 'bg-white dark:bg-gray-700 rounded-bl-none shadow'
                      }`}>
                        
                        {/* Reply Indicator */}
                        {msg.replyTo && (
                          <div className="mb-2 p-1.5 bg-black/10 rounded text-xs">
                            <p className="font-semibold text-[10px] opacity-70">↩️ Reply to:</p>
                            <p className="text-[10px] truncate">{msg.replyTo}</p>
                          </div>
                        )}
                        
                        {/* Image Message */}
                        {isImage ? (
                          <div className="relative">
                            <img 
                              src={imageUrl || msg.imageUrl} 
                              alt="Shared image" 
                              className="max-w-full rounded-lg max-h-48 object-cover cursor-pointer"
                              onClick={() => window.open(imageUrl || msg.imageUrl, '_blank')}
                            />
                            <p className="text-xs mt-1 opacity-70 break-words">{msg.caption || ''}</p>
                          </div>
                        ) : (
                          /* Text Message */
                          <p className="text-sm break-words whitespace-pre-wrap">{msg.message}</p>
                        )}
                        
                        {/* Message Footer */}
                        <div className={`flex items-center justify-end gap-1 mt-1 ${isAdmin ? 'text-black/60' : 'text-gray-500'}`}>
                          <span className="text-[10px]">
                            {msg.createdAt 
                              ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                              : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            }
                          </span>
                          
                          {/* Message Status */}
                          {isAdmin && (
                            <span className="text-[10px]">
                              {msg.isRead ? (
                                <FaCheckCircle className="text-blue-500" size={10} />
                              ) : msg.delivered ? (
                                <FaCheckCircle className="text-gray-500" size={10} />
                              ) : (
                                <FaCheck className="text-gray-500" size={10} />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      {/* Message Actions Menu */}
                      <div className={`absolute ${isAdmin ? 'left-[-40px]' : 'right-[-40px]'} top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200`}>
                        <div className="bg-white dark:bg-gray-800 rounded-full shadow-lg flex flex-col p-1 gap-1">
                          <button 
                            onClick={() => {
                              setReplyTo({ id: msg._id, message: msg.message, sender: msg.sender });
                              setEditingMessage(null);
                            }}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
                            title="Reply"
                          >
                            <FaReply size={12} className="text-gray-600" />
                          </button>
                          
                          {isAdmin && (
                            <button 
                              onClick={() => {
                                setEditingMessage(msg._id);
                                setEditText(msg.message);
                                setReplyTo(null);
                              }}
                              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
                              title="Edit"
                            >
                              <FaEdit size={12} className="text-gray-600" />
                            </button>
                          )}
                          
                          <button 
                            onClick={() => {
                              if (window.confirm('Delete this message?')) {
                                handleDeleteMessage(msg._id);
                              }
                            }}
                            className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-full transition"
                            title="Delete"
                          >
                            <FaTrash size={12} className="text-red-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            
            {/* Auto-scroll to bottom */}
            <div ref={bottomRef} />
          </div>
          
          {/* Message Input Area - Simple attachment button (NO DROPDOWN) */}
          <div className="border-t p-3 bg-white dark:bg-gray-800 rounded-b-xl">
            {/* Image Preview */}
            {imagePreview && (
              <div className="mb-2 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center gap-2">
                <img src={imagePreview} alt="Preview" className="w-12 h-12 object-cover rounded" />
                <div className="flex-1">
                  <p className="text-xs font-medium">Image ready to send</p>
                  <p className="text-xs text-gray-500">Click send to share</p>
                </div>
                <button onClick={() => { setImagePreview(null); setImageFile(null); }} className="text-red-500">
                  <FaTimes />
                </button>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              {/* Attachment Button - SIMPLE BUTTON ONLY, NO DROPDOWN */}
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                title="Attach image"
              >
                <FaPaperclip className="text-gray-500" size={18} />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageSelect}
                accept="image/*"
                className="hidden"
              />
              
              {/* Message Input */}
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:border-yellow-500 dark:bg-gray-700 dark:border-gray-600"
              />
              
              {/* Send Button */}
              <button
                onClick={sendMessage}
                disabled={(!newMessage.trim() && !imageFile) || sendingMessage}
                className="bg-yellow-500 text-black px-5 py-2 rounded-full hover:bg-yellow-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                {sendingMessage ? <FaSpinner className="animate-spin" size={14} /> : <FaPaperPlane size={14} />}
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center py-12">
          <FaComments className="text-6xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Select a customer to start chatting</p>
        </div>
      )}
    </div>
  </div>
)}
           {/* Analytics Tab - Dynamic Charts from Database */}
{activeTab === 'analytics' && (
  <div className="space-y-8">
    {/* Sales Performance Chart */}
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Sales Performance</h2>
          <p className="text-gray-500 text-sm mt-1">Monthly revenue and order trends</p>
        </div>
        <div className="flex gap-2">
          <select 
            onChange={(e) => setChartPeriod(e.target.value)}
            className="px-3 py-1 border rounded-lg text-sm focus:outline-none focus:border-dark-yellow"
          >
            <option value="6">Last 6 months</option>
            <option value="12">Last 12 months</option>
            <option value="all">All time</option>
          </select>
        </div>
      </div>
      
      {/* Revenue Chart */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3">Revenue Trend</h3>
        <Line 
          data={{
            labels: stats.monthlySales?.map(item => {
              const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
              return monthNames[item._id - 1] || `Month ${item._id}`;
            }) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
              label: 'Revenue ($)',
              data: stats.monthlySales?.map(item => item.total) || [0, 0, 0, 0, 0, 0],
              borderColor: '#D4A017',
              backgroundColor: 'rgba(212, 160, 23, 0.1)',
              fill: true,
              tension: 0.4,
              pointBackgroundColor: '#D4A017',
              pointBorderColor: '#fff',
              pointBorderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 6
            }]
          }}
          options={{
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: {
                position: 'top',
              },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return `Revenue: $${context.raw.toLocaleString()}`;
                  }
                }
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: function(value) {
                    return '$' + value.toLocaleString();
                  }
                }
              }
            }
          }}
        />
      </div>
      
      {/* Orders Chart */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Order Volume</h3>
        <Bar 
          data={{
            labels: stats.monthlySales?.map(item => {
              const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
              return monthNames[item._id - 1] || `Month ${item._id}`;
            }) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
              label: 'Number of Orders',
              data: stats.monthlySales?.map(item => item.count) || [0, 0, 0, 0, 0, 0],
              backgroundColor: '#D4A017',
              borderRadius: 8,
              barPercentage: 0.7,
              categoryPercentage: 0.8
            }]
          }}
          options={{
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
              legend: {
                position: 'top',
              },
              tooltip: {
                callbacks: {
                  label: function(context) {
                    return `Orders: ${context.raw}`;
                  }
                }
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  stepSize: 1
                }
              }
            }
          }}
        />
      </div>
    </div>
    
    {/* Top Selling Products */}
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">🏆 Top Selling Products</h2>
      <div className="space-y-4">
        {stats.topProducts?.length > 0 ? (
          stats.topProducts.map((product, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:shadow-md transition">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-dark-yellow rounded-full flex items-center justify-center text-black font-bold">
                  #{idx + 1}
                </div>
                <div>
                  <p className="font-semibold">{product.name}</p>
                  <p className="text-xs text-gray-500">Category: {product.category || 'N/A'}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-dark-yellow">{product.salesCount || 0} sold</p>
                <p className="text-xs text-gray-500">${(product.price || 0).toFixed(2)} each</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No product sales data available</p>
            <p className="text-sm mt-1">Add products and start selling to see analytics</p>
          </div>
        )}
      </div>
    </div>
    
    {/* Category Distribution */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold mb-4">📊 Category Distribution</h2>
        <div className="space-y-3">
          {(() => {
            const categories = {};
            products.forEach(p => {
              if (!p.isService && p.category) {
                const catName = p.category.charAt(0).toUpperCase() + p.category.slice(1);
                categories[catName] = (categories[catName] || 0) + 1;
              }
            });
            const total = Object.values(categories).reduce((a, b) => a + b, 0);
            
            return Object.entries(categories).length > 0 ? (
              Object.entries(categories).map(([name, count], idx) => (
                <div key={idx} className="flex justify-between items-center">
                  <span className="text-sm">{name}</span>
                  <div className="flex-1 mx-4 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-dark-yellow h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${(count / total) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold">{((count / total) * 100).toFixed(0)}%</span>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-500">No category data available</div>
            );
          })()}
        </div>
      </div>
      
      {/* Customer Metrics */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold mb-4">👥 Customer Metrics</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-3xl font-bold text-dark-yellow">{stats.totalUsers || 0}</p>
            <p className="text-sm text-gray-500">Total Customers</p>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-3xl font-bold text-dark-yellow">{orders.length || 0}</p>
            <p className="text-sm text-gray-500">Total Orders</p>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-3xl font-bold text-dark-yellow">
              {stats.totalUsers > 0 ? ((orders.length / stats.totalUsers) * 100).toFixed(1) : 0}%
            </p>
            <p className="text-sm text-gray-500">Conversion Rate</p>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-3xl font-bold text-dark-yellow">
              {stats.totalRevenue > 0 && orders.length > 0 ? (stats.totalRevenue / orders.length).toFixed(0) : 0}
            </p>
            <p className="text-sm text-gray-500">Avg Order Value ($)</p>
          </div>
        </div>
      </div>
    </div>
    
    {/* Monthly Performance Table */}
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold mb-4">📈 Monthly Performance</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold">Month</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Revenue</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Orders</th>
              <th className="px-4 py-3 text-right text-sm font-semibold">Avg Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {stats.monthlySales?.length > 0 ? (
              stats.monthlySales.map((month, idx) => {
                const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                return (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <td className="px-4 py-3 text-sm">{monthNames[month._id - 1] || `Month ${month._id}`}</td>
                    <td className="px-4 py-3 text-right text-sm font-semibold text-dark-yellow">
                      ${month.total?.toLocaleString() || 0}
                    </td>
                    <td className="px-4 py-3 text-right text-sm">{month.count || 0}</td>
                    <td className="px-4 py-3 text-right text-sm">
                      ${month.count > 0 ? ((month.total / month.count).toFixed(2)) : 0}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="4" className="text-center py-8 text-gray-500">No monthly data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
    
    {/* Performance Summary Cards */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 text-center">
        <p className="text-2xl font-bold text-dark-yellow">
          {stats.totalRevenue > 0 ? `$${stats.totalRevenue.toLocaleString()}` : '$0'}
        </p>
        <p className="text-xs text-gray-500 mt-1">Total Revenue</p>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 text-center">
        <p className="text-2xl font-bold text-dark-yellow">{orders.length || 0}</p>
        <p className="text-xs text-gray-500 mt-1">Total Orders</p>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 text-center">
        <p className="text-2xl font-bold text-dark-yellow">{stats.totalUsers || 0}</p>
        <p className="text-xs text-gray-500 mt-1">Total Customers</p>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 text-center">
        <p className="text-2xl font-bold text-dark-yellow">
          {stats.totalRevenue > 0 && orders.length > 0 ? (stats.totalRevenue / orders.length).toFixed(0) : 0}
        </p>
        <p className="text-xs text-gray-500 mt-1">Avg Order Value</p>
      </div>
    </div>
  </div>
)}

      {/* Product Modal - Same as before */}
     {/* Product Modal with Multiple Images */}
<Modal isOpen={showProductModal} onClose={() => { setShowProductModal(false); resetProductImages(); }} title={editingProduct ? 'Edit Product' : 'Add Product'} size="large">
  <div className="space-y-4 max-h-[80vh] overflow-y-auto px-2">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium mb-1">Name (English) *</label>
        <input 
          type="text" 
          value={productForm.name} 
          onChange={(e) => setProductForm({...productForm, name: e.target.value})} 
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow" 
          required 
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Name (French)</label>
        <input 
          type="text" 
          value={productForm.nameFr} 
          onChange={(e) => setProductForm({...productForm, nameFr: e.target.value})} 
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow" 
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Name (Kinyarwanda)</label>
        <input 
          type="text" 
          value={productForm.nameRw} 
          onChange={(e) => setProductForm({...productForm, nameRw: e.target.value})} 
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow" 
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Price ($) *</label>
        <input 
          type="number" 
          step="0.01" 
          value={productForm.price} 
          onChange={(e) => setProductForm({...productForm, price: e.target.value})} 
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow" 
          required 
        />
      </div>
    <div>
  <label className="block text-sm font-medium mb-1">Category *</label>
  <select 
    value={productForm.category} 
    onChange={(e) => setProductForm({...productForm, category: e.target.value})} 
    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow"
  >
    <option value="">Select Category</option>
    {categories.filter(c => c.active !== false).map(cat => (
      <option key={cat.id} value={cat.name.toLowerCase()}>
        {cat.name}
      </option>
    ))}
  </select>
</div>
      <div>
        <label className="block text-sm font-medium mb-1">Stock</label>
        <input 
          type="number" 
          value={productForm.stock} 
          onChange={(e) => setProductForm({...productForm, stock: e.target.value})} 
          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow" 
        />
      </div>
      <div className="col-span-2">
        <label className="flex items-center space-x-2">
          <input 
            type="checkbox" 
            checked={productForm.isService} 
            onChange={(e) => setProductForm({...productForm, isService: e.target.checked})} 
          />
          <span>This is a service (not a physical product)</span>
        </label>
      </div>
    </div>

    {/* Descriptions */}
    <div>
      <label className="block text-sm font-medium mb-1">Description (English) *</label>
      <textarea 
        rows="3" 
        value={productForm.description} 
        onChange={(e) => setProductForm({...productForm, description: e.target.value})} 
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow" 
        required
      ></textarea>
    </div>
    <div>
      <label className="block text-sm font-medium mb-1">Description (French)</label>
      <textarea 
        rows="2" 
        value={productForm.descriptionFr} 
        onChange={(e) => setProductForm({...productForm, descriptionFr: e.target.value})} 
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow" 
      ></textarea>
    </div>
    <div>
      <label className="block text-sm font-medium mb-1">Description (Kinyarwanda)</label>
      <textarea 
        rows="2" 
        value={productForm.descriptionRw} 
        onChange={(e) => setProductForm({...productForm, descriptionRw: e.target.value})} 
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow" 
      ></textarea>
    </div>

    {/* Multiple Images Section */}
    <div className="border-t pt-4">
      <label className="block text-sm font-medium mb-3">Product Images (Up to 4 images)</label>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="border rounded-lg p-3">
            <div className="text-center">
              {uploadingImageIndex === index ? (
                <div className="w-full h-32 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-2">
                  <FaSpinner className="animate-spin text-dark-yellow text-2xl" />
                </div>
              ) : imageUrls[index] ? (
                <div className="relative">
                  <img 
                    src={imageUrls[index]} 
                    alt={`Preview ${index + 1}`} 
                    className="w-full h-32 object-cover rounded-lg mb-2" 
                  />
                  <button 
                    onClick={() => handleRemoveProductImage(index)} 
                    className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                  >
                    <FaTrash size={12} />
                  </button>
                </div>
              ) : (
                <div className="w-full h-32 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-2">
                  <FaUpload className="text-gray-400 text-2xl" />
                </div>
              )}
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => handleProductImageUpload(index, e.target.files[0])} 
                className="text-xs w-full" 
                disabled={uploadingProductImage} 
              />
              <input 
                type="text" 
                placeholder="Or enter image URL" 
                value={imageUrls[index]} 
                onChange={(e) => handleProductImageUrlChange(index, e.target.value)} 
                className="w-full text-xs mt-2 px-2 py-1 border rounded" 
              />
              <p className="text-xs text-gray-500 mt-1">Image {index + 1}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-500 mt-2">Tip: You can upload up to 4 images per product. First image will be the main product image.</p>
    </div>

    <div className="flex justify-end space-x-3 pt-4 border-t">
      <button 
        onClick={() => { setShowProductModal(false); resetProductImages(); }} 
        className="px-4 py-2 border rounded-lg hover:bg-gray-50"
      >
        Cancel
      </button>
      <button 
        onClick={editingProduct ? handleUpdateProduct : handleAddProduct} 
        className="px-4 py-2 bg-dark-yellow text-black rounded-lg hover:bg-yellow-600"
      >
        {editingProduct ? 'Update Product' : 'Add Product'}
      </button>
    </div>
  </div>
</Modal>
      {/* Service Modal */}
      <Modal isOpen={showServiceModal} onClose={() => setShowServiceModal(false)} title={editingService ? 'Edit Service' : 'Add Service'} size="medium">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">Name (English) *</label><input type="text" value={serviceForm.name} onChange={(e) => setServiceForm({...serviceForm, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
            <div><label className="block text-sm font-medium mb-1">Name (French)</label><input type="text" value={serviceForm.nameFr} onChange={(e) => setServiceForm({...serviceForm, nameFr: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-1">Name (Kinyarwanda)</label><input type="text" value={serviceForm.nameRw} onChange={(e) => setServiceForm({...serviceForm, nameRw: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
            <div><label className="block text-sm font-medium mb-1">Price ($) *</label><input type="number" step="0.01" value={serviceForm.price} onChange={(e) => setServiceForm({...serviceForm, price: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
            <div><label className="block text-sm font-medium mb-1">Duration</label><input type="text" value={serviceForm.duration} onChange={(e) => setServiceForm({...serviceForm, duration: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="e.g., 1-2 hours" /></div>
            <div><label className="block text-sm font-medium mb-1">Warranty</label><input type="text" value={serviceForm.warranty} onChange={(e) => setServiceForm({...serviceForm, warranty: e.target.value})} className="w-full px-3 py-2 border rounded-lg" placeholder="e.g., 30-day" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">Description (English) *</label><textarea rows="3" value={serviceForm.description} onChange={(e) => setServiceForm({...serviceForm, description: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required></textarea></div>
          <div><label className="block text-sm font-medium mb-1">Description (French)</label><textarea rows="2" value={serviceForm.descriptionFr} onChange={(e) => setServiceForm({...serviceForm, descriptionFr: e.target.value})} className="w-full px-3 py-2 border rounded-lg"></textarea></div>
          <div><label className="block text-sm font-medium mb-1">Description (Kinyarwanda)</label><textarea rows="2" value={serviceForm.descriptionRw} onChange={(e) => setServiceForm({...serviceForm, descriptionRw: e.target.value})} className="w-full px-3 py-2 border rounded-lg"></textarea></div>
          <div className="flex justify-end space-x-3 pt-4">
            <button onClick={() => setShowServiceModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
            <button onClick={editingService ? handleUpdateService : handleAddService} className="px-4 py-2 bg-dark-yellow text-black rounded-lg hover:bg-yellow-600">Save</button>
          </div>
        </div>
      </Modal>

{/* Category Modal */}
<Modal isOpen={showCategoryModal} onClose={() => setShowCategoryModal(false)} title={editingCategory ? 'Edit Category' : 'Add Category'} size="medium">
  <div className="space-y-4">
    <div>
      <label className="block text-sm font-medium mb-1">Display Name (English) *</label>
      <input 
        type="text" 
        value={categoryForm.name} 
        onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})} 
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-yellow-500" 
        placeholder="e.g., Gaming PCs"
        required 
      />
      <p className="text-xs text-gray-500 mt-1">This name will be displayed on the website</p>
    </div>
    
    <div>
      <label className="block text-sm font-medium mb-1">Name (French)</label>
      <input 
        type="text" 
        value={categoryForm.nameFr} 
        onChange={(e) => setCategoryForm({...categoryForm, nameFr: e.target.value})} 
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-yellow-500" 
        placeholder="e.g., PC Gamer"
      />
    </div>
    
    <div>
      <label className="block text-sm font-medium mb-1">Name (Kinyarwanda)</label>
      <input 
        type="text" 
        value={categoryForm.nameRw} 
        onChange={(e) => setCategoryForm({...categoryForm, nameRw: e.target.value})} 
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-yellow-500" 
        placeholder="e.g., Mudasobwa yumukino"
      />
    </div>
    
    <div>
      <label className="block text-sm font-medium mb-1">Category Image URL</label>
      <input 
        type="text" 
        value={categoryForm.image} 
        onChange={(e) => setCategoryForm({...categoryForm, image: e.target.value})} 
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-yellow-500" 
        placeholder="https://example.com/category-image.jpg"
      />
      <p className="text-xs text-gray-500 mt-1">Enter a valid image URL for the category banner</p>
    </div>
    
    <div>
      <label className="block text-sm font-medium mb-1">Display Order</label>
      <input 
        type="number" 
        value={categoryForm.order} 
        onChange={(e) => setCategoryForm({...categoryForm, order: parseInt(e.target.value) || 0})} 
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-yellow-500" 
        placeholder="0"
      />
      <p className="text-xs text-gray-500 mt-1">Lower numbers appear first</p>
    </div>
    
    <div>
      <label className="flex items-center space-x-2">
        <input 
          type="checkbox" 
          checked={categoryForm.active} 
          onChange={(e) => setCategoryForm({...categoryForm, active: e.target.checked})} 
          className="w-4 h-4 text-yellow-500"
        />
        <span>Active (visible on website)</span>
      </label>
    </div>
    
    {/* Preview section */}
    {categoryForm.image && (
      <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <p className="text-xs text-gray-500 mb-2">Image Preview:</p>
        <img 
          src={categoryForm.image} 
          alt="Category preview" 
          className="w-full h-32 object-cover rounded-lg"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400';
          }}
        />
      </div>
    )}
    
    <div className="flex justify-end space-x-3 pt-4 border-t">
      <button 
        onClick={() => setShowCategoryModal(false)} 
        className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
      >
        Cancel
      </button>
      <button 
        onClick={editingCategory ? handleUpdateCategory : handleAddCategory} 
        className="px-4 py-2 bg-yellow-500 text-black rounded-lg hover:bg-yellow-600 transition"
      >
        {editingCategory ? 'Update Category' : 'Add Category'}
      </button>
    </div>
  </div>
</Modal>

      {/* User Modal - Same as before */}
      <Modal isOpen={showUserModal} onClose={() => setShowUserModal(false)} title={editingUser ? 'Edit User' : 'Add User'} size="medium">
        <div className="space-y-4"><div><label>Username</label><input type="text" value={userForm.username} onChange={(e) => setUserForm({...userForm, username: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div><div><label>Phone Number</label><input type="tel" value={userForm.phoneNumber} onChange={(e) => setUserForm({...userForm, phoneNumber: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div><div><label>Role</label><select value={userForm.role} onChange={(e) => setUserForm({...userForm, role: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="user">User</option><option value="admin">Admin</option></select></div><div><label><input type="checkbox" checked={userForm.isActive} onChange={(e) => setUserForm({...userForm, isActive: e.target.checked})} /> Active Account</label></div><div className="flex justify-end space-x-3"><button onClick={() => setShowUserModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button><button onClick={editingUser ? handleUpdateUser : handleAddUser} className="px-4 py-2 bg-dark-yellow text-black rounded-lg">Save</button></div></div>
      </Modal>

      {/* Testimonial Modal - Same as before */}
      <Modal isOpen={showTestimonialModal} onClose={() => setShowTestimonialModal(false)} title={editingTestimonial ? 'Edit Testimonial' : 'Add Testimonial'} size="medium">
        <div className="space-y-4"><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div><label>Customer Name</label><input type="text" value={testimonialForm.name} onChange={(e) => setTestimonialForm({...testimonialForm, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div><div><label>Location</label><input type="text" value={testimonialForm.location} onChange={(e) => setTestimonialForm({...testimonialForm, location: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div></div><div><label>Rating</label><div className="flex space-x-2">{[...Array(5)].map((_, i) => (<button key={i} type="button" onClick={() => setTestimonialForm({...testimonialForm, rating: i + 1})} className={`text-2xl ${i < testimonialForm.rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>))}</div></div><div><label>Comment</label><textarea rows="3" value={testimonialForm.comment} onChange={(e) => setTestimonialForm({...testimonialForm, comment: e.target.value})} className="w-full px-3 py-2 border rounded-lg"></textarea></div><div><label><input type="checkbox" checked={testimonialForm.isApproved} onChange={(e) => setTestimonialForm({...testimonialForm, isApproved: e.target.checked})} /> Approved (visible on website)</label></div><div className="flex justify-end space-x-3"><button onClick={() => setShowTestimonialModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button><button onClick={editingTestimonial ? handleUpdateTestimonial : handleAddTestimonial} className="px-4 py-2 bg-dark-yellow text-black rounded-lg">Save</button></div></div>
      </Modal>
    </div>
  );
};

export default AdminDashboard;