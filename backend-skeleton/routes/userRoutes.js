/**
 * User Routes - Grosirin E-Commerce
 */
const router = require('express').Router();
const UserController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.post('/register', UserController.register);
router.post('/login', UserController.login);
router.post('/google-login', UserController.googleLogin);

// Protected routes (user)
router.get('/profile', authenticate, UserController.getProfile);
router.put('/profile', authenticate, upload.single('foto'), UserController.updateProfile);

// Admin CRUD routes
router.get('/admin/users', authenticate, authorize('admin'), UserController.getAllUsers);
router.get('/admin/users/:id', authenticate, authorize('admin'), UserController.getUserById);
router.post('/admin/users', authenticate, authorize('admin'), upload.single('foto'), UserController.createUser);
router.put('/admin/users/:id', authenticate, authorize('admin'), upload.single('foto'), UserController.updateUser);
router.delete('/admin/users/:id', authenticate, authorize('admin'), UserController.deleteUser);

module.exports = router;