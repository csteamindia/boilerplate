import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { initDB } from './config/db.js';
import apiRouter from './routes/index.js';
import { errorHandler } from './middleware/error.middleware.js';
import { initSocket } from './socket.js';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Initialize socket listeners
initSocket(io);

const PORT = process.env.PORT || 5000;

// Global Middlewares
app.use(helmet());
app.use(
  cors({
    origin: '*', // Boilerplate default, open to all origins
    credentials: true,
  })
);
app.use(morgan('dev'));
app.use(express.json());

// API Routes
app.use('/api', apiRouter);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Global Error Handler
app.use(errorHandler);

// Initialize DB and launch server
async function startServer() {
  try {
    await initDB();
    server.listen(PORT, () => {
      console.log(`[Server] Server running at: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Server] Critical error starting Express server:', error);
    process.exit(1);
  }
}

startServer();
export default app;
