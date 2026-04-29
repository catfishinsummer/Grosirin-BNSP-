'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    /**
     * Definisi asosiasi (relasi) antar model.
     * Category memiliki banyak Product (1:N)
     */
    static associate(models) {
      Category.hasMany(models.Product, { foreignKey: 'categoryId', as: 'products' });
    }
  }

  Category.init({
    nama_kategori: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Nama kategori tidak boleh kosong' }
      }
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    icon: {
      type: DataTypes.STRING(50),
      defaultValue: 'bi-box'
    }
  }, {
    sequelize,
    modelName: 'Category',
    tableName: 'categories'
  });

  return Category;
};
