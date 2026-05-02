const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const auth = require('../middleware/auth');

// Get messages for current user
router.get('/messages', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    
    let messages;
    
    if (userRole === 'admin') {
      // Admin sees messages from all users (grouped by user)
      messages = await Message.find({
        $or: [
          { receiver: userId },
          { sender: userId }
        ]
      }).populate('sender', 'username phoneNumber')
        .populate('receiver', 'username phoneNumber')
        .sort({ createdAt: -1 });
    } else {
      // Regular user sees messages only with admin
      const adminUsers = await User.find({ role: 'admin' });
      const adminIds = adminUsers.map(u => u._id);
      
      messages = await Message.find({
        $or: [
          { sender: userId, receiver: { $in: adminIds } },
          { sender: { $in: adminIds }, receiver: userId }
        ]
      }).populate('sender', 'username phoneNumber')
        .populate('receiver', 'username phoneNumber')
        .sort({ createdAt: -1 });
    }
    
    res.json(messages);
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get messages between specific users (admin only)
router.get('/conversation/:userId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const { userId } = req.params;
    const messages = await Message.find({
      $or: [
        { sender: req.user.id, receiver: userId },
        { sender: userId, receiver: req.user.id }
      ]
    }).sort({ createdAt: 1 });
    
    // Mark messages as read
    await Message.updateMany(
      { sender: userId, receiver: req.user.id, isRead: false },
      { isRead: true, readAt: new Date() }
    );
    
    res.json(messages);
  } catch (err) {
    console.error('Error fetching conversation:', err);
    res.status(500).json({ message: err.message });
  }
});

// Send message
router.post('/send', auth, async (req, res) => {
  try {
    const { receiver, message, role } = req.body;
    
    if (!receiver || !message) {
      return res.status(400).json({ message: 'Receiver and message are required' });
    }
    
    const newMessage = new Message({
      sender: req.user.id,
      receiver: receiver,
      message: message,
      role: role || (req.user.role === 'admin' ? 'admin' : 'user'),
      isRead: false,
      createdAt: new Date()
    });
    
    await newMessage.save();
    
    const populatedMessage = await Message.findById(newMessage._id)
      .populate('sender', 'username phoneNumber')
      .populate('receiver', 'username phoneNumber');
    
    res.status(201).json(populatedMessage);
  } catch (err) {
    console.error('Error sending message:', err);
    res.status(500).json({ message: err.message });
  }
});

// Mark message as read
router.put('/read/:messageId', auth, async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.messageId,
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    res.json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get unread message count
router.get('/unread/count', auth, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user.id,
      isRead: false
    });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;