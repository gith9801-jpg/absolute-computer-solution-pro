const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Verification = require('../models/Verification');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../config/email');

// Send verification code
router.post('/send-verification', async (req, res) => {
  try {
    const { email } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (user.isVerified) {
      return res.status(400).json({ message: 'Email already verified' });
    }
    
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    await Verification.findOneAndDelete({ email, type: 'email_verification' });
    await Verification.create({
      email,
      code,
      type: 'email_verification',
      expiresAt: Date.now() + 10 * 60 * 1000
    });
    
    const emailSent = await sendVerificationEmail(email, code, user.username);
    
    if (emailSent) {
      res.json({ success: true, message: 'Verification code sent' });
    } else {
      res.status(500).json({ message: 'Failed to send email' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify email
router.post('/verify-email', async (req, res) => {
  try {
    const { email, code } = req.body;
    
    const verification = await Verification.findOne({
      email,
      code,
      type: 'email_verification',
      expiresAt: { $gt: Date.now() }
    });
    
    if (!verification) {
      return res.status(400).json({ message: 'Invalid or expired verification code' });
    }
    
    await User.findOneAndUpdate(
      { email },
      { isVerified: true, verificationCode: null }
    );
    
    await Verification.findByIdAndDelete(verification._id);
    
    res.json({ success: true, message: 'Email verified successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Resend verification code
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (user.isVerified) {
      return res.status(400).json({ message: 'Email already verified' });
    }
    
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    await Verification.findOneAndDelete({ email, type: 'email_verification' });
    await Verification.create({
      email,
      code,
      type: 'email_verification',
      expiresAt: Date.now() + 10 * 60 * 1000
    });
    
    const emailSent = await sendVerificationEmail(email, code, user.username);
    
    if (emailSent) {
      res.json({ success: true, message: 'New verification code sent' });
    } else {
      res.status(500).json({ message: 'Failed to send email' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;