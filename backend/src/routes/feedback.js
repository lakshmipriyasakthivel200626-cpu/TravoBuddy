import express from 'express';
import { dbRun } from '../db.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'travobuddy_secret_key_12345';

// Submit User Feedback (authenticated or anonymous)
router.post('/', async (req, res) => {
  try {
    const { name, email, rating, message } = req.body;

    if (!name || !email || !rating || !message) {
      return res.status(400).json({ message: 'Name, email, rating, and message are required.' });
    }

    const starRating = parseInt(rating);
    if (isNaN(starRating) || starRating < 1 || starRating > 5) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5 stars.' });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();

    // Check if token exists to bind feedback to registered user
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        userId = decoded.id;
      } catch (_) {}
    }

    await dbRun(
      'INSERT INTO feedback (user_id, name, email, rating, message) VALUES (?, ?, ?, ?, ?)',
      [userId, cleanName, cleanEmail, starRating, cleanMessage]
    );

    res.status(201).json({ message: 'Feedback successfully recorded.' });
  } catch (error) {
    console.error('Feedback submission error:', error);
    res.status(500).json({ message: 'Could not record feedback.' });
  }
});

export default router;
