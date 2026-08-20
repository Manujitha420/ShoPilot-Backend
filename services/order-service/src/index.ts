import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import orderRoutes from './routes/order.routes';
import { AppError } from './utils/AppError';
import { initOrderWorker, closeOrderWorker } from './workers/order.worker';
import { redisClient } from './lib/redis';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5004;

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Initialize BullMQ Queue Worker Process
initOrderWorker();

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'ShoPilot Order & Worker Microservice', timestamp: new Date() });
});

// Mounted Routes
app.use('/orders', orderRoutes);

// Global Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }
  console.error('[Order Service Error]:', err);
  return res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const server = app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`📦 ShoPilot Order & Worker Microservice running on http://localhost:${PORT}`);
  console.log(`=======================================================`);
});

const shutdown = async () => {
  console.log('\n[Order Service Shutdown] Closing server, worker, and Redis...');
  server.close();
  await closeOrderWorker();
  await redisClient.quit();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
