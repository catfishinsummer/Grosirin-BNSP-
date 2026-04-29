/**
 * Category Controller - Grosirin E-Commerce
 * CRUD operasi untuk kategori produk
 * Menerapkan OOP dan error handling (try-catch)
 */

const { Category, Product } = require('../models');

/**
 * Class CategoryController
 * Mengelola semua operasi terkait kategori produk
 */
class CategoryController {
  /**
   * Get semua kategori
   * GET /api/categories
   */
  static async getAll(req, res) {
    try {
      const categories = await Category.findAll({
        include: [{
          model: Product,
          as: 'products',
          attributes: ['id']
        }],
        order: [['nama_kategori', 'ASC']]
      });

      // Tambahkan jumlah produk per kategori
      const result = categories.map(cat => ({
        id: cat.id,
        nama_kategori: cat.nama_kategori,
        deskripsi: cat.deskripsi,
        icon: cat.icon,
        jumlah_produk: cat.products ? cat.products.length : 0,
        createdAt: cat.createdAt,
        updatedAt: cat.updatedAt
      }));

      res.json({ success: true, categories: result });
    } catch (error) {
      console.error('Get Categories Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data kategori',
        error: error.message
      });
    }
  }

  /**
   * Get kategori by ID
   * GET /api/categories/:id
   */
  static async getById(req, res) {
    try {
      const category = await Category.findByPk(req.params.id, {
        include: [{
          model: Product,
          as: 'products'
        }]
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan'
        });
      }

      res.json({ success: true, category });
    } catch (error) {
      console.error('Get Category Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan',
        error: error.message
      });
    }
  }

  /**
   * Buat kategori baru (Admin only)
   * POST /api/categories
   */
  static async create(req, res) {
    try {
      const { nama_kategori, deskripsi, icon } = req.body;

      if (!nama_kategori) {
        return res.status(400).json({
          success: false,
          message: 'Nama kategori wajib diisi'
        });
      }

      const category = await Category.create({
        nama_kategori,
        deskripsi: deskripsi || null,
        icon: icon || 'bi-box'
      });

      res.status(201).json({
        success: true,
        message: 'Kategori berhasil dibuat',
        category
      });
    } catch (error) {
      console.error('Create Category Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat membuat kategori',
        error: error.message
      });
    }
  }

  /**
   * Update kategori (Admin only)
   * PUT /api/categories/:id
   */
  static async update(req, res) {
    try {
      const { nama_kategori, deskripsi, icon } = req.body;
      const category = await Category.findByPk(req.params.id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan'
        });
      }

      const updateData = {};
      if (nama_kategori) updateData.nama_kategori = nama_kategori;
      if (deskripsi !== undefined) updateData.deskripsi = deskripsi;
      if (icon) updateData.icon = icon;

      await category.update(updateData);

      res.json({
        success: true,
        message: 'Kategori berhasil diperbarui',
        category
      });
    } catch (error) {
      console.error('Update Category Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat update kategori',
        error: error.message
      });
    }
  }

  /**
   * Hapus kategori (Admin only)
   * DELETE /api/categories/:id
   */
  static async delete(req, res) {
    try {
      const category = await Category.findByPk(req.params.id, {
        include: [{ model: Product, as: 'products' }]
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Kategori tidak ditemukan'
        });
      }

      // Cek apakah masih ada produk di kategori ini
      if (category.products && category.products.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Kategori tidak bisa dihapus karena masih memiliki produk'
        });
      }

      await category.destroy();

      res.json({
        success: true,
        message: 'Kategori berhasil dihapus'
      });
    } catch (error) {
      console.error('Delete Category Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menghapus kategori',
        error: error.message
      });
    }
  }
}

module.exports = CategoryController;
