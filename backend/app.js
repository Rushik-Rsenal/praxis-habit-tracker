import express from 'express';
import cors from 'cors';
import categoryRoutes from './src/routes/categoryRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import habitRoutes from './src/routes/habitRoutes.js';
import aiRoutes from './src/routes/aiRoutes.js';

const app = express();
app.use(cors());
app.use(express.json());

// Temporary stub until we wire up real Bearer token auth in the next step
app.use((req, res, next) => {
  next();
});

app.use('/api/categories', categoryRoutes);
app.use('/api/auth', authRoutes)
app.use('/api/habits', habitRoutes);
app.use('/api/ai', aiRoutes);
// Centralized error handler
app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({ error: err.message || 'Server error' });
});


export default app;