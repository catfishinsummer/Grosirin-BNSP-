'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    /**
     * Definisi asosiasi (relasi) antar model.
     * Product belongs to Category (N:1)
     */
    static associate(models) {
      Product.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'category' });
    }
  }

  Product.init({
    nama_produk: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nama produk tidak boleh kosong' }
      }
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    harga: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        isDecimal: { msg: 'Harga harus berupa angka' },
        min: { args: [0], msg: 'Harga tidak boleh negatif' }
      }
    },
    stok: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        isInt: { msg: 'Stok harus berupa bilangan bulat' },
        min: { args: [0], msg: 'Stok tidak boleh negatif' }
      }
    },
    satuan: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'pcs'
    },
    min_order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        isInt: { msg: 'Min order harus berupa bilangan bulat' },
        min: { args: [1], msg: 'Min order minimal 1' }
      }
    },
    gambar: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'id'
      }
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'Product',
    tableName: 'products'
  });

  return Product;
};
