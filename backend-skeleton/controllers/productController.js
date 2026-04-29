/**
 * Product Controller - Grosirin E-Commerce
 * CRUD operasi untuk produk grosiran (OOP)
 */
const { Product, Category } = require('../models');
const { Op } = require('sequelize');

class ProductController {
  // GET /api/products - semua produk aktif (user)
  static async getAll(req, res) {
    try {
      const { search, categoryId, page = 1, limit = 12 } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);
      const where = { is_active: true };
      if (search) where.nama_produk = { [Op.like]: `%${search}%` };
      if (categoryId) where.categoryId = parseInt(categoryId);

      const { count, rows: products } = await Product.findAndCountAll({
        where,
        include: [{ model: Category, as: 'category', attributes: ['id', 'nama_kategori', 'icon'] }],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset
      });

      res.json({
        success: true, products,
        pagination: { total: count, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(count / parseInt(limit)) }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/admin/products - semua produk (admin)
  static async getAllAdmin(req, res) {
    try {
      const { search, categoryId, page = 1, limit = 20 } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);
      const where = {};
      if (search) where.nama_produk = { [Op.like]: `%${search}%` };
      if (categoryId) where.categoryId = parseInt(categoryId);

      const { count, rows: products } = await Product.findAndCountAll({
        where,
        include: [{ model: Category, as: 'category', attributes: ['id', 'nama_kategori'] }],
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset
      });

      res.json({
        success: true, products,
        pagination: { total: count, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(count / parseInt(limit)) }
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/products/:id
  static async getById(req, res) {
    try {
      const product = await Product.findByPk(req.params.id, {
        include: [{ model: Category, as: 'category', attributes: ['id', 'nama_kategori', 'icon'] }]
      });
      if (!product) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
      res.json({ success: true, product });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // POST /api/products (Admin)
  static async create(req, res) {
    try {
      const { nama_produk, deskripsi, harga, stok, satuan, min_order, categoryId, gambar } = req.body;
      if (!nama_produk || !harga || !categoryId) {
        return res.status(400).json({ success: false, message: 'Nama produk, harga, dan kategori wajib diisi' });
      }
      const category = await Category.findByPk(categoryId);
      if (!category) return res.status(400).json({ success: false, message: 'Kategori tidak ditemukan' });

      let gambarPath = gambar || null;
      if (req.file) gambarPath = `/uploads/${req.file.filename}`;

      const product = await Product.create({
        nama_produk, 
        deskripsi: deskripsi || null, 
        harga: parseFloat(harga) || 0,
        stok: Math.floor(Number(stok)) || 0, 
        satuan: satuan || 'pcs', 
        min_order: Math.floor(Number(min_order)) || 1,
        gambar: gambarPath, 
        categoryId: parseInt(categoryId), 
        is_active: true
      });

      const result = await Product.findByPk(product.id, { include: [{ model: Category, as: 'category' }] });
      res.status(201).json({ success: true, message: 'Produk berhasil dibuat', product: result });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // PUT /api/products/:id (Admin)
  static async update(req, res) {
    try {
      const product = await Product.findByPk(req.params.id);
      if (!product) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });

      const { nama_produk, deskripsi, harga, stok, satuan, min_order, categoryId, is_active, gambar } = req.body;
      const updateData = {};
      if (nama_produk) updateData.nama_produk = nama_produk;
      if (deskripsi !== undefined) updateData.deskripsi = deskripsi;
      if (harga !== undefined) updateData.harga = parseFloat(harga) || 0;
      if (stok !== undefined) updateData.stok = Math.floor(Number(stok)) || 0;
      if (satuan) updateData.satuan = satuan;
      if (min_order !== undefined) updateData.min_order = Math.floor(Number(min_order)) || 1;
      if (categoryId) updateData.categoryId = parseInt(categoryId);
      if (is_active !== undefined) updateData.is_active = is_active;
      if (gambar !== undefined) updateData.gambar = gambar;
      if (req.file) updateData.gambar = `/uploads/${req.file.filename}`;

      await product.update(updateData);
      const result = await Product.findByPk(product.id, { include: [{ model: Category, as: 'category' }] });
      res.json({ success: true, message: 'Produk berhasil diperbarui', product: result });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // DELETE /api/products/:id (Admin)
  static async delete(req, res) {
    try {
      const product = await Product.findByPk(req.params.id);
      if (!product) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
      await product.destroy();
      res.json({ success: true, message: 'Produk berhasil dihapus' });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = ProductController;
