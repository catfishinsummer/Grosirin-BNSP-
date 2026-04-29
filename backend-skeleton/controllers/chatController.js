/**
 * Chat Controller - Grosirin E-Commerce
 * User <-> Admin messaging system
 */
const { Message, User } = require('../models');

class ChatController {
  // GET /api/chat/messages - User fetches their own chat history
  static async getUserMessages(req, res) {
    try {
      const messages = await Message.findAll({
        where: { userId: req.user.id },
        order: [['createdAt', 'ASC']]
      });
      // Mark all admin messages as read
      await Message.update(
        { isRead: true },
        { where: { userId: req.user.id, senderRole: 'admin', isRead: false } }
      );
      res.json({ success: true, messages });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // POST /api/chat/messages - User sends a message
  static async sendUserMessage(req, res) {
    try {
      const { content } = req.body;
      if (!content || !content.trim()) {
        return res.status(400).json({ success: false, message: 'Pesan tidak boleh kosong' });
      }
      const message = await Message.create({
        userId: req.user.id,
        senderRole: 'user',
        content: content.trim(),
        isRead: false
      });
      res.json({ success: true, message });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/admin/chat/users - Admin gets list of users who have chats
  static async getChatUsers(req, res) {
    try {
      const messages = await Message.findAll({
        attributes: ['userId'],
        group: ['userId'],
        include: [{ model: User, as: 'user', attributes: ['id', 'nama', 'email'] }]
      });

      // Count unread messages per user
      const users = await Promise.all(messages.map(async (m) => {
        const unreadCount = await Message.count({
          where: { userId: m.userId, senderRole: 'user', isRead: false }
        });
        const lastMsg = await Message.findOne({
          where: { userId: m.userId },
          order: [['createdAt', 'DESC']]
        });
        return {
          user: m.user,
          unreadCount,
          lastMessage: lastMsg ? lastMsg.content : '',
          lastMessageAt: lastMsg ? lastMsg.createdAt : null
        };
      }));

      // Sort by latest message
      users.sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));

      res.json({ success: true, users });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/admin/chat/messages/:userId - Admin fetches a specific user's chat
  static async getAdminUserMessages(req, res) {
    try {
      const { userId } = req.params;
      const messages = await Message.findAll({
        where: { userId },
        order: [['createdAt', 'ASC']]
      });
      // Mark all user messages as read
      await Message.update(
        { isRead: true },
        { where: { userId, senderRole: 'user', isRead: false } }
      );
      res.json({ success: true, messages });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // POST /api/admin/chat/messages/:userId - Admin replies to a user
  static async sendAdminMessage(req, res) {
    try {
      const { userId } = req.params;
      const { content } = req.body;
      if (!content || !content.trim()) {
        return res.status(400).json({ success: false, message: 'Pesan tidak boleh kosong' });
      }
      const message = await Message.create({
        userId: parseInt(userId),
        senderRole: 'admin',
        content: content.trim(),
        isRead: false
      });
      res.json({ success: true, message });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/chat/unread-count - User checks unread count from admin
  static async getUserUnreadCount(req, res) {
    try {
      const count = await Message.count({
        where: { userId: req.user.id, senderRole: 'admin', isRead: false }
      });
      res.json({ success: true, count });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = ChatController;
