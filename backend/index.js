require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Connect Database
const connectDB = require('./config/db');
connectDB();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.set('io', io);

const Message = require('./models/Message');

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tracking', require('./routes/tracking'));
app.use('/api/alerts', require('./routes/alert'));
app.use('/api/emergency', require('./routes/emergency'));
app.use('/api/ai-safety', require('./routes/ai-safety'));
app.use('/api/trust', require('./routes/trust'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/guide', require('./routes/guide'));
app.use('/api/bookings', require('./routes/booking'));
app.use('/api/reviews', require('./routes/review'));
app.use('/api/admin', require('./routes/admin'));

app.get('/', (req, res) => {
  res.send('<h1>Tourist Tracking Backend</h1>');
});

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join generic room
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
  });

  // Chat Events
  socket.on('join-chat', (conversationId) => {
    socket.join(conversationId);
    console.log(`User joined chat room: ${conversationId}`);
  });

  socket.on('send-message', async (data) => {
    const { conversationId, senderId, senderRole, senderName, message } = data;

    // Save to DB
    try {
      const newMessage = await Message.create({
        conversationId,
        senderId,
        senderRole,
        senderName,
        message,
        timestamp: new Date(),
      });

      // Emit to room
      io.to(conversationId).emit('receive-message', newMessage);
      console.log(`Message sent to ${conversationId}`);
    } catch (error) {
      console.error('Error saving message:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
