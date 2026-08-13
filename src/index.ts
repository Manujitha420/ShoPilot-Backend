import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import cartRoutes from './routes/cart.routes';
import wishlistRoutes from './routes/wishlist.routes';
import orderRoutes from './routes/order.routes';
import { AppError } from './utils/AppError';
import http from 'http';
import { initSocket } from './socket';
import { initOrderWorker, closeOrderWorker } from './workers/order.worker';
import { redisClient } from './lib/redis';

dotenv.config();

const app = express();
const httpServer = http.createServer(app);
initSocket(httpServer);

// Initialize BullMQ Queue Worker Process
initOrderWorker();

const PORT = process.env.PORT || 5000;

// Express Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Welcome Root Route
app.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    message: 'Welcome to ShoPilot Express Backend API',
    health: '/health',
    timestamp: new Date(),
  });
});

// Health Check Endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'ShoPilot Express Backend API', timestamp: new Date() });
});

// API Routes
app.use('/auth', authRoutes);
app.use('/cart', cartRoutes);
app.use('/wishlist', wishlistRoutes);
app.use('/orders', orderRoutes);

// Global Error Handler
// Catches any error passed via next(err) or thrown in async routes.
// AppError = expected business errors (404, 400, 401) → clean message to client.
// Anything else = unexpected crash → log it, send generic 500.
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }
  console.error('[Unhandled Error]:', err);
  return res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const server = httpServer.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 ShoPilot Backend Service running on http://localhost:${PORT}`);
  console.log(`=======================================================`);
});

// Graceful Shutdown
const shutdown = async () => {
  console.log('\n[System Shutdown] Closing HTTP server, background workers, and Redis connections...');
  server.close();
  await closeOrderWorker();
  await redisClient.quit();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

