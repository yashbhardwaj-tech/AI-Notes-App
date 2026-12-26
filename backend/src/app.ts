import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import notesRoutes from './routes/notes.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();

// Allow only our React website to call this API.
// A "/" at the end of CLIENT_URL would make the browser block every call, so we remove it.
app.use(cors({ origin: process.env.CLIENT_URL?.replace(/\/+$/, '') }));

// Read JSON from request bodies (req.body)
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

// Must be last: catches errors from all routes
app.use(errorHandler);

export default app;
