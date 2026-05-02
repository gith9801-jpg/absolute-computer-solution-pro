const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIO = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Update CORS configuration to accept multiple origins
const allowedOrigins = ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000', 'http://127.0.0.1:5173'];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('Origin rejected:', origin);
      callback(null, true); // Allow all in development
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Socket.io with CORS
const io = socketIO(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
    transports: ['websocket', 'polling']
  },
  allowEIO3: true
});

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/absolute_computer', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Socket.io for chat
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  socket.on('joinRoom', ({ userId, role }) => {
    const room = role === 'admin' ? 'admin-room' : `user-${userId}`;
    socket.join(room);
    console.log(`${role} joined room: ${room}`);
  });
  
  socket.on('sendMessage', (data) => {
    console.log('Message received:', data);
    if (data.role === 'user') {
      io.to('admin-room').emit('receiveMessage', data);
    } else {
      io.to(`user-${data.userId}`).emit('receiveMessage', data);
    }
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const Message = require('./models/Message');

// Socket.io for chat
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
      
      // Save message to database
      const message = new Message({
        sender: data.sender,
        receiver: data.userId,
        message: data.message,
        role: data.role,
        isRead: false,
        createdAt: new Date()
      });
      
      await message.save();
      
      const populatedMessage = await Message.findById(message._id)
        .populate('sender', 'username phoneNumber')
        .populate('receiver', 'username phoneNumber');
      
      // Emit to admin room if coming from user
      if (data.role === 'user') {
        io.to('admin-room').emit('receiveMessage', populatedMessage);
        // Also emit to the specific user's room
        io.to(`user-${data.userId}`).emit('messageSent', populatedMessage);
      } else {
        // Admin message - send to specific user
        io.to(`user-${data.userId}`).emit('receiveMessage', populatedMessage);
        socket.emit('messageSent', populatedMessage);
      }
    } catch (err) {
      console.error('Error saving message:', err);
      socket.emit('messageError', { error: 'Failed to save message' });
    }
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
app.use('/api/users', require('./routes/users'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/ai', require('./routes/aiManagement'));
app.use('/api/categories', require('./routes/categories'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`CORS enabled for origins: ${allowedOrigins.join(', ')}`);
});