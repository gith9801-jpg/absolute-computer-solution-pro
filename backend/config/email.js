const nodemailer = require('nodemailer');

// Create transporter with proper configuration
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify transporter on startup
const verifyTransporter = async () => {
  try {
    await transporter.verify();
    console.log('✅ Email service ready to send messages');
  } catch (error) {
    console.error('❌ Email service error:', error.message);
  }
};

verifyTransporter();

// Send verification email
const sendVerificationEmail = async (email, code, username) => {
  try {
    const mailOptions = {
      from: `"Absolute Computer" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify Your Email - Absolute Computer',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Email Verification</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .container { background: linear-gradient(135deg, #1B4D3E 0%, #0f2e24 100%); border-radius: 16px; padding: 40px; color: white; }
            .header { text-align: center; margin-bottom: 30px; }
            .logo { background: #D4A017; width: 60px; height: 60px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 28px; font-weight: bold; color: #000; }
            .code { background: rgba(255,255,255,0.2); border-radius: 12px; padding: 20px; text-align: center; margin: 30px 0; }
            .verification-code { font-size: 36px; font-weight: bold; letter-spacing: 10px; color: #D4A017; background: white; display: inline-block; padding: 15px 30px; border-radius: 12px; font-family: monospace; }
            .button { display: inline-block; background: #D4A017; color: #000; text-decoration: none; padding: 12px 30px; border-radius: 8px; font-weight: bold; margin-top: 20px; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #999; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">AC</div>
              <h2>Absolute Computer</h2>
            </div>
            <h3>Hello ${username}!</h3>
            <p>Thank you for registering with Absolute Computer. Please verify your email address to complete your registration.</p>
            <div class="code">
              <p>Your verification code is:</p>
              <div class="verification-code">${code}</div>
            </div>
            <p>Enter this code in the verification form to activate your account.</p>
            <p>This code will expire in <strong>10 minutes</strong>.</p>
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?code=${code}&email=${email}" class="button">Verify Email Address</a>
            </div>
            <p>If you didn't create an account with us, please ignore this email.</p>
            <div class="footer">
              <p>&copy; 2024 Absolute Computer Solution. All rights reserved.</p>
              <p>107, 4781 49th Street, Red Deer, AB</p>
            </div>
          </div>
        </body>
        </html>
      `
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('Verification email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending verification email:', error);
    return false;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetToken, username) => {
  try {
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}&email=${email}`;
    
    const mailOptions = {
      from: `"Absolute Computer" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Reset Your Password - Absolute Computer',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Password Reset</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; }
            .container { background: linear-gradient(135deg, #1B4D3E 0%, #0f2e24 100%); border-radius: 16px; padding: 40px; color: white; }
            .button { display: inline-block; background: #D4A017; color: #000; text-decoration: none; padding: 12px 30px; border-radius: 8px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Reset Your Password</h2>
            <p>Hello ${username},</p>
            <p>We received a request to reset your password. Click the button below to create a new password:</p>
            <div style="text-align: center;">
              <a href="${resetLink}" class="button">Reset Password</a>
            </div>
            <p>This link will expire in 1 hour.</p>
            <p>If you didn't request this, please ignore this email.</p>
          </div>
        </body>
        </html>
      `
    };
    
    await transporter.sendMail(mailOptions);
    console.log('Password reset email sent to:', email);
    return true;
  } catch (error) {
    console.error('Error sending reset email:', error);
    return false;
  }
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail
};