import express from 'express';
import http from 'http';
import cors from 'cors';
import 'express-async-errors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import messagesRoutes from './routes/messages.js';
import { createWebSocketServer, getActiveUsersCount, closeAllConnections } from './lib/websocket.js';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/messages', messagesRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    activeUsers: getActiveUsersCount(),
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Create WebSocket server
createWebSocketServer(server);

// Start server
const PORT = process.env.PORT || 3001;

server.listen(PORT,"0.0.0.0", () => {
  console.log(`
╔════════════════════════════════════════╗
║   Chat App Backend Server Running      ║
╠════════════════════════════════════════╣
║ HTTP Server:  http://localhost:${PORT} ║
║ WebSocket:    ws://localhost:${PORT}   ║
║ Environment:  ${process.env.NODE_ENV || 'development'}           ║
╚════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  
  // Close all WebSocket connections
  await closeAllConnections();
  
  // Close HTTP server
  server.close(() => {
    console.log('✓ Server closed');
    process.exit(0);
  });
  
  // Force exit after 5 seconds if server doesn't close
  setTimeout(() => {
    console.log('✗ Force closing server');
    process.exit(1);
  }, 5000);
});
