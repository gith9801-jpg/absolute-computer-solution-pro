import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { FaEnvelope, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import { showSuccessAlert, showErrorAlert } from '../utils/sweetAlert';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    const urlCode = searchParams.get('code');
    const urlEmail = searchParams.get('email');
    if (urlCode && urlEmail) {
      setCode(urlCode);
      setEmail(urlEmail);
      handleVerify(urlCode, urlEmail);
    }
  }, []);

  const handleVerify = async (verificationCode = code, userEmail = email) => {
    if (!verificationCode || !userEmail) {
      showErrorAlert('Error', 'Please enter the verification code');
      return;
    }
    
    setVerifying(true);
    try {
      const response = await axios.post('/api/verification/verify-email', {
        email: userEmail,
        code: verificationCode
      });
      
      if (response.data.success) {
        showSuccessAlert('Success!', 'Your email has been verified. You can now login.');
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      showErrorAlert('Verification Failed', err.response?.data?.message || 'Invalid or expired code');
    } finally {
      setVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (!email) {
      showErrorAlert('Error', 'Please enter your email address');
      return;
    }
    
    if (countdown > 0) return;
    
    setResending(true);
    try {
      const response = await axios.post('/api/verification/resend-verification', { email });
      
      if (response.data.success) {
        showSuccessAlert('Code Sent', 'A new verification code has been sent to your email');
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (err) {
      showErrorAlert('Error', err.response?.data?.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-green to-green-900 py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-dark-yellow rounded-full flex items-center justify-center mx-auto mb-4">
            <FaEnvelope className="text-3xl text-black" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Verify Your Email</h2>
          <p className="text-sm text-gray-500 mt-2">
            Enter the verification code sent to your email address
          </p>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-dark-yellow dark:bg-gray-700"
              placeholder="your@email.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Verification Code
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-dark-yellow dark:bg-gray-700 text-center text-2xl tracking-widest"
              placeholder="000000"
              maxLength={6}
            />
          </div>
          
          <button
            onClick={() => handleVerify()}
            disabled={verifying}
            className="w-full bg-dark-yellow text-black py-3 rounded-lg font-semibold hover:bg-yellow-600 transition disabled:opacity-50"
          >
            {verifying ? <FaSpinner className="animate-spin mx-auto" /> : 'Verify Email'}
          </button>
          
          <div className="text-center">
            <button
              onClick={handleResendCode}
              disabled={resending || countdown > 0}
              className="text-sm text-dark-yellow hover:text-yellow-600 transition disabled:opacity-50"
            >
              {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Verification Code'}
            </button>
          </div>
          
          <div className="text-center mt-4">
            <button
              onClick={() => navigate('/login')}
              className="text-sm text-gray-500 hover:text-gray-700 transition"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;