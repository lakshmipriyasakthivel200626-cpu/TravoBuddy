import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDb } from './db.js';
import authRoutes from './routes/auth.js';
import tripsRoutes from './routes/trips.js';
import feedbackRoutes from './routes/feedback.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and parse JSON payloads
app.use(cors());
app.use(express.json());

// Route mappings
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripsRoutes);
app.use('/api/feedback', feedbackRoutes);

// Root route for backend status checks
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    app: 'TravoBuddy API Server',
    time: new Date().toISOString()
  });
});

// Start express server after DB schema checks pass
const startServer = async () => {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`==================================================`);
      console.log(` TravoBuddy express server listening on port ${PORT}`);
      console.log(`==================================================`);
    });
  } catch (error) {
    console.error('Express server initialization aborted:', error);
    process.exit(1);
  }
};

startServer();
