const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Register
// Register
// Register
router.post('/register', async (req, res) => {
  try {
    const { username, email, phoneNumber, password } = req.body;
    
    console.log('Registration attempt for:', { username, email, phoneNumber });
    
    // Validate required fields
    if (!username || !email || !phoneNumber || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'All fields are required' 
      });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false,
        message: 'Please enter a valid email address' 
      });
    }
    
    // Validate phone number
    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return res.status(400).json({ 
        success: false,
        message: 'Please enter a valid phone number' 
      });
    }
    
    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: 'Password must be at least 6 characters' 
      });
    }
    
    // Check if user exists
    let existingUser = await User.findOne({ 
      $or: [{ email }, { phoneNumber }] 
    });
    
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: 'User already exists with this email or phone number' 
      });
    }
    
    // Create new user
    const user = new User({
      username,
      email,
      phoneNumber,
      password,
      isVerified: false,
      isActive: true,
      role: 'user'
    });
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    
    await user.save();
    
    console.log('User registered successfully:', user.email);
    
    // Generate verification code (optional - can skip for now)
    // For now, just return success without email verification
    res.json({
      success: true,
      message: 'Registration successful! Please login.',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error. Please try again later.' 
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    
    // Find user by phone number or username
    const user = await User.findOne({
      $or: [
        { phoneNumber: identifier },
        { username: identifier }
      ]
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    // Check if account is active
    if (!user.isActive) {
      return res.status(401).json({ message: 'Account is deactivated. Contact support.' });
    }
    
    // Create token
    const payload = { id: user.id, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        phoneNumber: user.phoneNumber,
        role: user.role,
        profileImage: user.profileImage,
        location: user.location
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Forgot password - Customer only
router.post('/forgot-password', async (req, res) => {
  try {
    const { email, role } = req.body;
    
    console.log('Forgot password request for email:', email, 'role:', role);
    
    // Only allow customers to reset password (not admins)
    if (role === 'admin') {
      return res.status(403).json({ 
        success: false,
        message: 'Admin accounts cannot reset password through this portal. Contact support.' 
      });
    }
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'No account found with this email' 
      });
    }
    
    // Check if user is a customer (not admin)
    if (user.role === 'admin') {
      return res.status(403).json({ 
        success: false,
        message: 'Admin accounts cannot be reset here' 
      });
    }
    
    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();
    
    console.log(`Reset token for ${email}: ${resetToken}`);
    
    // In production, send email here
    // For now, return the token for demo purposes
    res.json({ 
      success: true, 
      token: resetToken,
      message: 'Password reset code has been sent to your email' 
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

// Reset password - Customer only
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword, role } = req.body;
    
    console.log('Reset password request with token:', token, 'role:', role);
    
    // Only allow customers
    if (role === 'admin') {
      return res.status(403).json({ 
        success: false,
        message: 'Admin accounts cannot be reset here' 
      });
    }
    
    // Find user with valid token
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid or expired reset token' 
      });
    }
    
    // Validate password length
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: 'Password must be at least 6 characters' 
      });
    }
    
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    
    console.log(`Password reset successful for user: ${user.email}`);
    
    res.json({ 
      success: true, 
      message: 'Password reset successful. You can now login with your new password.' 
    });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Server error' 
    });
  }
});

module.exports = router;