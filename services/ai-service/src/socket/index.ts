import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import { registerAiHandlers } from './handlers/aiHandler';
import { redisOptions } from '../lib/redis';

export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Attach Redis Pub/Sub adapter for multi-instance WebSocket scaling
  try {
    const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
    const pubClient = new Redis(redisUrl, redisOptions);
    const subClient = pubClient.duplicate();

    pubClient.on('connect', () => {
      io.adapter(createAdapter(pubClient, subClient));
      console.log('[Socket Pub/Sub AI Service] Connected Socket.io to Redis Adapter.');
    });

    pubClient.on('error', (err) => {
      console.warn('[Socket Pub/Sub Warning AI Service]: Operating on local memory adapter.', err.message);
    });
  } catch (err) {
    console.warn('[Socket Pub/Sub Warning AI Service]: Failed to initialize Redis Adapter.', err);
  }

  // JWT Authentication Middleware
  io.use((socket: Socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const secret = process.env.JWT_ACCESS_SECRET || 'shopilot_super_secret_access_token_key_2026';
      const decoded = jwt.verify(token, secret);
      
      socket.data.user = decoded;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    console.log(`[Socket AI Service] User connected: ${socket.id} (User ID: ${socket.data.user?.id})`);

    registerAiHandlers(io, socket);

    socket.on('disconnect', () => {
      console.log(`[Socket AI Service] User disconnected: ${socket.id}`);
    });
  });

  return io;
};
