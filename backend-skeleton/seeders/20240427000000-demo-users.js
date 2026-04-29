'use strict';
const bcrypt = require('bcryptjs'); // Assuming bcryptjs is installed

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const passwordHash = await bcrypt.hash('password123', 10);
    return queryInterface.bulkInsert('users', [
      {
        nama: 'Admin Grosirin',
        email: 'admin@grosirin.com',
        password: passwordHash,
        telepon: '081234567890',
        alamat: 'Jl. Pusat Grosir No. 1, Jakarta',
        provinsi: 'DKI Jakarta',
        kota: 'Jakarta Pusat',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama: 'Kurir Andalan',
        email: 'kurir@grosirin.com',
        password: passwordHash,
        telepon: '089876543210',
        alamat: 'Jl. Pengiriman No. 99, Jakarta',
        provinsi: 'DKI Jakarta',
        kota: 'Jakarta Selatan',
        role: 'kurir',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama: 'Budi Warung',
        email: 'budi@warung.com',
        password: passwordHash,
        telepon: '085678901234',
        alamat: 'Jl. Pemukiman Blok C No. 5',
        provinsi: 'DKI Jakarta',
        kota: 'Jakarta Timur',
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('users', null, {});
  }
};
