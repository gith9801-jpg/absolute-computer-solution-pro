const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');

// Ensure upload directories exist
const createDirectories = () => {
  const dirs = ['uploads', 'uploads/products', 'uploads/profile', 'uploads/chat'];
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

createDirectories();

// Configure storage for product images
const productStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/products/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Configure storage for profile images
const profileStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/profile/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Configure storage for chat images
const chatStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/chat/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'chat-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for images
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (mimetype && extname) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
  }
};

const uploadProduct = multer({ 
  storage: productStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

const uploadProfile = multer({ 
  storage: profileStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

const uploadChat = multer({ 
  storage: chatStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

// Upload product image (admin only)
router.post('/product-image', auth, uploadProduct.single('image'), (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin only' });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/products/${req.file.filename}`;
    
    res.json({ 
      success: true,
      imageUrl: imageUrl,
      filename: req.file.filename,
      message: 'Image uploaded successfully' 
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Upload multiple product images (admin only)
router.post('/product-images', auth, uploadProduct.array('images', 4), (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin only' });
    }
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }
    
    const imageUrls = req.files.map(file => 
      `${req.protocol}://${req.get('host')}/uploads/products/${file.filename}`
    );
    
    res.json({ 
      success: true,
      imageUrls: imageUrls,
      message: `${imageUrls.length} images uploaded successfully` 
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Upload profile image
router.post('/profile-image', auth, uploadProfile.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/profile/${req.file.filename}`;
    
    res.json({ 
      success: true,
      imageUrl: imageUrl,
      filename: req.file.filename,
      message: 'Profile image uploaded successfully' 
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Upload chat image (authenticated users)
router.post('/chat-image', auth, uploadChat.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const { receiver, role, caption } = req.body;
    
    if (!receiver) {
      return res.status(400).json({ message: 'Receiver ID is required' });
    }
    
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/chat/${req.file.filename}`;
    
    // Create message in database
    const Message = require('../models/Message');
    
    const message = new Message({
      sender: req.user.id,
      receiver: receiver,
      message: caption || '',
      imageUrl: imageUrl,
      isImage: true,
      role: role || 'user',
      delivered: true,
      isRead: false,
      createdAt: new Date()
    });
    
    await message.save();
    
    // Populate sender info
    await message.populate('sender', 'username profileImage email');
    
    res.json({ 
      success: true,
      message: message,
      imageUrl: imageUrl,
      filename: req.file.filename,
      messageText: 'Image sent successfully' 
    });
  } catch (err) {
    console.error('Chat image upload error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Delete uploaded image (optional - for cleanup)
router.delete('/image/:type/:filename', auth, async (req, res) => {
  try {
    const { type, filename } = req.params;
    const validTypes = ['products', 'profile', 'chat'];
    
    if (!validTypes.includes(type)) {
      return res.status(400).json({ message: 'Invalid image type' });
    }
    
    // Check if user has permission (admin for products, owner for profile)
    if (type === 'products' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin only' });
    }
    
    const filePath = path.join(__dirname, '../uploads', type, filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ success: true, message: 'Image deleted successfully' });
    } else {
      res.status(404).json({ message: 'Image not found' });
    }
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;