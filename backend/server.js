import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server } from 'socket.io';

// 1. Import New Supabase Routes
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';
import categoryRoutes from './routes/categories.js';
import adminRoutes from './routes/admin.js';

// 2. Initialize express & socket.io
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5174",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

// 3. Security & Global Middleware
app.use(helmet({ crossOriginResourcePolicy: false })); // Basic security headers
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5174", credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static('uploads'));

// 4. Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/admin', adminRoutes);

// 5. Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    success: true, 
    message: 'Insurance Blog API is healthy and connected to Supabase.',
    timestamp: new Date().toISOString()
  });
});

// 6. Base Routes
app.get('/', (req, res) => {
  res.send('Insurance Blog API v1.0 — Powered by Supabase');
});

// 7. Socket.io Logic
app.set('io', io);
io.on('connection', (socket) => {
  console.log('Socket client connected:', socket.id);
  socket.on('join_author_room', (authorId) => {
    socket.join(`author_${authorId}`);
  });
  socket.on('disconnect', () => {
    console.log('Socket client disconnected');
  });
});

// 8. Start Server
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log('-------------------------------------------');
  console.log(`🚀 Supabase-Driven Server Running on Port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health: http://localhost:${PORT}/api/health`);
  console.log('-------------------------------------------');
});
