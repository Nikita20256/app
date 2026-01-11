const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
require('dotenv').config();
const pool = require('../config/db');

// Login endpoint
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    // Try to connect with the provided credentials
    // We'll create a separate connection pool for this user
    const userPool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'Метеорологическая_станция',
      user: username,
      password: password,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
    });

    // Test the connection
    await userPool.query('SELECT current_user');

    // Get user info
    const userInfo = await userPool.query('SELECT current_user, current_database()');
    
    // Close the test connection
    await userPool.end();

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        username: userInfo.rows[0].current_user,
        database: userInfo.rows[0].current_database
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({ 
      error: 'Invalid credentials',
      message: error.message 
    });
  }
});

// Get available users (for demo purposes)
router.get('/users', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT usename as username 
      FROM pg_user 
      WHERE usename IN (
        'Смирнов Алексей Викторович',
        'Козлова Анна Дмитриевна',
        'Николаев Денис Сергеевич'
      )
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router;
