import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import notesRoutes from './routes/notes.routes.js';
import tagsRoutes from './routes/tags.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();

// On Render, requests come through 1 proxy. This makes req.ip the user's real IP
// (from the X-Forwarded-For header), which the rate limiter needs.
app.set('trust proxy', 1);

// Allow only our React website to call this API.
// A "/" at the end of CLIENT_URL would make the browser block every call, so we remove it.
app.use(cors({ origin: process.env.CLIENT_URL?.replace(/\/+$/, '') }));

// Read JSON from request bodies (req.body)
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/tags', tagsRoutes);

// Must be last: catches errors from all routes
app.use(errorHandler);

export default app;
