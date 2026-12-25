import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/health.routes.js';

const app = express();

// Allow only our React website to call this API
app.use(cors({ origin: process.env.CLIENT_URL }));

// Read JSON from request bodies (req.body)
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);

export default app;
