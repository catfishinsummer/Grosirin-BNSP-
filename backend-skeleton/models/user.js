'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Definisi asosiasi (relasi) antar model.
     * Dipanggil otomatis oleh models/index.js
     */
    static associate(models) {
      // User memiliki banyak Order (1:N)
      User.hasMany(models.Order, { foreignKey: 'userId', as: 'orders' });
    }
  }

  User.init({
    nama: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nama tidak boleh kosong' }
      }
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: { msg: 'Email sudah terdaftar' },
      validate: {
        isEmail: { msg: 'Format email tidak valid' },
        notEmpty: { msg: 'Email tidak boleh kosong' }
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Password tidak boleh kosong' },
        len: { args: [6, 255], msg: 'Password minimal 6 karakter' }
      }
    },
    telepon: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    alamat: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    provinsi: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    kota: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    role: {
      type: DataTypes.ENUM('admin', 'user', 'kurir'),
      defaultValue: 'user',
      allowNull: false
    },
    foto: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users'
  });

  return User;
};