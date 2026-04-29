'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert('order_items', [
      // Order 1 (Total: 325000)
      {
        orderId: 1,
        productId: 1, // Beras Pandan Wangi (65000) x 5 = 325000
        nama_produk: 'Beras Pandan Wangi 5kg',
        harga: 65000,
        jumlah: 5,
        subtotal: 325000,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // Order 2 (Total: 175000)
      {
        orderId: 2,
        productId: 2, // Minyak Goreng Sunco (35000) x 5 = 175000
        nama_produk: 'Minyak Goreng Sunco 2L',
        harga: 35000,
        jumlah: 5,
        subtotal: 175000,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // Order 3 (Total: 120000)
      {
        orderId: 3,
        productId: 5, // Kopi Kapal Api Mix (12000) x 10 = 120000
        nama_produk: 'Kopi Kapal Api Mix 1 Renceng',
        harga: 12000,
        jumlah: 10,
        subtotal: 120000,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('order_items', null, {});
  }
};
