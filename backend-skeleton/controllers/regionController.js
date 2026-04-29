/**
 * Region Controller - Grosirin E-Commerce
 * Data mockup Provinsi dan Kota Indonesia (Indoregion)
 */

class RegionController {
  // Data mockup provinsi dan kota
  static getRegionData() {
    return {
      'Aceh': ['Banda Aceh', 'Lhokseumawe', 'Langsa', 'Sabang', 'Subulussalam'],
      'Sumatera Utara': ['Medan', 'Binjai', 'Pematang Siantar', 'Tebing Tinggi', 'Padang Sidempuan'],
      'Sumatera Barat': ['Padang', 'Bukittinggi', 'Payakumbuh', 'Solok', 'Sawahlunto'],
      'Riau': ['Pekanbaru', 'Dumai'],
      'Jambi': ['Jambi', 'Sungai Penuh'],
      'Sumatera Selatan': ['Palembang', 'Prabumulih', 'Pagar Alam', 'Lubuklinggau'],
      'Bengkulu': ['Bengkulu'],
      'Lampung': ['Bandar Lampung', 'Metro'],
      'Kepulauan Bangka Belitung': ['Pangkal Pinang'],
      'Kepulauan Riau': ['Tanjung Pinang', 'Batam'],
      'DKI Jakarta': ['Jakarta Pusat', 'Jakarta Utara', 'Jakarta Barat', 'Jakarta Selatan', 'Jakarta Timur'],
      'Jawa Barat': ['Bandung', 'Bekasi', 'Bogor', 'Depok', 'Cirebon', 'Sukabumi', 'Cimahi', 'Tasikmalaya', 'Banjar'],
      'Jawa Tengah': ['Semarang', 'Solo', 'Magelang', 'Salatiga', 'Pekalongan', 'Tegal'],
      'DI Yogyakarta': ['Yogyakarta'],
      'Jawa Timur': ['Surabaya', 'Malang', 'Kediri', 'Blitar', 'Madiun', 'Mojokerto', 'Pasuruan', 'Probolinggo', 'Batu'],
      'Banten': ['Serang', 'Tangerang', 'Tangerang Selatan', 'Cilegon'],
      'Bali': ['Denpasar'],
      'Nusa Tenggara Barat': ['Mataram', 'Bima'],
      'Nusa Tenggara Timur': ['Kupang'],
      'Kalimantan Barat': ['Pontianak', 'Singkawang'],
      'Kalimantan Tengah': ['Palangkaraya'],
      'Kalimantan Selatan': ['Banjarmasin', 'Banjarbaru'],
      'Kalimantan Timur': ['Samarinda', 'Balikpapan', 'Bontang'],
      'Kalimantan Utara': ['Tarakan'],
      'Sulawesi Utara': ['Manado', 'Bitung', 'Tomohon', 'Kotamobagu'],
      'Sulawesi Tengah': ['Palu'],
      'Sulawesi Selatan': ['Makassar', 'Parepare', 'Palopo'],
      'Sulawesi Tenggara': ['Kendari', 'Bau-Bau'],
      'Gorontalo': ['Gorontalo'],
      'Sulawesi Barat': ['Mamuju'],
      'Maluku': ['Ambon', 'Tual'],
      'Maluku Utara': ['Ternate', 'Tidore Kepulauan'],
      'Papua': ['Jayapura'],
      'Papua Barat': ['Manokwari', 'Sorong'],
      'Papua Selatan': ['Merauke'],
      'Papua Tengah': ['Nabire'],
      'Papua Pegunungan': ['Jayawijaya']
    };
  }

  // GET /api/regions/provinces
  static async getProvinces(req, res) {
    try {
      const regions = RegionController.getRegionData();
      const provinces = Object.keys(regions).sort();
      res.json({ success: true, provinces });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /api/regions/cities/:province
  static async getCities(req, res) {
    try {
      const { province } = req.params;
      const regions = RegionController.getRegionData();
      const cities = regions[province] || [];
      if (!cities.length) {
        return res.status(404).json({ success: false, message: 'Provinsi tidak ditemukan' });
      }
      res.json({ success: true, province, cities });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = RegionController;
