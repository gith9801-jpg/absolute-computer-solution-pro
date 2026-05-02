import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaLock, FaCheckCircle, FaArrowLeft, FaSpinner } from 'react-icons/fa';
import { showSuccessAlert, showErrorAlert, showLoadingAlert, closeAlert } from '../utils/sweetAlert';
import axios from 'axios';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [validToken, setValidToken] = useState(true);

  useEffect(() => {
    const urlToken = searchParams.get('token');
    const urlEmail = searchParams.get('email');
    
    if (urlToken && urlEmail) {
      setToken(urlToken);
      setEmail(urlEmail);
    } else {
      setValidToken(false);
      showErrorAlert('Invalid Link', 'The password reset link is invalid or has expired.');
      setTimeout(() => navigate('/forgot-password'), 3000);
    }
  }, [searchParams, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newPassword || !confirmPassword) {
      showErrorAlert('Error', 'Please fill in all fields');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      showErrorAlert('Error', 'Passwords do not match');
      return;
    }
    
    if (newPassword.length < 6) {
      showErrorAlert('Error', 'Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    showLoadingAlert('Resetting Password...', 'Please wait');
    
    try {
      // Remove '/api' from the path - use just '/password-reset/reset-password'
      // because baseURL already includes /api
      const response = await axios.post('/password-reset/reset-password', {
        token,
        newPassword,
        role: 'user'
      });
      
      closeAlert();
      
      if (response.data.success) {
        showSuccessAlert('Password Reset', 'Your password has been reset successfully. Please login with your new password.');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        showErrorAlert('Error', response.data.message || 'Failed to reset password');
      }
    } catch (err) {
      closeAlert();
      console.error('Reset error:', err);
      showErrorAlert('Error', err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (!validToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-green to-green-900 py-12 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaLock className="text-3xl text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Invalid Reset Link</h2>
          <p className="text-gray-500 mb-6">The password reset link is invalid or has expired.</p>
          <Link to="/forgot-password" className="bg-dark-yellow text-black px-6 py-2 rounded-lg font-semibold hover:bg-yellow-600 transition">
            Request New Link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-green to-green-900 py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-dark-yellow rounded-full flex items-center justify-center mx-auto mb-4">
            <FaCheckCircle className="text-3xl text-black" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Create New Password</h2>
          <p className="text-sm text-gray-500 mt-2">
            Enter your new password below.
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaLock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full px-4 py-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow dark:bg-gray-700 dark:text-white"
                placeholder="Enter new password"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaLock className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-4 py-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow dark:bg-gray-700 dark:text-white"
                placeholder="Confirm new password"
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-dark-yellow text-black py-3 rounded-xl font-semibold hover:bg-yellow-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <FaSpinner className="animate-spin" /> : null}
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
          
          <div className="text-center">
            <Link to="/login" className="text-sm text-dark-yellow hover:text-yellow-600 transition flex items-center justify-center gap-1">
              <FaArrowLeft className="text-xs" />
              Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;