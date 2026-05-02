import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEnvelope, FaKey, FaArrowLeft, FaSpinner } from 'react-icons/fa';
import { showSuccessAlert, showErrorAlert, showLoadingAlert, closeAlert } from '../utils/sweetAlert';
import axios from 'axios';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      showErrorAlert('Error', 'Please enter your email address');
      return;
    }
    
    setLoading(true);
    showLoadingAlert('Sending...', 'Please wait while we send reset link');
    
    try {
     const response = await axios.post('/password-reset/forgot-password', { 
        email,
        role: 'user'
      });
      
      closeAlert();
      
      if (response.data.success) {
        showSuccessAlert(
          'Reset Email Sent', 
          'A password reset link has been sent to your email. Please check your inbox.',
          4000
        );
        setTimeout(() => {
          navigate('/login');
        }, 4000);
      } else {
        showErrorAlert('Error', response.data.message || 'Failed to send reset link');
      }
    } catch (err) {
      closeAlert();
      showErrorAlert('Error', err.response?.data?.message || 'Failed to process request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-green to-green-900 py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-dark-yellow rounded-full flex items-center justify-center mx-auto mb-4">
            <FaKey className="text-3xl text-black" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Forgot Password?</h2>
          <p className="text-sm text-gray-500 mt-2">
            Enter your email address and we'll send you a link to reset your password.
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaEnvelope className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 pl-10 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow dark:bg-gray-700 dark:text-white"
                placeholder="your@email.com"
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-dark-yellow text-black py-3 rounded-xl font-semibold hover:bg-yellow-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <FaSpinner className="animate-spin" /> : null}
            {loading ? 'Sending...' : 'Send Reset Link'}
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

export default ForgotPassword;