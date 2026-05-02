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
    const res = await axios.post('/auth/register', {
      username: userData.username,
      email: userData.email,
      phoneNumber: userData.phoneNumber,
      password: userData.password
    });
    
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
    
    // Dispatch event for cart to merge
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
  localStorage.removeItem('user');
  localStorage.removeItem('userId');
  // DO NOT clear cart data
  // DO NOT clear guestId
  
  setUser(null);
  setToken(null);
  delete axios.defaults.headers.common['x-auth-token'];
  
  // Dispatch event for cart to switch to guest mode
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
    
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Authentication required');
      return false;
    }
    
    // Prepare update data
    const updatePayload = {};
    if (userData.username !== undefined && userData.username) updatePayload.username = userData.username;
    if (userData.phoneNumber !== undefined && userData.phoneNumber) updatePayload.phoneNumber = userData.phoneNumber;
    if (userData.location !== undefined) updatePayload.location = userData.location;
    if (userData.password !== undefined && userData.password.trim() !== '') {
      updatePayload.password = userData.password;
    }
    
    console.log('Updating user with data:', { ...updatePayload, password: updatePayload.password ? '***' : undefined });
    
    const res = await axios.put(`/users/${userId}`, updatePayload, {
      headers: { 'x-auth-token': token }
    });
    
    const updatedUser = { ...user, ...res.data };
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
        toast.success('Profile image updated successfully!');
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