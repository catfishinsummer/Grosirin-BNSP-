'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class OrderItem extends Model {
    /**
     * Definisi asosiasi (relasi) antar model.
     * OrderItem belongs to Order (N:1)
     * OrderItem belongs to Product (N:1)
     */
    static associate(models) {
      OrderItem.belongsTo(models.Order, { foreignKey: 'orderId', as: 'order' });
      OrderItem.belongsTo(models.Product, { foreignKey: 'productId', as: 'product' });
    }
  }

  OrderItem.init({
    orderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'orders',
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    nama_produk: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    harga: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    jumlah: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        isInt: { msg: 'Jumlah harus berupa bilangan bulat' },
        min: { args: [1], msg: 'Jumlah minimal 1' }
      }
    },
    subtotal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    }
  }, {
    sequelize,
    modelName: 'OrderItem',
    tableName: 'order_items'
  });

  return OrderItem;
};
