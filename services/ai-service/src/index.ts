import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { initSocket } from './socket';

dotenv.config();

const app = express();
const httpServer = http.createServer(app);
const PORT = process.env.PORT || 5005;

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Initialize WebSocket AI Engine
initSocket(httpServer);

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'ShoPilot AI & Real-Time Socket Microservice', timestamp: new Date() });
});

httpServer.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🤖 ShoPilot AI & WebSocket Microservice running on http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
