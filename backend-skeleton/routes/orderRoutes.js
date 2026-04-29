/**
 * Order Routes - Grosirin E-Commerce
 * CRUD: Create (checkout), Read (list/detail), Update (status), Delete
 */
const router = require('express').Router();
const OrderController = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');

// User routes
router.post('/orders', authenticate, OrderController.checkout);           // Create
router.get('/orders', authenticate, OrderController.getMyOrders);         // Read (own)
router.get('/orders/:id', authenticate, OrderController.getById);         // Read (detail)
router.post('/orders/:id/pay', authenticate, OrderController.simulatePayment);
router.post('/orders/:id/pay-bni', authenticate, OrderController.payWithMidtransBNI);

// Webhook / Notification (Tidak perlu auth middleware karena di-hit oleh Midtrans)
router.post('/midtrans/webhook', OrderController.midtransWebhook);

// Admin CRUD routes
router.get('/admin/orders', authenticate, authorize('admin'), OrderController.getAllOrders);            // Read (all)
router.put('/admin/orders/:id/status', authenticate, authorize('admin'), OrderController.updateStatus); // Update
router.delete('/admin/orders/:id', authenticate, authorize('admin'), OrderController.deleteOrder);      // Delete

// Kurir routes
router.get('/kurir/orders', authenticate, authorize('kurir'), OrderController.getKurirOrders);
router.put('/kurir/orders/:id/acc', authenticate, authorize('kurir'), OrderController.accOrder);

module.exports = router;
