const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIO = require('socket.io');

// Increase memory limit
const v8 = require('v8');
v8.setFlagsFromString('--max-old-space-size=4096');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Update CORS configuration to accept multiple origins
const allowedOrigins = ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000', 'http://127.0.0.1:5173'];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('Origin rejected:', origin);
      callback(null, true);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Socket.io with CORS
const io = socketIO(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
    transports: ['websocket', 'polling']
  },
  allowEIO3: true,
  pingTimeout: 60000,
  pingInterval: 25000
});

// Database connection with optimized settings
const mongooseOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  maxPoolSize: 10,
  minPoolSize: 2,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 30000,
  family: 4,
  serverSelectionTimeoutMS: 5000,
  heartbeatFrequencyMS: 10000
};

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/absolute_computer', mongooseOptions)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Import models
const Message = require('./models/Message');
const Cart = require('./models/Cart');
const Category = require('./models/Category');
const Notification = require('./models/Notification');

// Socket.io for chat and notifications
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  socket.on('joinRoom', ({ userId, role }) => {
    const room = role === 'admin' ? 'admin-room' : `user-${userId}`;
    socket.join(room);
    console.log(`${role} joined room: ${room}`);
  });
  
  socket.on('sendMessage', async (data) => {
    try {
      console.log('Message received:', data);
      
      const message = new Message({
        sender: data.sender,
        receiver: data.userId,
        message: data.message,
        imageUrl: data.imageUrl || null,
        isImage: data.isImage || false,
        role: data.role,
        isRead: false,
        createdAt: new Date()
      });
      
      await message.save();
      
      const populatedMessage = await Message.findById(message._id)
        .populate('sender', 'username phoneNumber profileImage')
        .populate('receiver', 'username phoneNumber profileImage')
        .lean();
      
      if (data.role === 'user') {
        io.to('admin-room').emit('receiveMessage', populatedMessage);
        io.to(`user-${data.userId}`).emit('messageSent', populatedMessage);
      } else {
        io.to(`user-${data.userId}`).emit('receiveMessage', populatedMessage);
        socket.emit('messageSent', populatedMessage);
      }
    } catch (err) {
      console.error('Error saving message:', err);
      socket.emit('messageError', { error: 'Failed to save message' });
    }
  });
  
  socket.on('typing', ({ userId, isTyping }) => {
    socket.to(`user-${userId}`).emit('adminTyping', { isTyping });
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/users', require('./routes/users'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/newsletter', require('./routes/newsletter'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/ai', require('./routes/aiManagement'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/verification', require('./routes/verification'));
app.use('/api/password-reset', require('./routes/password-reset'));
app.use('/api/notifications', require('./routes/notifications'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  await mongoose.disconnect();
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// Export io for use in other modules
let ioInstance = io;
const getIO = () => ioInstance;

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`CORS enabled for origins: ${allowedOrigins.join(', ')}`);
  console.log(`Memory limit: 4GB`);
});

// Periodic garbage collection (run with --expose-gc)
if (global.gc) {
  setInterval(() => {
    global.gc();
    const memoryUsage = process.memoryUsage();
    console.log(`Memory usage: RSS=${Math.round(memoryUsage.rss / 1024 / 1024)}MB, Heap=${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB/${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`);
  }, 30000);
}

module.exports = { getIO };