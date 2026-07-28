import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { initDB } from './config/db.js';
import apiRouter from './routes/index.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();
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
    app.listen(PORT, () => {
      console.log(`[Server] Express server running at: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Server] Critical error starting Express server:', error);
    process.exit(1);
  }
}

startServer();
export default app;
