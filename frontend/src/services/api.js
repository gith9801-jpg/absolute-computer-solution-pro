// API service for making HTTP requests to backend
import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance with base URL
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['x-auth-token'] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Handle different status codes
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          delete API.defaults.headers.common['x-auth-token'];
          if (window.location.pathname !== '/login') {
            toast.error('Session expired. Please login again.');
            window.location.href = '/login';
          }
          break;
        case 403:
          toast.error('You do not have permission to perform this action');
          break;
        case 404:
          toast.error('Resource not found');
          break;
        case 500:
          toast.error('Server error. Please try again later.');
          break;
        default:
          toast.error(error.response.data?.message || 'An error occurred');
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred');
    }
    return Promise.reject(error);
  }
);

// ==================== AUTHENTICATION APIs ====================

export const authAPI = {
  // Register new user
  register: (userData) => API.post('/auth/register', userData),
  
  // Login user
  login: (identifier, password) => API.post('/auth/login', { identifier, password }),
  
  // Get current user
  getMe: () => API.get('/auth/me'),
  
  // Update user profile
  updateProfile: (userData) => API.put('/users/profile', userData),
  
  // Change password
  changePassword: (oldPassword, newPassword) => 
    API.put('/auth/change-password', { oldPassword, newPassword }),
};

// ==================== PRODUCT APIs ====================

export const productAPI = {
  // Get all products
  getAllProducts: (params) => API.get('/products', { params }),
  
  // Get single product
  getProductById: (id) => API.get(`/products/${id}`),
  
  // Create product (admin only)
  createProduct: (productData) => API.post('/products', productData),
  
  // Update product (admin only)
  updateProduct: (id, productData) => API.put(`/products/${id}`, productData),
  
  // Delete product (admin only)
  deleteProduct: (id) => API.delete(`/products/${id}`),
  
  // Get products by category
  getProductsByCategory: (category) => API.get(`/products/category/${category}`),
  
  // Search products
  searchProducts: (query) => API.get(`/products/search?q=${query}`),
};

// ==================== ORDER APIs ====================

export const orderAPI = {
  // Create new order
  createOrder: (orderData) => API.post('/orders', orderData),
  
  // Get user's orders
  getUserOrders: () => API.get('/orders/my-orders'),
  
  // Get single order
  getOrderById: (id) => API.get(`/orders/${id}`),
  
  // Get all orders (admin only)
  getAllOrders: () => API.get('/orders'),
  
  // Update order status (admin only)
  updateOrderStatus: (id, status, message) => 
    API.put(`/orders/${id}/status`, { status, message }),
  
  // Cancel order
  cancelOrder: (id) => API.put(`/orders/${id}/cancel`),
};

// ==================== USER APIs (Admin) ====================

export const userAPI = {
  // Get all users (admin only)
  getAllUsers: () => API.get('/users'),
  
  // Get user by ID (admin only)
  getUserById: (id) => API.get(`/users/${id}`),
  
  // Update user (admin only)
  updateUser: (id, userData) => API.put(`/users/${id}`, userData),
  
  // Delete user (admin only)
  deleteUser: (id) => API.delete(`/users/${id}`),
  
  // Update user role (admin only)
  updateUserRole: (id, role) => API.put(`/users/${id}/role`, { role }),
};

// ==================== ANALYTICS APIs (Admin) ====================

export const analyticsAPI = {
  // Get dashboard statistics
  getDashboardStats: () => API.get('/analytics/stats'),
  
  // Get AI predictions
  getAIPredictions: () => API.get('/analytics/ai-predictions'),
  
  // Get sales report
  getSalesReport: (startDate, endDate) => 
    API.get('/analytics/sales-report', { params: { startDate, endDate } }),
  
  // Get user analytics
  getUserAnalytics: () => API.get('/analytics/users'),
  
  // Get product analytics
  getProductAnalytics: () => API.get('/analytics/products'),
};

// ==================== CHAT APIs ====================

export const chatAPI = {
  // Get all messages
  getMessages: (userId) => API.get(`/chat/messages${userId ? `?userId=${userId}` : ''}`),
  
  // Send message
  sendMessage: (messageData) => API.post('/chat/messages', messageData),
  
  // Mark message as read
  markAsRead: (messageId) => API.put(`/chat/messages/${messageId}/read`),
  
  // Get unread count
  getUnreadCount: () => API.get('/chat/unread-count'),
};

// ==================== UPLOAD APIs ====================

export const uploadAPI = {
  // Upload single image
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return API.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  // Upload multiple images
  uploadMultipleImages: (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    return API.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  // Upload profile image
  uploadProfileImage: (file) => {
    const formData = new FormData();
    formData.append('profileImage', file);
    return API.post('/upload/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Export all APIs as default
export default API;