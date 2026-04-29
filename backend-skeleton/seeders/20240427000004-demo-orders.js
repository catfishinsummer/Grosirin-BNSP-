'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert('orders', [
      {
        userId: 3, // Budi Warung
        nama_penerima: 'Budi (Warung Berkah)',
        telepon_penerima: '085678901234',
        alamat_pengiriman: 'Jl. Pemukiman Blok C No. 5',
        provinsi: 'DKI Jakarta',
        kota: 'Jakarta Timur',
        total_harga: 325000,
        status_pembayaran: 'success',
        status_pesanan: 'selesai',
        metode_pembayaran: 'transfer_bank',
        catatan: 'Tolong packing yang aman ya',
        createdAt: new Date(new Date().setDate(new Date().getDate() - 2)),
        updatedAt: new Date(new Date().setDate(new Date().getDate() - 1))
      },
      {
        userId: 3,
        nama_penerima: 'Budi Warung',
        telepon_penerima: '085678901234',
        alamat_pengiriman: 'Jl. Pemukiman Blok C No. 5',
        provinsi: 'DKI Jakarta',
        kota: 'Jakarta Timur',
        total_harga: 175000,
        status_pembayaran: 'success',
        status_pesanan: 'dikirim',
        metode_pembayaran: 'qris',
        catatan: '',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        userId: 3,
        nama_penerima: 'Budi (Warung Berkah)',
        telepon_penerima: '085678901234',
        alamat_pengiriman: 'Jl. Pemukiman Blok C No. 5',
        provinsi: 'DKI Jakarta',
        kota: 'Jakarta Timur',
        total_harga: 120000,
        status_pembayaran: 'pending',
        status_pesanan: 'menunggu',
        metode_pembayaran: 'transfer_bank',
        catatan: 'Konfirmasi secepatnya mas',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('orders', null, {});
  }
};
