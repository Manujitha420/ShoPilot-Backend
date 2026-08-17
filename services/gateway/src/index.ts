import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createProxyMiddleware } from 'http-proxy-middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend application
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));

// Microservices Target URLs (Environment configurable or fallback defaults)
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:5001';
const CART_SERVICE_URL = process.env.CART_SERVICE_URL || 'http://localhost:5003';
const WISHLIST_SERVICE_URL = process.env.WISHLIST_SERVICE_URL || 'http://localhost:5003';
const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:5004';
const AI_SOCKET_SERVICE_URL = process.env.AI_SOCKET_SERVICE_URL || 'http://localhost:5005';

// Gateway Root & Health Check
app.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'ShoPilot API Gateway',
    gatewayPort: PORT,
    routes: {
      auth: '/auth/*',
      cart: '/cart/*',
      wishlist: '/wishlist/*',
      orders: '/orders/*',
      aiSocket: '/socket.io/*',
    },
    timestamp: new Date(),
  });
});

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'ShoPilot API Gateway', timestamp: new Date() });
});

// Proxy Route 1: Auth Microservice (Port 5001)
app.use(
  '/auth',
  createProxyMiddleware({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
  })
);

// Proxy Route 2: Cart Microservice (Port 5003)
app.use(
  '/cart',
  createProxyMiddleware({
    target: CART_SERVICE_URL,
    changeOrigin: true,
  })
);

// Proxy Route 3: Wishlist Microservice (Port 5003)
app.use(
  '/wishlist',
  createProxyMiddleware({
    target: WISHLIST_SERVICE_URL,
    changeOrigin: true,
  })
);

// Proxy Route 4: Order Microservice (Port 5004)
app.use(
  '/orders',
  createProxyMiddleware({
    target: ORDER_SERVICE_URL,
    changeOrigin: true,
  })
);

// Proxy Route 5: Real-Time AI WebSockets Microservice (Port 5005, WS enabled)
app.use(
  '/socket.io',
  createProxyMiddleware({
    target: AI_SOCKET_SERVICE_URL,
    changeOrigin: true,
    ws: true,
  })
);

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🌐 ShoPilot API Gateway running on http://localhost:${PORT}`);
  console.log(`Routing requests to services:`);
  console.log(`  - Auth:     ${AUTH_SERVICE_URL}`);
  console.log(`  - Cart:     ${CART_SERVICE_URL}`);
  console.log(`  - Wishlist: ${WISHLIST_SERVICE_URL}`);
  console.log(`  - Orders:   ${ORDER_SERVICE_URL}`);
  console.log(`  - Sockets:  ${AI_SOCKET_SERVICE_URL}`);
  console.log(`=======================================================`);
});
