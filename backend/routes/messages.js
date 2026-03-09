import express from 'express';
import db from '../lib/database.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all messages with user info
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;
    
    const result = await db.query(
      `SELECT m.id, m.sender_id AS "senderId", m.text, m.created_at AS "timestamp",
              u.username, u.avatar
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       ORDER BY m.created_at
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send a message
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || text.trim() === '') {
      return res.status(400).json({ error: 'Message text required' });
    }
    
    const result = await db.query(
      `INSERT INTO messages (sender_id, text) VALUES ($1, $2)
       RETURNING id, sender_id AS "senderId", text, created_at AS "timestamp"`,
      [req.userId, text.trim()]
    );
    
    const message = result.rows[0];
    
    // Get user info
    const userResult = await db.query(
      'SELECT username, avatar FROM users WHERE id = $1',
      [req.userId]
    );
    
    res.status(201).json({
      ...message,
      username: userResult.rows[0].username,
      avatar: userResult.rows[0].avatar,
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
