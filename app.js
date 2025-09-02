const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const dotenv = require('dotenv');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

// Store room data (in production, use a proper database)
const rooms = new Map();

// Socket.IO signaling for WebRTC
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Handle joining a room
  socket.on('join-room', (roomId) => {
    console.log(`User ${socket.id} joining room: ${roomId}`);
    
    // Leave any previous rooms
    Array.from(socket.rooms)
      .filter(room => room !== socket.id)
      .forEach(room => socket.leave(room));
    
    // Join the new room
    socket.join(roomId);
    
    // Initialize room if it doesn't exist
    if (!rooms.has(roomId)) {
      rooms.set(roomId, { users: [] });
    }
    
    const room = rooms.get(roomId);
    
    // Add user to room
    if (!room.users.includes(socket.id)) {
      room.users.push(socket.id);
    }
    
    // Notify other users in the room about the new user
    socket.to(roomId).emit('user-joined');
    
    console.log(`Room ${roomId} now has ${room.users.length} users`);
  });
  
  // Relay WebRTC offers
  socket.on('offer', (offer, roomId) => {
    console.log('Relaying offer to room:', roomId);
    socket.to(roomId).emit('offer', offer);
  });
  
  // Relay WebRTC answers
  socket.on('answer', (answer, roomId) => {
    console.log('Relaying answer to room:', roomId);
    socket.to(roomId).emit('answer', answer);
  });
  
  // Relay ICE candidates
  socket.on('ice-candidate', (candidate, roomId) => {
    console.log('Relaying ICE candidate to room:', roomId);
    socket.to(roomId).emit('ice-candidate', candidate);
  });
  
  // Relay text messages as fallback (when data channel not available)
  socket.on('signal-message', (data) => {
    console.log('Relaying signal message to room:', data.roomId);
    socket.to(data.roomId).emit('signal-message', data);
  });
  
  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    // Remove user from all rooms
    rooms.forEach((room, roomId) => {
      room.users = room.users.filter(userId => userId !== socket.id);
      
      // Clean up empty rooms
      if (room.users.length === 0) {
        rooms.delete(roomId);
      }
    });
  });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://mohitybhukumar:c1ZhwdkkckXs879M@cluster0.5lzz0xv.mongodb.net/', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('MongoDB connected');
}).catch((err) => {
  console.error('MongoDB connection error:', err);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});