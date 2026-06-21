const express = require('express');
const { pool } = require('../config/database');
const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', isAuthenticated, async (req, res) => {
  try {
    const userId = req.session.user.id;
    const [[{ totalItems }]] = await pool.query('SELECT COUNT(*) as totalItems FROM items WHERE user_id = ?', [userId]);
    const [[{ totalCategories }]] = await pool.query('SELECT COUNT(*) as totalCategories FROM categories WHERE user_id = ?', [userId]);
    const [[{ totalValue }]] = await pool.query('SELECT COALESCE(SUM(price * quantity), 0) as totalValue FROM items WHERE user_id = ?', [userId]);
    const [[{ lowStock }]] = await pool.query('SELECT COUNT(*) as lowStock FROM items WHERE user_id = ? AND quantity < 10', [userId]);
    const [recentItems] = await pool.query(
      'SELECT i.*, c.name as category_name FROM items i LEFT JOIN categories c ON i.category_id = c.id WHERE i.user_id = ? ORDER BY i.updated_at DESC LIMIT 5',
      [userId]
    );
    res.render('dashboard', { totalItems, totalCategories, totalValue, lowStock, recentItems });
  } catch (err) {
    console.error('Dashboard error:', err);
    req.flash('error', 'Failed to load dashboard');
    res.redirect('/');
  }
});

// --- ITEMS ---
router.get('/items', isAuthenticated, async (req, res) => {
  try {
    const userId = req.session.user.id;
    const search = req.query.search || '';
    const categoryFilter = req.query.category || '';
    let query = 'SELECT i.*, c.name as category_name FROM items i LEFT JOIN categories c ON i.category_id = c.id WHERE i.user_id = ?';
    const params = [userId];
    if (search) {
      query += ' AND (i.name LIKE ? OR i.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (categoryFilter) {
      query += ' AND i.category_id = ?';
      params.push(categoryFilter);
    }
    query += ' ORDER BY i.updated_at DESC';
    const [items] = await pool.query(query, params);
    const [categories] = await pool.query('SELECT * FROM categories WHERE user_id = ? ORDER BY name', [userId]);
    res.render('items', { items, categories, search, categoryFilter });
  } catch (err) {
    console.error('Items error:', err);
    req.flash('error', 'Failed to load items');
    res.redirect('/dashboard');
  }
});

router.get('/items/add', isAuthenticated, async (req, res) => {
  const [categories] = await pool.query('SELECT * FROM categories WHERE user_id = ? ORDER BY name', [req.session.user.id]);
  res.render('add-item', { categories });
});

router.post('/items/add', isAuthenticated, async (req, res) => {
  const { name, description, quantity, price, category_id } = req.body;
  try {
    await pool.query(
      'INSERT INTO items (name, description, quantity, price, category_id, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description || null, parseInt(quantity) || 0, parseFloat(price) || 0, category_id || null, req.session.user.id]
    );
    req.flash('success', 'Item added successfully');
    res.redirect('/items');
  } catch (err) {
    console.error('Add item error:', err);
    req.flash('error', 'Failed to add item');
    res.redirect('/items/add');
  }
});

router.get('/items/edit/:id', isAuthenticated, async (req, res) => {
  try {
    const [items] = await pool.query('SELECT * FROM items WHERE id = ? AND user_id = ?', [req.params.id, req.session.user.id]);
    if (items.length === 0) {
      req.flash('error', 'Item not found');
      return res.redirect('/items');
    }
    const [categories] = await pool.query('SELECT * FROM categories WHERE user_id = ? ORDER BY name', [req.session.user.id]);
    res.render('edit-item', { item: items[0], categories });
  } catch (err) {
    console.error('Edit item error:', err);
    req.flash('error', 'Failed to load item');
    res.redirect('/items');
  }
});

router.post('/items/edit/:id', isAuthenticated, async (req, res) => {
  const { name, description, quantity, price, category_id } = req.body;
  try {
    await pool.query(
      'UPDATE items SET name = ?, description = ?, quantity = ?, price = ?, category_id = ? WHERE id = ? AND user_id = ?',
      [name, description || null, parseInt(quantity) || 0, parseFloat(price) || 0, category_id || null, req.params.id, req.session.user.id]
    );
    req.flash('success', 'Item updated successfully');
    res.redirect('/items');
  } catch (err) {
    console.error('Update item error:', err);
    req.flash('error', 'Failed to update item');
    res.redirect(`/items/edit/${req.params.id}`);
  }
});

router.post('/items/delete/:id', isAuthenticated, async (req, res) => {
  try {
    await pool.query('DELETE FROM items WHERE id = ? AND user_id = ?', [req.params.id, req.session.user.id]);
    req.flash('success', 'Item deleted successfully');
  } catch (err) {
    console.error('Delete item error:', err);
    req.flash('error', 'Failed to delete item');
  }
  res.redirect('/items');
});

// --- CATEGORIES ---
router.get('/categories', isAuthenticated, async (req, res) => {
  try {
    const [categories] = await pool.query(
      `SELECT c.*, COUNT(i.id) as item_count FROM categories c
       LEFT JOIN items i ON c.id = i.category_id
       WHERE c.user_id = ? GROUP BY c.id ORDER BY c.name`,
      [req.session.user.id]
    );
    res.render('categories', { categories });
  } catch (err) {
    console.error('Categories error:', err);
    req.flash('error', 'Failed to load categories');
    res.redirect('/dashboard');
  }
});

router.post('/categories/add', isAuthenticated, async (req, res) => {
  try {
    await pool.query('INSERT INTO categories (name, user_id) VALUES (?, ?)', [req.body.name, req.session.user.id]);
    req.flash('success', 'Category added');
  } catch (err) {
    console.error('Add category error:', err);
    req.flash('error', 'Failed to add category');
  }
  res.redirect('/categories');
});

router.post('/categories/delete/:id', isAuthenticated, async (req, res) => {
  try {
    await pool.query('DELETE FROM categories WHERE id = ? AND user_id = ?', [req.params.id, req.session.user.id]);
    req.flash('success', 'Category deleted');
  } catch (err) {
    console.error('Delete category error:', err);
    req.flash('error', 'Failed to delete category');
  }
  res.redirect('/categories');
});

module.exports = router;
