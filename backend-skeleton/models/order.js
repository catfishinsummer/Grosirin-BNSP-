'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    /**
     * Definisi asosiasi (relasi) antar model.
     * Order belongs to User (N:1)
     * Order has many OrderItem (1:N)
     */
    static associate(models) {
      Order.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      Order.hasMany(models.OrderItem, { foreignKey: 'orderId', as: 'items' });
    }
  }

  Order.init({
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    nama_penerima: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nama penerima tidak boleh kosong' }
      }
    },
    telepon_penerima: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Telepon penerima tidak boleh kosong' }
      }
    },
    alamat_pengiriman: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Alamat pengiriman tidak boleh kosong' }
      }
    },
    provinsi: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Provinsi tidak boleh kosong' }
      }
    },
    kota: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Kota tidak boleh kosong' }
      }
    },
    total_harga: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    status_pembayaran: {
      type: DataTypes.ENUM('pending', 'success', 'failed'),
      allowNull: false,
      defaultValue: 'pending'
    },
    status_pesanan: {
      type: DataTypes.ENUM('menunggu', 'diproses', 'dikirim', 'selesai', 'dibatalkan'),
      allowNull: false,
      defaultValue: 'menunggu'
    },
    metode_pembayaran: {
      type: DataTypes.STRING(50),
      defaultValue: 'transfer_bank'
    },
    catatan: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Order',
    tableName: 'orders'
  });

  return Order;
};
