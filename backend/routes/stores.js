const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all stores with search, sorting, and pagination
router.get('/', async (req, res) => {
  try {
    const { 
      search, 
      sortBy = 'name', 
      sortOrder = 'asc',
      page = 1,
      limit = 20
    } = req.query;

    let query = `
      SELECT s.id, s.name, s.email, s.address, s.created_at,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings,
             u.name as owner_name
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN users u ON s.owner_id = u.id
      WHERE 1=1
    `;
    
    const params = [];
    let paramCount = 0;

    // Add search filters
    if (search) {
      paramCount++;
      query += ` AND (s.name ILIKE $${paramCount} OR s.address ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    query += ' GROUP BY s.id, s.name, s.email, s.address, s.created_at, u.name';

    // Add sorting
    const allowedSortFields = ['name', 'address', 'average_rating', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    
    if (sortField === 'average_rating') {
      query += ` ORDER BY AVG(r.rating) ${order} NULLS LAST`;
    } else {
      query += ` ORDER BY s.${sortField} ${order}`;
    }

    // Add pagination
    const offset = (page - 1) * limit;
    paramCount++;
    query += ` LIMIT $${paramCount}`;
    params.push(parseInt(limit));
    
    paramCount++;
    query += ` OFFSET $${paramCount}`;
    params.push(offset);

    const result = await pool.query(query, params);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) FROM stores WHERE 1=1';
    const countParams = [];

    if (search) {
      countParams.push(`%${search}%`);
      countQuery += ' AND (name ILIKE $1 OR address ILIKE $1)';
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalStores = parseInt(countResult.rows[0].count);

    // Format the results
    const stores = result.rows.map(store => ({
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
      total_ratings: parseInt(store.total_ratings)
    }));

    res.json({
      stores,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalStores / limit),
        totalStores,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Stores fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch stores' });
  }
});

// Get store details with user's rating if authenticated
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Get store details with average rating
    const storeResult = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.created_at,
              COALESCE(AVG(r.rating), 0) as average_rating,
              COUNT(r.id) as total_ratings,
              u.name as owner_name
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       LEFT JOIN users u ON s.owner_id = u.id
       WHERE s.id = $1
       GROUP BY s.id, s.name, s.email, s.address, s.created_at, u.name`,
      [id]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    const store = storeResult.rows[0];

    // Get user's rating for this store
    const userRatingResult = await pool.query(
      'SELECT rating FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, id]
    );

    const userRating = userRatingResult.rows.length > 0 ? userRatingResult.rows[0].rating : null;

    // Format the store data
    const storeData = {
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
      total_ratings: parseInt(store.total_ratings),
      user_rating: userRating
    };

    res.json({ store: storeData });

  } catch (error) {
    console.error('Store details error:', error);
    res.status(500).json({ error: 'Failed to fetch store details' });
  }
});

// Get store details without authentication (for public access)
router.get('/:id/public', async (req, res) => {
  try {
    const { id } = req.params;

    // Get store details with average rating
    const storeResult = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.created_at,
              COALESCE(AVG(r.rating), 0) as average_rating,
              COUNT(r.id) as total_ratings,
              u.name as owner_name
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       LEFT JOIN users u ON s.owner_id = u.id
       WHERE s.id = $1
       GROUP BY s.id, s.name, s.email, s.address, s.created_at, u.name`,
      [id]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    const store = storeResult.rows[0];

    // Format the store data
    const storeData = {
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(2),
      total_ratings: parseInt(store.total_ratings)
    };

    res.json({ store: storeData });

  } catch (error) {
    console.error('Store details error:', error);
    res.status(500).json({ error: 'Failed to fetch store details' });
  }
});

module.exports = router; 