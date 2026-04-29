/**
 * Category Routes - Grosirin E-Commerce
 */
const router = require('express').Router();
const CategoryController = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');

// Public routes
router.get('/categories', CategoryController.getAll);
router.get('/categories/:id', CategoryController.getById);

// Admin routes
router.post('/categories', authenticate, authorize('admin'), CategoryController.create);
router.put('/categories/:id', authenticate, authorize('admin'), CategoryController.update);
router.delete('/categories/:id', authenticate, authorize('admin'), CategoryController.delete);

module.exports = router;
