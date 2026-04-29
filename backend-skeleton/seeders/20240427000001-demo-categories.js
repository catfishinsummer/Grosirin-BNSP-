'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert('categories', [
      {
        nama_kategori: 'Sembako',
        deskripsi: 'Kebutuhan pokok sehari-hari',
        icon: 'bi-basket',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama_kategori: 'Minuman',
        deskripsi: 'Berbagai macam minuman kemasan',
        icon: 'bi-cup-straw',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama_kategori: 'Makanan Ringan',
        deskripsi: 'Snack dan camilan',
        icon: 'bi-cookie',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama_kategori: 'Keperluan Mandi',
        deskripsi: 'Sabun, sampo, dan alat mandi',
        icon: 'bi-droplet',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('categories', null, {});
  }
};
