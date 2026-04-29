/**
 * Report Routes - Grosirin E-Commerce
 */
const router = require('express').Router();
const ReportController = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

// Admin routes
router.get('/admin/reports/revenue', authenticate, authorize('admin'), ReportController.getRevenue);
router.get('/admin/reports/dashboard', authenticate, authorize('admin'), ReportController.getDashboard);

module.exports = router;
