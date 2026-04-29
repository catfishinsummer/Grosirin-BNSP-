/**
 * Report Controller - Grosirin E-Commerce
 * Laporan penjualan menggunakan Stored Procedure (OOP)
 */
const { sequelize, Order, OrderItem, Product } = require('../models');
const { QueryTypes } = require('sequelize');

class ReportController {
  // GET /api/admin/reports/revenue - Laporan pendapatan (stored procedure)
  static async getRevenue(req, res) {
    try {
      const { start_date, end_date } = req.query;
      if (!start_date || !end_date) {
        return res.status(400).json({ success: false, message: 'Parameter start_date dan end_date wajib diisi' });
      }

      // Panggil Stored Procedure
      const [summary] = await sequelize.query(
        'CALL sp_hitung_pendapatan(:start_date, :end_date)',
        { replacements: { start_date, end_date }, type: QueryTypes.RAW }
      );

      res.json({ success: true, report: summary });
    } catch (error) {
      console.error('Revenue Report Error:', error);
      // Fallback jika SP belum ada
      try {
        const { start_date, end_date } = req.query;
        const result = await sequelize.query(`
          SELECT COALESCE(SUM(total_harga), 0) AS total_pendapatan,
                 COUNT(*) AS jumlah_transaksi
          FROM orders
          WHERE status_pembayaran = 'success'
            AND DATE(createdAt) >= :start_date
            AND DATE(createdAt) <= :end_date
        `, { replacements: { start_date, end_date }, type: QueryTypes.SELECT });

        const daily = await sequelize.query(`
          SELECT DATE(createdAt) AS tanggal,
                 COUNT(*) AS jumlah_pesanan,
                 SUM(total_harga) AS pendapatan_harian
          FROM orders
          WHERE status_pembayaran = 'success'
            AND DATE(createdAt) >= :start_date
            AND DATE(createdAt) <= :end_date
          GROUP BY DATE(createdAt)
          ORDER BY tanggal ASC
        `, { replacements: { start_date, end_date }, type: QueryTypes.SELECT });

        res.json({
          success: true,
          report: { summary: result[0] || { total_pendapatan: 0, jumlah_transaksi: 0 }, daily }
        });
      } catch (fallbackError) {
        res.status(500).json({ success: false, message: fallbackError.message });
      }
    }
  }

  // GET /api/admin/reports/dashboard - Dashboard statistik
  static async getDashboard(req, res) {
    try {
      const totalProducts = await Product.count();
      const totalOrders = await Order.count();

      const [revenueResult] = await sequelize.query(`
        SELECT COALESCE(SUM(total_harga), 0) AS total_pendapatan
        FROM orders WHERE status_pembayaran = 'success'
      `, { type: QueryTypes.SELECT });

      const pendingOrders = await Order.count({ where: { status_pembayaran: 'pending' } });

      const recentOrders = await Order.findAll({
        include: [
          { model: require('../models').User, as: 'user', attributes: ['id', 'nama'] },
          { model: OrderItem, as: 'items' }
        ],
        order: [['createdAt', 'DESC']],
        limit: 5
      });

      const [topProducts] = await sequelize.query(`
        SELECT oi.productId, oi.nama_produk, SUM(oi.jumlah) AS total_terjual, SUM(oi.subtotal) AS total_revenue
        FROM order_items oi
        JOIN orders o ON oi.orderId = o.id
        WHERE o.status_pembayaran = 'success'
        GROUP BY oi.productId, oi.nama_produk
        ORDER BY total_terjual DESC LIMIT 5
      `, { type: QueryTypes.RAW });

      res.json({
        success: true,
        dashboard: {
          totalProducts, totalOrders,
          totalRevenue: revenueResult.total_pendapatan,
          pendingOrders, recentOrders,
          topProducts: topProducts || []
        }
      });
    } catch (error) {
      console.error('Dashboard Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = ReportController;
