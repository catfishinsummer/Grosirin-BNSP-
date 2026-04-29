'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // We assume categories have IDs 1 to 4 based on the previous seeder
    return queryInterface.bulkInsert('products', [
      {
        nama_produk: 'Beras Pandan Wangi 5kg',
        deskripsi: 'Beras pulen berkualitas super',
        harga: 65000,
        stok: 100,
        satuan: 'karung',
        min_order: 5,
        categoryId: 1,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama_produk: 'Minyak Goreng Sunco 2L',
        deskripsi: 'Minyak goreng bening dan sehat',
        harga: 35000,
        stok: 50,
        satuan: 'pouch',
        min_order: 10,
        categoryId: 1,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama_produk: 'Gula Pasir Gulaku 1kg',
        deskripsi: 'Gula pasir putih murni',
        harga: 14500,
        stok: 200,
        satuan: 'pcs',
        min_order: 20,
        categoryId: 1,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama_produk: 'Teh Botol Sosro 250ml',
        deskripsi: 'Minuman teh melati',
        harga: 3500,
        stok: 120,
        satuan: 'botol',
        min_order: 24, // 1 krat
        categoryId: 2,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama_produk: 'Kopi Kapal Api Mix 1 Renceng',
        deskripsi: 'Kopi instan campur gula',
        harga: 12000,
        stok: 80,
        satuan: 'renceng',
        min_order: 10,
        categoryId: 2,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama_produk: 'Chitato Sapi Panggang 68g',
        deskripsi: 'Keripik kentang rasa sapi panggang',
        harga: 9500,
        stok: 60,
        satuan: 'pcs',
        min_order: 10,
        categoryId: 3,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nama_produk: 'Sabun Mandi Lifebuoy Total 10 110g',
        deskripsi: 'Sabun antibakteri',
        harga: 3500,
        stok: 150,
        satuan: 'pcs',
        min_order: 12,
        categoryId: 4,
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete('products', null, {});
  }
};
