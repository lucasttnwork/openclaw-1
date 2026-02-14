/**
 * Mission Control - Express Backend Server
 * Separate API server for React + Vite frontend
 */

import express from 'express';

// Import middleware
import { corsMiddleware } from './middleware/cors.js';
import { authMiddleware } from './middleware/auth.js';
import { rateLimitMiddleware } from './middleware/rateLimit.js';
import { errorHandlerMiddleware } from './middleware/errorHandler.js';

// Import routes
import authRoutes from './routes/auth.js';
import tasksRoutes from './routes/tasks.js';
import squadsRoutes from './routes/squads.js';
import squadChatRoutes from './routes/squadChat.js';
import aiRoutes from './routes/ai.js';

// Configuration
const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Create Express app
const app = express();

// Body parsing middleware (use express built-in)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Custom CORS middleware (allows credentials and specific origins)
app.use(corsMiddleware);

// Health check endpoint (public, no auth)
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    uptime: process.uptime(),
  });
});

// Apply auth and rate limiting middleware to all /api routes
// Note: corsMiddleware already handles OPTIONS, so we don't need to skip here
app.use('/api', authMiddleware, rateLimitMiddleware);

// API routes
app.use('/api', authRoutes); // Contains /api/heartbeat
app.use('/api/tasks', tasksRoutes);
app.use('/api/squads', squadsRoutes);
app.use('/api/squad-chat', squadChatRoutes);
app.use('/api/ai', aiRoutes);

// 404 handler for unknown routes
app.use('*', (req, res) => {
  res.status(404).json({
    error: true,
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Error handler (must be last)
app.use(errorHandlerMiddleware);

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Mission Control API server running on port ${PORT}`);
  console.log(`📊 Environment: ${NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 API base: http://localhost:${PORT}/api`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received: shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received: shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// Export for testing
export { app, server };

// If this file is run directly (node server/index.js)
// No need for default export when using ES modules
