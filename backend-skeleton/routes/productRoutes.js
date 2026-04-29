/**
 * Product Routes - Grosirin E-Commerce
 */
const router = require('express').Router();
const ProductController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Konfigurasi Multer untuk upload gambar produk
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const extname = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowed.test(file.mimetype);
    if (extname && mimetype) return cb(null, true);
    cb(new Error('Hanya file gambar yang diperbolehkan'));
  }
});

// Public routes
router.get('/products', ProductController.getAll);
router.get('/products/:id', ProductController.getById);

// Admin routes
router.get('/admin/products', authenticate, authorize('admin'), ProductController.getAllAdmin);
router.post('/products', authenticate, authorize('admin'), upload.single('gambar'), ProductController.create);
router.put('/products/:id', authenticate, authorize('admin'), upload.single('gambar'), ProductController.update);
router.delete('/products/:id', authenticate, authorize('admin'), ProductController.delete);

module.exports = router;
