const express = require('express');
const router = express.Router();

// Middleware to create user-specific connection
const createUserPool = (username, password) => {
  const { Pool } = require('pg');
  return new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'Метеорологическая_станция',
    user: username,
    password: password,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
  });
};

// Middleware to extract credentials from request
const getUserCredentials = (req) => {
  // In a real app, you'd use JWT tokens or sessions
  // For now, we'll pass credentials in headers (not secure for production!)
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    throw new Error('No authorization header');
  }
  
  const [username, password] = Buffer.from(authHeader.split(' ')[1], 'base64')
    .toString()
    .split(':');
  
  return { username, password };
};

// Get forecasts (Прогноз)
router.get('/forecasts', async (req, res) => {
  let userPool;
  try {
    const { username, password } = getUserCredentials(req);
    userPool = createUserPool(username, password);
    
    // Используем SELECT * чтобы получить все столбцы независимо от их имен
    // Клиент использует функцию getField, которая ищет поле разными способами
    const result = await userPool.query(`
      SELECT *
      FROM "Прогноз"
    `);
    
    await userPool.end();
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching forecasts:', error);
    if (userPool) {
      try {
        await userPool.end();
      } catch (e) {
        // Игнорируем ошибку закрытия пула
      }
    }
    res.status(500).json({ 
      error: 'Failed to fetch forecasts',
      message: error.message 
    });
  }
});

// Get weather stations names (Метеостанция - only Название_станции)
router.get('/stations', async (req, res) => {
  try {
    const { username, password } = getUserCredentials(req);
    const userPool = createUserPool(username, password);
    
    const result = await userPool.query(`
      SELECT "Название_станции"
      FROM "Метеостанция"
      ORDER BY "Название_станции"
    `);
    
    await userPool.end();
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching stations:', error);
    res.status(500).json({ 
      error: 'Failed to fetch stations',
      message: error.message 
    });
  }
});

module.exports = router;
