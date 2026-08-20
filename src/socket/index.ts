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
      console.log('[Socket Pub/Sub] Connected Socket.io to Redis Adapter.');
    });

    pubClient.on('error', (err) => {
      console.warn('[Socket Pub/Sub Warning]: Could not attach Redis Adapter. Operating on local memory adapter.', err.message);
    });
  } catch (err) {
    console.warn('[Socket Pub/Sub Warning]: Failed to initialize Redis Adapter.', err);
  }


  // JWT Authentication Middleware
  io.use((socket: Socket, next) => {
    try {
      // The token can be passed in auth or headers
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const secret = process.env.JWT_ACCESS_SECRET || 'fallback_secret';
      const decoded = jwt.verify(token, secret);
      
      // Attach the user payload to the socket instance so handlers can use it
      socket.data.user = decoded;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    console.log(`[Socket] User connected: ${socket.id} (User ID: ${socket.data.user?.id})`);

    // Register all AI event handlers for this socket
    registerAiHandlers(io, socket);

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${socket.id}`);
    });
  });

  return io;
};
