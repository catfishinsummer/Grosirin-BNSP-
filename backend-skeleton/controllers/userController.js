/**
 * User Controller - Grosirin E-Commerce
 * Menangani registrasi, login, dan manajemen profil user
 * Menerapkan OOP dan error handling (try-catch)
 */

const { User } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * Class UserController
 * Mengelola semua operasi terkait user
 */
class UserController {
  /**
   * Registrasi user baru
   * POST /api/register
   */
  static async register(req, res) {
    try {
      const { nama, email, password, telepon, alamat, provinsi, kota } = req.body;

      // Validasi input
      if (!nama || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Nama, email, dan password wajib diisi'
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password minimal 6 karakter'
        });
      }

      // Cek email sudah terdaftar
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email sudah terdaftar'
        });
      }

      // Hash password dengan bcrypt (Argon2 compatible via bcryptjs)
      const hashedPassword = await bcrypt.hash(password, 12);

      // Buat user baru
      const user = await User.create({
        nama,
        email,
        password: hashedPassword,
        telepon: telepon || null,
        alamat: alamat || null,
        provinsi: provinsi || null,
        kota: kota || null,
        role: 'user'
      });

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Simulasi notifikasi email
      console.log(`[EMAIL NOTIFICATION] Selamat datang ${user.nama}! Akun Anda berhasil dibuat di Grosirin.`);

      res.status(201).json({
        success: true,
        message: 'Registrasi berhasil! Simulasi email notifikasi telah dikirim.',
        token,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
          telepon: user.telepon
        },
        emailNotification: {
          to: user.email,
          subject: 'Selamat Datang di Grosirin!',
          body: `Halo ${user.nama}, akun Anda berhasil dibuat. Selamat berbelanja grosir untuk warung Anda!`
        }
      });
    } catch (error) {
      console.error('Register Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat registrasi',
        error: error.message
      });
    }
  }

  /**
   * Login user
   * POST /api/login
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validasi input
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email dan password wajib diisi'
        });
      }

      // Cari user berdasarkan email
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Email atau password salah'
        });
      }

      // Verifikasi password dengan bcrypt
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Email atau password salah'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'Login berhasil',
        token,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
          telepon: user.telepon,
          alamat: user.alamat,
          provinsi: user.provinsi,
          kota: user.kota,
          foto: user.foto
        }
      });
    } catch (error) {
      console.error('Login Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat login',
        error: error.message
      });
    }
  }

  /**
   * Google Login
   * POST /api/google-login
   */
  static async googleLogin(req, res) {
    try {
      const { credential } = req.body;
      if (!credential) {
        return res.status(400).json({ success: false, message: 'Token tidak ditemukan' });
      }

      // Verify Google Token
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      const { email, name, picture } = payload;

      // Cek apakah user sudah ada
      let user = await User.findOne({ where: { email } });
      
      if (!user) {
        // Buat user baru jika belum ada
        const generatedPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
        const hashedPassword = await bcrypt.hash(generatedPassword, 12);
        
        user = await User.create({
          nama: name,
          email,
          password: hashedPassword,
          foto: picture,
          role: 'user'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        message: 'Google Login berhasil',
        token,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
          telepon: user.telepon,
          alamat: user.alamat,
          provinsi: user.provinsi,
          kota: user.kota,
          foto: user.foto
        }
      });
    } catch (error) {
      console.error('Google Login Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat Google Login',
        error: error.message
      });
    }
  }

  /**
   * Get profil user yang sedang login
   * GET /api/profile
   */
  static async getProfile(req, res) {
    try {
      const user = await User.findByPk(req.user.id, {
        attributes: { exclude: ['password'] }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User tidak ditemukan'
        });
      }

      res.json({ success: true, user });
    } catch (error) {
      console.error('Get Profile Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan',
        error: error.message
      });
    }
  }

  /**
   * Update profil user
   * PUT /api/profile
   */
  static async updateProfile(req, res) {
    try {
      const { nama, telepon, alamat, provinsi, kota, password } = req.body;
      const user = await User.findByPk(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User tidak ditemukan'
        });
      }

      const updateData = {};
      if (nama) updateData.nama = nama;
      if (telepon !== undefined) updateData.telepon = telepon;
      if (alamat !== undefined) updateData.alamat = alamat;
      if (provinsi !== undefined) updateData.provinsi = provinsi;
      if (kota !== undefined) updateData.kota = kota;
      if (req.file) updateData.foto = `/uploads/profiles/${req.file.filename}`;
      if (password) {
        updateData.password = await bcrypt.hash(password, 12);
      }

      await user.update(updateData);

      res.json({
        success: true,
        message: 'Profil berhasil diperbarui',
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
          telepon: user.telepon,
          alamat: user.alamat,
          provinsi: user.provinsi,
          kota: user.kota,
          foto: user.foto
        }
      });
    } catch (error) {
      console.error('Update Profile Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat update profil',
        error: error.message
      });
    }
  }

  /**
   * Get semua user (admin only)
   * GET /api/admin/users
   */
  static async getAllUsers(req, res) {
    try {
      const users = await User.findAll({
        attributes: { exclude: ['password'] },
        order: [['createdAt', 'DESC']]
      });

      res.json({ success: true, users });
    } catch (error) {
      console.error('Get All Users Error:', error);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan',
        error: error.message
      });
    }
  }

  /**
   * Get user by ID (admin only)
   * GET /api/admin/users/:id
   */
  static async getUserById(req, res) {
    try {
      const user = await User.findByPk(req.params.id, {
        attributes: { exclude: ['password'] }
      });
      if (!user) {
        return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
      }
      res.json({ success: true, user });
    } catch (error) {
      console.error('Get User By Id Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Buat user baru oleh admin (admin only)
   * POST /api/admin/users
   */
  static async createUser(req, res) {
    try {
      const { nama, email, password, role, telepon, alamat, provinsi, kota } = req.body;

      if (!nama || !email || !password) {
        return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi' });
      }

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'Email sudah terdaftar' });
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      let fotoPath = null;
      if (req.file) fotoPath = `/uploads/profiles/${req.file.filename}`;

      const user = await User.create({
        nama, 
        email,
        password: hashedPassword,
        role: role || 'user',
        telepon: telepon || null,
        alamat: alamat || null,
        provinsi: provinsi || null,
        kota: kota || null,
        foto: fotoPath
      });

      res.status(201).json({
        success: true,
        message: 'User berhasil dibuat',
        user: { id: user.id, nama: user.nama, email: user.email, role: user.role, telepon: user.telepon, foto: user.foto }
      });
    } catch (error) {
      console.error('Create User Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Update user oleh admin (admin only)
   * PUT /api/admin/users/:id
   */
  static async updateUser(req, res) {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
      }

      const { nama, email, password, role, telepon, alamat, provinsi, kota } = req.body;
      const updateData = {};
      if (nama) updateData.nama = nama;
      if (email) updateData.email = email;
      if (role) updateData.role = role;
      if (telepon !== undefined) updateData.telepon = telepon;
      if (alamat !== undefined) updateData.alamat = alamat;
      if (provinsi !== undefined) updateData.provinsi = provinsi;
      if (kota !== undefined) updateData.kota = kota;
      if (req.file) updateData.foto = `/uploads/profiles/${req.file.filename}`;
      if (password) {
        updateData.password = await bcrypt.hash(password, 12);
      }

      await user.update(updateData);
      res.json({
        success: true,
        message: 'User berhasil diperbarui',
        user: { id: user.id, nama: user.nama, email: user.email, role: user.role, telepon: user.telepon }
      });
    } catch (error) {
      console.error('Update User Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /**
   * Hapus user oleh admin (admin only)
   * DELETE /api/admin/users/:id
   */
  static async deleteUser(req, res) {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User tidak ditemukan' });
      }

      // Jangan hapus diri sendiri
      if (user.id === req.user.id) {
        return res.status(400).json({ success: false, message: 'Tidak bisa menghapus akun sendiri' });
      }

      await user.destroy();
      res.json({ success: true, message: 'User berhasil dihapus' });
    } catch (error) {
      console.error('Delete User Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = UserController;