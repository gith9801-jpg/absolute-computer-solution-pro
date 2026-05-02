import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Set axios default base URL
  axios.defaults.baseURL = 'http://localhost:5000/api';

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['x-auth-token'] = token;
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadUser = async () => {
    try {
      const res = await axios.get('/auth/me');
      console.log('Loaded user:', res.data);
      setUser(res.data);
      if (res.data) {
        localStorage.setItem('user', JSON.stringify(res.data));
        if (res.data.id) {
          localStorage.setItem('userId', res.data.id);
        }
      }
    } catch (err) {
      console.error('Error loading user:', err);
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
      delete axios.defaults.headers.common['x-auth-token'];
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      const res = await axios.post('/auth/register', userData);
      localStorage.setItem('token', res.data.token);
      if (res.data.user) {
        localStorage.setItem('user', JSON.stringify(res.data.user));
        if (res.data.user.id) {
          localStorage.setItem('userId', res.data.user.id);
        }
      }
      setToken(res.data.token);
      setUser(res.data.user);
      axios.defaults.headers.common['x-auth-token'] = res.data.token;
      toast.success('Registration successful!');
      return { success: true, user: res.data.user };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
      return { success: false, user: null };
    }
  };

  const login = async (identifier, password) => {
    try {
      const res = await axios.post('/auth/login', { identifier, password });
      localStorage.setItem('token', res.data.token);
      if (res.data.user) {
        localStorage.setItem('user', JSON.stringify(res.data.user));
        if (res.data.user.id) {
          localStorage.setItem('userId', res.data.user.id);
        }
      }
      setToken(res.data.token);
      setUser(res.data.user);
      axios.defaults.headers.common['x-auth-token'] = res.data.token;
      
      // Dispatch a custom event that CartContext can listen to
      window.dispatchEvent(new Event('userLoggedIn'));
      
      toast.success('Login successful!');
      return { success: true, user: res.data.user };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      return { success: false, user: null };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['x-auth-token'];
    
    // Dispatch a custom event that CartContext can listen to
    window.dispatchEvent(new Event('userLoggedOut'));
    
    toast.success('Logged out successfully');
    window.location.href = '/';
  };

  const updateUser = async (userData) => {
    try {
      const userId = user?.id || localStorage.getItem('userId');
      if (!userId) {
        toast.error('User ID not found');
        return false;
      }
      
      const res = await axios.put(`/users/${userId}`, userData);
      const updatedUser = res.data;
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully!');
      return true;
    } catch (err) {
      console.error('Update error:', err);
      toast.error(err.response?.data?.message || 'Update failed');
      return false;
    }
  };

  const uploadProfileImage = async (file) => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      
      const token = localStorage.getItem('token');
      const res = await axios.post('/upload/profile-image', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'x-auth-token': token
        }
      });
      
      if (res.data.success) {
        const updatedUser = { ...user, profileImage: res.data.imageUrl };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return res.data.imageUrl;
      }
      return null;
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Failed to upload image');
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      loading, 
      register, 
      login, 
      logout,
      updateUser,
      uploadProfileImage
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};