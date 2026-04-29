/**
 * Order Controller - Grosirin E-Commerce
 * Checkout, manajemen pesanan, dan simulasi payment gateway (OOP)
 */
const { Order, OrderItem, Product, User, sequelize } = require('../models');
const { coreApi, snapApi } = require('../config/midtrans');

class OrderController {
  // POST /api/orders - Checkout (User)
  static async checkout(req, res) {
    const t = await sequelize.transaction();
    try {
      const { items, nama_penerima, telepon_penerima, alamat_pengiriman, provinsi, kota, metode_pembayaran, catatan } = req.body;

      if (!items || !items.length) return res.status(400).json({ success: false, message: 'Keranjang kosong' });
      if (!nama_penerima || !telepon_penerima || !alamat_pengiriman || !provinsi || !kota) {
        return res.status(400).json({ success: false, message: 'Data pengiriman wajib diisi lengkap' });
      }

      let total_harga = 0;
      const orderItems = [];

      for (const item of items) {
        const product = await Product.findByPk(item.productId, { transaction: t });
        if (!product) {
          await t.rollback();
          return res.status(400).json({ success: false, message: `Produk ID ${item.productId} tidak ditemukan` });
        }
        if (product.stok < item.jumlah) {
          await t.rollback();
          return res.status(400).json({ success: false, message: `Stok ${product.nama_produk} tidak mencukupi (sisa: ${product.stok})` });
        }
        if (item.jumlah < product.min_order) {
          await t.rollback();
          return res.status(400).json({ success: false, message: `Min order ${product.nama_produk} adalah ${product.min_order} ${product.satuan}` });
        }

        const subtotal = parseFloat(product.harga) * item.jumlah;
        total_harga += subtotal;
        orderItems.push({
          productId: product.id, nama_produk: product.nama_produk,
          harga: product.harga, jumlah: item.jumlah, subtotal
        });

        // Kurangi stok
        const newStok = parseInt(product.stok, 10) - parseInt(item.jumlah, 10);
        await product.update({ stok: newStok }, { transaction: t });
      }

      // Buat order
      const order = await Order.create({
        userId: req.user.id, nama_penerima, telepon_penerima, alamat_pengiriman,
        provinsi, kota, total_harga, status_pembayaran: 'pending', status_pesanan: 'menunggu',
        metode_pembayaran: metode_pembayaran || 'transfer_bank', catatan: catatan || null
      }, { transaction: t });

      // Buat order items
      for (const item of orderItems) {
        await OrderItem.create({ ...item, orderId: order.id }, { transaction: t });
      }

      await t.commit();

      // Simulasi notifikasi email
      const user = await User.findByPk(req.user.id);
      console.log(`[EMAIL] Pesanan #${order.id} berhasil dibuat oleh ${user.nama} - Total: Rp ${total_harga.toLocaleString('id-ID')}`);

      const result = await Order.findByPk(order.id, {
        include: [
          { model: OrderItem, as: 'items' },
          { model: User, as: 'user', attributes: ['id', 'nama', 'email'] }
        ]
      });

      res.status(201).json({
        success: true, message: 'Pesanan berhasil dibuat',
        order: result,
        emailNotification: {
          to: user.email,
          subject: `Pesanan #${order.id} - Grosirin`,
          body: `Pesanan Anda senilai Rp ${total_harga.toLocaleString('id-ID')} berhasil dibuat. Silakan lakukan pembayaran.`
        }
      });
    } catch (error) {
      await t.rollback();
      console.error('Checkout Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/orders - Pesanan milik user
  static async getMyOrders(req, res) {
    try {
      const orders = await Order.findAll({
        where: { userId: req.user.id },
        include: [{ model: OrderItem, as: 'items' }],
        order: [['createdAt', 'DESC']]
      });
      res.json({ success: true, orders });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/orders/:id - Detail pesanan
  static async getById(req, res) {
    try {
      const where = { id: req.params.id };
      if (req.user.role !== 'admin') where.userId = req.user.id;

      const order = await Order.findOne({
        where,
        include: [
          { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product', attributes: ['id', 'gambar'] }] },
          { model: User, as: 'user', attributes: ['id', 'nama', 'email', 'telepon'] }
        ]
      });
      if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
      res.json({ success: true, order });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/admin/orders - Semua pesanan (Admin)
  static async getAllOrders(req, res) {
    try {
      const { status_pembayaran, status_pesanan, page = 1, limit = 20 } = req.query;
      const where = {};
      if (status_pembayaran) where.status_pembayaran = status_pembayaran;
      if (status_pesanan) where.status_pesanan = status_pesanan;
      const offset = (parseInt(page) - 1) * parseInt(limit);

      const { count, rows: orders } = await Order.findAndCountAll({
        where,
        include: [
          { model: OrderItem, as: 'items' },
          { model: User, as: 'user', attributes: ['id', 'nama', 'email'] }
        ],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit), offset
      });

      res.json({
        success: true, orders,
        pagination: { total: count, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(count / parseInt(limit)) }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // PUT /api/admin/orders/:id/status - Update status (Admin)
  static async updateStatus(req, res) {
    try {
      const { status_pesanan, status_pembayaran } = req.body;
      const order = await Order.findByPk(req.params.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'nama', 'email'] }]
      });
      if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

      const updateData = {};
      if (status_pesanan) updateData.status_pesanan = status_pesanan;
      if (status_pembayaran) updateData.status_pembayaran = status_pembayaran;

      // Auto-sync payment status
      if (status_pesanan && !status_pembayaran) {
        if (['diproses', 'dikirim', 'selesai'].includes(status_pesanan)) {
          updateData.status_pembayaran = 'success';
        } else if (status_pesanan === 'dibatalkan') {
          updateData.status_pembayaran = 'failed';
        }
      }

      // Jika dibatalkan, kembalikan stok
      if (status_pesanan === 'dibatalkan' && order.status_pesanan !== 'dibatalkan') {
        const items = await OrderItem.findAll({ where: { orderId: order.id } });
        for (const item of items) {
          const product = await Product.findByPk(item.productId);
          if (product) await product.update({ stok: product.stok + item.jumlah });
        }
      }

      await order.update(updateData);

      // Simulasi email notifikasi
      console.log(`[EMAIL] Status pesanan #${order.id} diperbarui - ${order.user.nama}`);

      res.json({
        success: true, message: 'Status pesanan diperbarui', order,
        emailNotification: {
          to: order.user.email,
          subject: `Update Pesanan #${order.id}`,
          body: `Status pesanan Anda telah diperbarui.`
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // POST /api/orders/:id/pay - Simulasi payment gateway
  static async simulatePayment(req, res) {
    try {
      const order = await Order.findOne({
        where: { id: req.params.id, userId: req.user.id }
      });
      if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
      if (order.status_pembayaran !== 'pending') {
        return res.status(400).json({ success: false, message: 'Pesanan sudah diproses pembayarannya' });
      }

      // Simulasi: 80% sukses, 20% gagal
      const { simulate_result } = req.body;
      let paymentStatus;
      if (simulate_result) {
        paymentStatus = simulate_result; // 'success' atau 'failed'
      } else {
        paymentStatus = Math.random() < 0.8 ? 'success' : 'failed';
      }

      await order.update({
        status_pembayaran: paymentStatus,
        status_pesanan: paymentStatus === 'success' ? 'diproses' : 'dibatalkan'
      });

      // Jika gagal, kembalikan stok
      if (paymentStatus === 'failed') {
        const items = await OrderItem.findAll({ where: { orderId: order.id } });
        for (const item of items) {
          const product = await Product.findByPk(item.productId);
          if (product) await product.update({ stok: product.stok + item.jumlah });
        }
      }

      const user = await User.findByPk(req.user.id);
      console.log(`[PAYMENT GATEWAY] Order #${order.id} - Status: ${paymentStatus}`);

      res.json({
        success: true,
        message: paymentStatus === 'success' ? 'Pembayaran berhasil!' : 'Pembayaran gagal!',
        payment: { orderId: order.id, status: paymentStatus, metode: order.metode_pembayaran, total: order.total_harga },
        emailNotification: {
          to: user.email,
          subject: `Pembayaran ${paymentStatus === 'success' ? 'Berhasil' : 'Gagal'} - Pesanan #${order.id}`,
          body: paymentStatus === 'success'
            ? `Pembayaran Rp ${parseFloat(order.total_harga).toLocaleString('id-ID')} berhasil. Pesanan Anda sedang diproses.`
            : `Pembayaran gagal. Silakan coba lagi atau hubungi admin.`
        }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // DELETE /api/admin/orders/:id - Hapus pesanan (Admin)
  static async deleteOrder(req, res) {
    try {
      const order = await Order.findByPk(req.params.id, {
        include: [{ model: OrderItem, as: 'items' }]
      });
      if (!order) {
        return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
      }

      // Kembalikan stok jika pesanan belum dibatalkan/gagal
      if (order.status_pesanan !== 'dibatalkan' && order.status_pembayaran !== 'failed') {
        for (const item of order.items) {
          const product = await Product.findByPk(item.productId);
          if (product) await product.update({ stok: product.stok + item.jumlah });
        }
      }

      // Hapus order items dulu, lalu order
      await OrderItem.destroy({ where: { orderId: order.id } });
      await order.destroy();

      res.json({ success: true, message: 'Pesanan berhasil dihapus' });
    } catch (error) {
      console.error('Delete Order Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
  // GET /api/kurir/orders - Pesanan untuk kurir (status diproses atau dikirim)
  static async getKurirOrders(req, res) {
    try {
      const orders = await Order.findAll({
        where: { status_pesanan: ['diproses', 'dikirim'] },
        include: [
          { model: OrderItem, as: 'items' },
          { model: User, as: 'user', attributes: ['id', 'nama', 'email', 'telepon'] }
        ],
        order: [['createdAt', 'DESC']]
      });
      res.json({ success: true, orders });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // PUT /api/kurir/orders/:id/acc - Kurir konfirmasi pesanan selesai
  static async accOrder(req, res) {
    try {
      const order = await Order.findByPk(req.params.id, {
        include: [{ model: User, as: 'user', attributes: ['id', 'nama', 'email'] }]
      });
      if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

      if (!['diproses', 'dikirim'].includes(order.status_pesanan)) {
         return res.status(400).json({ success: false, message: 'Hanya pesanan diproses/dikirim yang dapat diselesaikan' });
      }

      await order.update({ 
        status_pesanan: 'selesai',
        status_pembayaran: 'success'
      });

      res.json({
        success: true, message: 'Pesanan berhasil diselesaikan oleh kurir', order
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // POST /api/orders/:id/pay-bni - Midtrans BNI/BCA VA Payment via Snap
  static async payWithMidtransBNI(req, res) {
    try {
      const order = await Order.findOne({
        where: { id: req.params.id, userId: req.user.id },
        include: [{ model: User, as: 'user', attributes: ['id', 'nama', 'email', 'telepon'] }]
      });
      if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
      if (order.status_pembayaran !== 'pending') {
        return res.status(400).json({ success: false, message: 'Pesanan sudah diproses atau tidak bisa dibayar' });
      }

      // Payload untuk Midtrans Snap API
      const parameter = {
        transaction_details: {
          order_id: `GROSIRIN-${order.id}-${Date.now()}`, // unique order id
          gross_amount: Math.round(parseFloat(order.total_harga))
        },
        customer_details: {
          first_name: order.nama_penerima || order.user.nama,
          email: order.user.email,
          phone: order.telepon_penerima || order.user.telepon || '08123456789'
        },
        enabled_payments: ["bca_va", "bni_va"] // Hanya tampilkan BCA dan BNI VA
      };

      // Request ke Midtrans Snap
      const transaction = await snapApi.createTransaction(parameter);
      
      // Update metode pembayaran
      await order.update({ metode_pembayaran: 'midtrans_va' });

      res.json({
        success: true,
        message: 'Berhasil membuat Link Pembayaran',
        payment_info: transaction // Berisi token dan redirect_url
      });

    } catch (error) {
      console.error('Midtrans Snap Error:', error);
      res.status(500).json({ success: false, message: error.message || 'Gagal memproses pembayaran Midtrans' });
    }
  }

  // POST /api/midtrans/webhook - Handle Midtrans Notification
  static async midtransWebhook(req, res) {
    try {
      const notificationJson = req.body;
      const statusResponse = await coreApi.transaction.notification(notificationJson);

      const orderIdMidtrans = statusResponse.order_id;
      const transactionStatus = statusResponse.transaction_status;
      const fraudStatus = statusResponse.fraud_status;

      // Extract real order id dari GROSIRIN-{id}-{timestamp}
      const realOrderId = orderIdMidtrans.split('-')[1];

      const order = await Order.findByPk(realOrderId);
      if (!order) {
        return res.status(404).json({ message: 'Order not found' });
      }

      if (transactionStatus === 'capture') {
        if (fraudStatus === 'challenge') {
          // TODO set transaction status on your database to 'challenge'
        } else if (fraudStatus === 'accept') {
          await order.update({ status_pembayaran: 'success', status_pesanan: 'diproses' });
        }
      } else if (transactionStatus === 'settlement') {
        await order.update({ status_pembayaran: 'success', status_pesanan: 'diproses' });
      } else if (transactionStatus === 'cancel' || transactionStatus === 'deny' || transactionStatus === 'expire') {
        await order.update({ status_pembayaran: 'failed', status_pesanan: 'dibatalkan' });

        // Kembalikan stok
        const items = await OrderItem.findAll({ where: { orderId: order.id } });
        for (const item of items) {
          const product = await Product.findByPk(item.productId);
          if (product) await product.update({ stok: product.stok + item.jumlah });
        }
      } else if (transactionStatus === 'pending') {
        // TODO set transaction status on your database to 'pending' / waiting payment
      }

      res.status(200).json({ message: 'OK' });
    } catch (error) {
      console.error('Midtrans Webhook Error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
}

module.exports = OrderController;
