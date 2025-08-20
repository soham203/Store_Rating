const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { 
  validateUserRegistration, 
  validateStoreCreation,
  validateUserUpdate,
  validateStoreUpdate
} = require('../middleware/validation');

const router = express.Router();

// All admin routes require system_admin role
router.use(authenticateToken, requireRole('system_admin'));

// Dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    // Get total counts
    const userCount = await pool.query('SELECT COUNT(*) FROM users');
    const storeCount = await pool.query('SELECT COUNT(*) FROM stores');
    const ratingCount = await pool.query('SELECT COUNT(*) FROM ratings');

    // Get recent activities
    const recentUsers = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5'
    );

    const recentStores = await pool.query(
      'SELECT id, name, email, address, created_at FROM stores ORDER BY created_at DESC LIMIT 5'
    );

    res.json({
      statistics: {
        totalUsers: parseInt(userCount.rows[0].count),
        totalStores: parseInt(storeCount.rows[0].count),
        totalRatings: parseInt(ratingCount.rows[0].count)
      },
      recentUsers: recentUsers.rows,
      recentStores: recentStores.rows
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Add new user (admin or normal user)
router.post('/users', validateUserRegistration, async (req, res) => {
  try {
    const { name, email, password, address, role = 'normal_user' } = req.body;

    // Validate role
    if (!['system_admin', 'normal_user', 'store_owner'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role specified' });
    }

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const result = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, address, created_at',
      [name, email, hashedPassword, address, role]
    );

    const user = result.rows[0];
    delete user.password;

    res.status(201).json({
      message: 'User created successfully',
      user
    });

  } catch (error) {
    console.error('User creation error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Get all users with filtering and sorting
router.get('/users', async (req, res) => {
  try {
    const { 
      search, 
      role, 
      sortBy = 'name', 
      sortOrder = 'asc',
      page = 1,
      limit = 20
    } = req.query;

    let query = 'SELECT id, name, email, role, address, created_at FROM users WHERE 1=1';
    const params = [];
    let paramCount = 0;

    // Add search filters
    if (search) {
      paramCount++;
      query += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR address ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    if (role) {
      paramCount++;
      query += ` AND role = $${paramCount}`;
      params.push(role);
    }

    // Add sorting
    const allowedSortFields = ['name', 'email', 'role', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    query += ` ORDER BY ${sortField} ${order}`;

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
    let countQuery = 'SELECT COUNT(*) FROM users WHERE 1=1';
    const countParams = [];
    paramCount = 0;

    if (search) {
      paramCount++;
      countQuery += ` AND (name ILIKE $${paramCount} OR email ILIKE $${paramCount} OR address ILIKE $${paramCount})`;
      countParams.push(`%${search}%`);
    }

    if (role) {
      paramCount++;
      countQuery += ` AND role = $${paramCount}`;
      countParams.push(role);
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalUsers = parseInt(countResult.rows[0].count);

    res.json({
      users: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user details
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.address, u.created_at,
              CASE 
                WHEN u.role = 'store_owner' THEN 
                  (SELECT AVG(r.rating) FROM ratings r 
                   JOIN stores s ON r.store_id = s.id 
                   WHERE s.owner_id = u.id)
                ELSE NULL
              END as average_rating
       FROM users u WHERE u.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    user.average_rating = user.average_rating ? parseFloat(user.average_rating).toFixed(2) : null;

    res.json({ user });

  } catch (error) {
    console.error('User details error:', error);
    res.status(500).json({ error: 'Failed to fetch user details' });
  }
});

// Update user
router.put('/users/:id', validateUserUpdate, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, role } = req.body;

    // Check if user exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE id = $1',
      [id]
    );

    if (existingUser.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if email is being changed and if it's already taken
    if (email) {
      const emailCheck = await pool.query(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email, id]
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

    if (role) {
      if (!['system_admin', 'normal_user', 'store_owner'].includes(role)) {
        return res.status(400).json({ error: 'Invalid role specified' });
      }
      paramCount++;
      updates.push(`role = $${paramCount}`);
      params.push(role);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    paramCount++;
    params.push(id);
    updates.push(`id = $${paramCount}`);

    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING id, name, email, role, address, updated_at`;

    const result = await pool.query(query, params);

    res.json({
      message: 'User updated successfully',
      user: result.rows[0]
    });

  } catch (error) {
    console.error('User update error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE id = $1',
      [id]
    );

    if (existingUser.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Delete user (cascade will handle related records)
    await pool.query('DELETE FROM users WHERE id = $1', [id]);

    res.json({ message: 'User deleted successfully' });

  } catch (error) {
    console.error('User deletion error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Add new store
router.post('/stores', validateStoreCreation, async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    // Check if store email already exists
    const existingStore = await pool.query(
      'SELECT id FROM stores WHERE email = $1',
      [email]
    );

    if (existingStore.rows.length > 0) {
      return res.status(400).json({ error: 'Store with this email already exists' });
    }

    // Verify owner exists and is a store owner
    if (owner_id) {
      const ownerCheck = await pool.query(
        'SELECT id, role FROM users WHERE id = $1',
        [owner_id]
      );

      if (ownerCheck.rows.length === 0) {
        return res.status(400).json({ error: 'Owner user not found' });
      }

      if (ownerCheck.rows[0].role !== 'store_owner') {
        return res.status(400).json({ error: 'Owner must have store_owner role' });
      }
    }

    // Create store
    const result = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id, description) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, owner_id, description, created_at',
      [name, email, address, owner_id, req.body.description || null]
    );

    const store = result.rows[0];

    res.status(201).json({
      message: 'Store created successfully',
      store
    });

  } catch (error) {
    console.error('Store creation error:', error);
    res.status(500).json({ error: 'Failed to create store' });
  }
});

// Get all stores with filtering and sorting
router.get('/stores', async (req, res) => {
  try {
    const { 
      search, 
      sortBy = 'name', 
      sortOrder = 'asc',
      page = 1,
      limit = 20
    } = req.query;

    let query = `
      SELECT s.id, s.name, s.email, s.address, s.description, s.owner_id, s.created_at,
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
      query += ` AND (s.name ILIKE $${paramCount} OR s.email ILIKE $${paramCount} OR s.address ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }

    query += ' GROUP BY s.id, s.name, s.email, s.address, s.description, s.owner_id, s.created_at, u.name';

    // Add sorting
    const allowedSortFields = ['name', 'email', 'average_rating', 'created_at'];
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
      countQuery += ' AND (name ILIKE $1 OR email ILIKE $1 OR address ILIKE $1)';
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

// Update store
router.put('/stores/:id', validateStoreUpdate, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, owner_id, description } = req.body;

    // Check if store exists
    const existingStore = await pool.query(
      'SELECT id FROM stores WHERE id = $1',
      [id]
    );

    if (existingStore.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Check if email is already taken by another store
    if (email) {
      const emailCheck = await pool.query(
        'SELECT id FROM stores WHERE email = $1 AND id != $2',
        [email, id]
      );

      if (emailCheck.rows.length > 0) {
        return res.status(400).json({ error: 'Store with this email already exists' });
      }
    }

    // Verify owner exists and is a store owner
    if (owner_id) {
      const ownerCheck = await pool.query(
        'SELECT id, role FROM users WHERE id = $1',
        [owner_id]
      );

      if (ownerCheck.rows.length === 0) {
        return res.status(400).json({ error: 'Owner user not found' });
      }

      if (ownerCheck.rows[0].role !== 'store_owner') {
        return res.status(400).json({ error: 'Owner must have store_owner role' });
      }
    }

    // Update store
    const result = await pool.query(
      `UPDATE stores 
       SET name = COALESCE($1, name), 
           email = COALESCE($2, email), 
           address = COALESCE($3, address), 
           owner_id = COALESCE($4, owner_id),
           description = COALESCE($5, description),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 
       RETURNING id, name, email, address, owner_id, description, created_at, updated_at`,
      [name, email, address, owner_id, description, id]
    );

    const store = result.rows[0];

    res.json({
      message: 'Store updated successfully',
      store
    });

  } catch (error) {
    console.error('Store update error:', error);
    res.status(500).json({ error: 'Failed to update store' });
  }
});

// Delete store
router.delete('/stores/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if store exists
    const existingStore = await pool.query(
      'SELECT id FROM stores WHERE id = $1',
      [id]
    );

    if (existingStore.rows.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Delete store (cascade will handle related ratings)
    await pool.query('DELETE FROM stores WHERE id = $1', [id]);

    res.json({
      message: 'Store deleted successfully'
    });

  } catch (error) {
    console.error('Store deletion error:', error);
    res.status(500).json({ error: 'Failed to delete store' });
  }
});

module.exports = router; 