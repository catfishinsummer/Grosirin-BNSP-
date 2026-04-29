/**
 * Chat Routes - Grosirin E-Commerce
 * User <-> Admin messaging
 */
const router = require('express').Router();
const ChatController = require('../controllers/chatController');
const { authenticate, authorize } = require('../middleware/auth');

// User routes
router.get('/chat/messages', authenticate, ChatController.getUserMessages);
router.post('/chat/messages', authenticate, ChatController.sendUserMessage);
router.get('/chat/unread-count', authenticate, ChatController.getUserUnreadCount);

// Admin routes
router.get('/admin/chat/users', authenticate, authorize('admin'), ChatController.getChatUsers);
router.get('/admin/chat/messages/:userId', authenticate, authorize('admin'), ChatController.getAdminUserMessages);
router.post('/admin/chat/messages/:userId', authenticate, authorize('admin'), ChatController.sendAdminMessage);

module.exports = router;
