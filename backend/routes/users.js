const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateUserUpdate } = require('../middleware/validation');

const router = express.Router();

// All user routes require authentication
router.use(authenticateToken);

// Get current user profile
router.get('/profile', async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      'SELECT id, name, email, role, address, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: result.rows[0] });

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', validateUserUpdate, async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email, address } = req.body;

    // Check if email is being changed and if it's already taken
    if (email) {
      const emailCheck = await pool.query(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email, userId]
      );

      if (emailCheck.rows.length > 0) {
        return res.status(400).json({ error: 'Email already taken by another user' });
      }
    }

    // Build update query dynamically
    const updates = [];
    const params = [];
    let paramCount = 0;

    if (name) {
      paramCount++;
      updates.push(`name = $${paramCount}`);
      params.push(name);
    }

    if (email) {
      paramCount++;
      updates.push(`email = $${paramCount}`);
      params.push(email);
    }

    if (address) {
      paramCount++;
      updates.push(`address = $${paramCount}`);
      params.push(address);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    paramCount++;
    params.push(userId);
    updates.push(`id = $${paramCount}`);

    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING id, name, email, role, address, updated_at`;

    const result = await pool.query(query, params);

    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get store owner dashboard (for store owners)
router.get('/store-owner-dashboard', requireRole('store_owner'), async (req, res) => {
  try {
    const userId = req.user.id;

    // Get stores owned by the user
    const storesResult = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.created_at,
              COALESCE(AVG(r.rating), 0) as average_rating,
              COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = $1
       GROUP BY s.id, s.name, s.email, s.address, s.created_at
       ORDER BY s.created_at DESC`,
      [userId]
    );

    // Get recent ratings for all stores owned by the user
    const recentRatingsResult = await pool.query(
      `SELECT r.id, r.rating, r.created_at, r.updated_at,
              s.id as store_id, s.name as store_name,
              u.id as user_id, u.name as user_name, u.email as user_email
       FROM ratings r
       JOIN stores s ON r.store_id = s.id
       JOIN users u ON r.user_id = u.id
       WHERE s.owner_id = $1
       ORDER BY r.created_at DESC
       LIMIT 10`,
      [userId]
    );

    // Calculate overall statistics
    const overallStats = await pool.query(
      `SELECT COUNT(DISTINCT s.id) as total_stores,
              COALESCE(AVG(r.rating), 0) as overall_average_rating,
              COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = $1`,
      [userId]
    );

    const stores = storesResult.rows.map(store => ({
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
      total_ratings: parseInt(store.total_ratings)
    }));

    const overallStatsData = overallStats.rows[0];

    res.json({
      stores,
      recent_ratings: recentRatingsResult.rows,
      overall_stats: {
        total_stores: parseInt(overallStatsData.total_stores),
        overall_average_rating: parseFloat(overallStatsData.overall_average_rating).toFixed(2),
        total_ratings: parseInt(overallStatsData.total_ratings)
      }
    });

  } catch (error) {
    console.error('Store owner dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Get user's stores (for store owners)
router.get('/my-stores', requireRole('store_owner'), async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.created_at,
              COALESCE(AVG(r.rating), 0) as average_rating,
              COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = $1
       GROUP BY s.id, s.name, s.email, s.address, s.created_at
       ORDER BY s.created_at DESC`,
      [userId]
    );

    const stores = result.rows.map(store => ({
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
      total_ratings: parseInt(store.total_ratings)
    }));

    res.json({ stores });

  } catch (error) {
    console.error('My stores fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch stores' });
  }
});

module.exports = router; 