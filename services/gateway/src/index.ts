// ==============================================================================
// ShoPilot API Gateway Entry Point
// ------------------------------------------------------------------------------
// Purpose: Serves as the single public-facing entry point (Reverse Proxy) for all
// ShoPilot microservices. Routes incoming requests to appropriate downstream services.
// ==============================================================================
import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createProxyMiddleware } from 'http-proxy-middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Resource Sharing (CORS) for client frontend interactions
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));

// ------------------------------------------------------------------------------
// Downstream Microservice Target URLs
// Configured via environment variables (Docker service names or localhost fallbacks)
// ------------------------------------------------------------------------------
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:5001';
const CART_SERVICE_URL = process.env.CART_SERVICE_URL || 'http://localhost:5003';
const WISHLIST_SERVICE_URL = process.env.WISHLIST_SERVICE_URL || 'http://localhost:5003';
const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:5004';
const AI_SOCKET_SERVICE_URL = process.env.AI_SOCKET_SERVICE_URL || 'http://localhost:5005';

// ------------------------------------------------------------------------------
// Gateway Root Route & Health Check Endpoints
// Used by load balancers / orchestrators to verify Gateway availability
// ------------------------------------------------------------------------------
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

// ------------------------------------------------------------------------------
// Microservice Proxy Routes
// Uses `http-proxy-middleware` to transparently route incoming HTTP/WS traffic.
// ------------------------------------------------------------------------------

// Proxy Route 1: Auth Microservice (User Registration, Login, Token Management)
app.use(
  '/auth',
  createProxyMiddleware({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
  })
);

// Proxy Route 2: Cart Microservice (Shopping Cart CRUD operations)
app.use(
  '/cart',
  createProxyMiddleware({
    target: CART_SERVICE_URL,
    changeOrigin: true,
  })
);

// Proxy Route 3: Wishlist Microservice (User saved items & wishlists)
app.use(
  '/wishlist',
  createProxyMiddleware({
    target: WISHLIST_SERVICE_URL,
    changeOrigin: true,
  })
);

// Proxy Route 4: Order Microservice (Order placement, processing, status)
app.use(
  '/orders',
  createProxyMiddleware({
    target: ORDER_SERVICE_URL,
    changeOrigin: true,
  })
);

// Proxy Route 5: AI & Real-Time WebSockets Microservice (Socket.io streaming)
app.use(
  '/socket.io',
  createProxyMiddleware({
    target: AI_SOCKET_SERVICE_URL,
    changeOrigin: true,
    ws: true, // Enables full duplex WebSocket proxying
  })
);

// ------------------------------------------------------------------------------
// Start HTTP Listener
// ------------------------------------------------------------------------------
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

