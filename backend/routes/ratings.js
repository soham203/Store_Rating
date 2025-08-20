const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateRating } = require('../middleware/validation');

const router = express.Router();

// All rating routes require authentication
router.use(authenticateToken);

// Submit or update rating for a store
router.post('/:storeId', validateRating, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Check if store exists
    const storeCheck = await pool.query(
      'SELECT id FROM stores WHERE id = $1',
      [storeId]
    );

    if (storeCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Check if user already rated this store
    const existingRating = await pool.query(
      'SELECT id, rating FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (existingRating.rows.length > 0) {
      // Update existing rating
      await pool.query(
        'UPDATE ratings SET rating = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [rating, existingRating.rows[0].id]
      );

      res.json({
        message: 'Rating updated successfully',
        rating: {
          id: existingRating.rows[0].id,
          rating,
          store_id: storeId,
          user_id: userId
        }
      });
    } else {
      // Create new rating
      const result = await pool.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3) RETURNING id, rating, store_id, user_id, created_at',
        [userId, storeId, rating]
      );

      res.status(201).json({
        message: 'Rating submitted successfully',
        rating: result.rows[0]
      });
    }

  } catch (error) {
    console.error('Rating submission error:', error);
    res.status(500).json({ error: 'Failed to submit rating' });
  }
});

// Get user's ratings
router.get('/my-ratings', async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT r.id, r.rating, r.created_at, r.updated_at,
              s.id as store_id, s.name as store_name, s.address as store_address,
              COALESCE(AVG(all_r.rating), 0) as store_average_rating,
              COUNT(all_r.id) as store_total_ratings
       FROM ratings r
       JOIN stores s ON r.store_id = s.id
       LEFT JOIN ratings all_r ON s.id = all_r.store_id
       WHERE r.user_id = $1
       GROUP BY r.id, r.rating, r.created_at, r.updated_at, s.id, s.name, s.address
       ORDER BY r.updated_at DESC`,
      [userId]
    );

    const ratings = result.rows.map(rating => ({
      ...rating,
      store_average_rating: parseFloat(rating.store_average_rating).toFixed(2),
      store_total_ratings: parseInt(rating.store_total_ratings)
    }));

    res.json({ ratings });

  } catch (error) {
    console.error('My ratings fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
});

// Get ratings for a specific store (for store owners)
router.get('/store/:storeId', requireRole(['store_owner', 'system_admin']), async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    // Check if store exists
    const storeCheck = await pool.query(
      'SELECT id, owner_id FROM stores WHERE id = $1',
      [storeId]
    );

    if (storeCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // If user is store owner, verify they own this store
    if (req.user.role === 'store_owner' && storeCheck.rows[0].owner_id !== userId) {
      return res.status(403).json({ error: 'Access denied to this store' });
    }

    // Get all ratings for the store
    const result = await pool.query(
      `SELECT r.id, r.rating, r.created_at, r.updated_at,
              u.id as user_id, u.name as user_name, u.email as user_email
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [storeId]
    );

    // Get store average rating
    const avgResult = await pool.query(
      'SELECT AVG(rating) as average_rating, COUNT(*) as total_ratings FROM ratings WHERE store_id = $1',
      [storeId]
    );

    const averageRating = avgResult.rows[0].average_rating || 0;
    const totalRatings = parseInt(avgResult.rows[0].total_ratings);

    res.json({
      ratings: result.rows,
      store_stats: {
        average_rating: parseFloat(averageRating).toFixed(2),
        total_ratings
      }
    });

  } catch (error) {
    console.error('Store ratings fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch store ratings' });
  }
});

// Delete rating
router.delete('/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    // Check if rating exists and belongs to user
    const ratingCheck = await pool.query(
      'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (ratingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Rating not found' });
    }

    // Delete rating
    await pool.query(
      'DELETE FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    res.json({ message: 'Rating deleted successfully' });

  } catch (error) {
    console.error('Rating deletion error:', error);
    res.status(500).json({ error: 'Failed to delete rating' });
  }
});

module.exports = router; 