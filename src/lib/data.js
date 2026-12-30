import { supabase, isSupabaseConfigured } from './supabase.js';

export const STORAGE_KEY = 'mustofa_kimia_jaya_v1';
export const SUPABASE_STATE_ID = 'mkj_main';

export const CATEGORIES = [
  'Asam & Basa',
  'Pelarut Organik',
  'Pengolahan Air',
  'Pembersih & Deterjen',
  'Industri Teknis',
  'Pertanian & Pupuk',
  'Instalasi & Tangki Kimia'
];

export const HAZARD_LEVELS = {
  'Non-B3': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Iritan': 'bg-amber-50 text-amber-700 border-amber-200',
  'Korosif': 'bg-rose-50 text-rose-700 border-rose-200',
  'Mudah Terbakar': 'bg-orange-50 text-orange-700 border-orange-200'
};

export const STATUS_STYLES = {
  'Lunas': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Dikirim': 'bg-sky-50 text-sky-700 border-sky-200',
  'Diproses': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Menunggu Pembayaran': 'bg-amber-50 text-amber-700 border-amber-200',
  'Dibatalkan': 'bg-slate-100 text-slate-600 border-slate-200'
};

export const SHIPPING_STYLES = {
  'Siap Kirim': 'bg-amber-50 text-amber-700 border-amber-200',
  'Dalam Perjalanan': 'bg-sky-50 text-sky-700 border-sky-200',
  'Terkirim': 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

export const PROJECT_TYPES = ['Instalasi Pipa Kimia', 'Profile Tank Kimia', 'Sipil & Dudukan Kimia'];

export const PROJECT_STATUSES = {
  'Survei': 'bg-slate-100 text-slate-700 border-slate-200',
  'Dikerjakan': 'bg-sky-50 text-sky-700 border-sky-200',
  'Uji Coba': 'bg-amber-50 text-amber-700 border-amber-200',
  'Selesai': 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

export const COA = {
  '1-101': { name: 'Kas & Bank', type: 'ASSET' },
  '1-102': { name: 'Piutang Usaha', type: 'ASSET' },
  '1-103': { name: 'Persediaan Bahan Kimia', type: 'ASSET' },
  '1-104': { name: 'Perlengkapan & Profile Tank', type: 'ASSET' },
  '1-201': { name: 'Peralatan & Armada', type: 'ASSET_FIXED' },
  '2-101': { name: 'Utang Usaha / Pemasok', type: 'LIABILITY' },
  '2-102': { name: 'Utang Pajak & Kewajiban', type: 'LIABILITY' },
  '3-101': { name: 'Modal Disetor', type: 'EQUITY' },
  '4-101': { name: 'Pendapatan Penjualan Kimia', type: 'REVENUE' },
  '4-102': { name: 'Pendapatan Jasa Instalasi & Proyek', type: 'REVENUE' },
  '5-101': { name: 'HPP / Beban Pokok Penjualan', type: 'COGS' },
  '5-201': { name: 'Beban Operasional (Listrik/Internet/Transport)', type: 'EXPENSE' },
  '5-202': { name: 'Beban Gaji & Upah Tenaga Kerja', type: 'EXPENSE' },
  '5-203': { name: 'Beban Pajak & Lain-lain', type: 'EXPENSE' }
};

export const FINANCE_POSTS = [
  { name: 'Modal kerja', usage: 'Pembelian stok barang kimia' },
  { name: 'Operasional', usage: 'Listrik, internet, transportasi' },
  { name: 'Gaji', usage: 'Pembayaran karyawan' },
  { name: 'Pajak dan kewajiban', usage: 'Pajak serta kewajiban usaha' },
  { name: 'Cadangan', usage: 'Keadaan darurat' },
  { name: 'Pengembangan', usage: 'Peralatan dan ekspansi usaha' }
];

export const FINANCE_REPORTS = [
  { name: 'Kas masuk dan keluar', freq: 'Harian' },
  { name: 'Penjualan', freq: 'Harian' },
  { name: 'Pembelian', freq: 'Harian' },
  { name: 'Piutang pelanggan', freq: 'Mingguan' },
  { name: 'Utang pemasok', freq: 'Mingguan' },
  { name: 'Persediaan', freq: 'Mingguan' },
  { name: 'Laba rugi', freq: 'Bulanan' },
  { name: 'Arus kas', freq: 'Bulanan' },
  { name: 'Neraca', freq: 'Bulanan' }
];

export const RECEIVABLE_RULES = [
  'Pelanggan baru menggunakan pembayaran tunai atau uang muka.',
  'Kredit diberikan setelah pemeriksaan kelayakan.',
  'Setiap pelanggan mempunyai batas kredit.',
  'Jatuh tempo ditetapkan tertulis.',
  'Penjualan kredit harus disetujui.',
  'Piutang lewat jatuh tempo ditindaklanjuti.'
];

export const SOP_ITEMS = [
  { title: 'Pengadaan barang', desc: 'Cek stok minimum/ROP, minta penawaran pemasok, terbitkan PO tertulis yang disetujui.' },
  { title: 'Penerimaan barang', desc: 'Cocokkan jumlah, kondisi kemasan, label, batch, tanggal kedaluwarsa, dan dokumen SDS/MSDS dengan PO.' },
  { title: 'Penyimpanan gudang', desc: 'Pisahkan bahan B3/korosif/mudah terbakar, simpan sesuai lokasi rak, terapkan FIFO/FEFO.' },
  { title: 'Penjualan dan pemesanan', desc: 'Konfirmasi stok sebelum penawaran final, catat pesanan resmi, dan konfirmasi di hari yang sama.' },
  { title: 'Pengiriman barang', desc: 'Siapkan Surat Jalan, cek keamanan kemasan & APD/APAR armada, informasikan pelanggan sebelum berangkat.' },
  { title: 'Penagihan piutang', desc: 'Kirim faktur resmi, pantau jatuh tempo tertulis, dan tindak lanjuti piutang yang lewat jatuh tempo.' },
  { title: 'Pengeluaran uang perusahaan', desc: 'Setiap pengeluaran wajib sesuai pos anggaran, disertai bukti nota/kwitansi, dan terpisah dari dana pribadi.' },
  { title: 'Penanganan tumpahan dan keadaan darurat', desc: 'Gunakan APD lengkap, isolasi area, rujuk SDS produk, serap tumpahan dengan spill kit, dan lapor segera.' },
  { title: 'Retur dan keluhan pelanggan', desc: 'Berikan respons awal maksimal 1 hari kerja, verifikasi barang rusak/keluhan, catat di form retur, dan tindak lanjuti.' }
];

export const WAREHOUSE_DOCS = [
  'Kartu stok',
  'Form barang masuk',
  'Form barang keluar',
  'Form pemeriksaan barang',
  'Daftar lokasi penyimpanan',
  'Daftar SDS',
  'Daftar batch dan kedaluwarsa',
  'Form barang rusak atau retur',
  'Checklist keselamatan gudang'
];

export const SAMPLE_STOCK_CARD = [
  { date: '1 Des', inQty: 100, outQty: 0, balance: 100 },
  { date: '3 Des', inQty: 0, outQty: 20, balance: 80 },
  { date: '5 Des', inQty: 50, outQty: 0, balance: 130 },
  { date: '8 Des', inQty: 0, outQty: 30, balance: 100 }
];

export const CUSTOMER_SEGMENTS = [
  'Pabrik dan manufaktur',
  'Industri pengolahan air',
  'Industri makanan dan minuman (bahan sesuai syarat penggunaan)',
  'Industri tekstil',
  'Industri pengolahan logam',
  'Perusahaan kebersihan dan sanitasi',
  'Bengkel dan usaha perawatan industri',
  'Laboratorium dan usaha pendukung industri'
];

export const SALES_SLA = [
  { activity: 'Menjawab pertanyaan', target: 'Maksimal 1 jam kerja' },
  { activity: 'Mengirim penawaran', target: 'Maksimal 1 hari kerja' },
  { activity: 'Konfirmasi stok', target: 'Sebelum penawaran final' },
  { activity: 'Konfirmasi pesanan', target: 'Pada hari pesanan diterima' },
  { activity: 'Informasi pengiriman', target: 'Sebelum barang dikirim' },
  { activity: 'Keluhan', target: 'Respons awal maksimal 1 hari kerja' }
];

export const DB_CUSTOMER_FIELDS = [
  'Nama perusahaan',
  'Alamat',
  'Nama kontak purchasing',
  'Nomor telepon',
  'Produk yang dibeli',
  'Harga terakhir',
  'Riwayat transaksi',
  'Batas kredit',
  'Jadwal tindak lanjut',
  'Catatan keluhan'
];

export function createDefaultData() {
  return {
    company: {
      name: 'Mustofa Kimia Jaya',
      tagline: 'Distributor Bahan Kimia, Instalasi Pipa Kimia & Profile Tank',
      address: 'Dsn.Sumberwaru RT. 001 RW 003 Ds.Sumberwaru Kec. Wringinanom',
      city: 'Gresik.',
      phone: '0812-3456-7890',
      email: 'sales@mustofakimiajaya.co.id',
      npwp: '01.234.567.8-641.000',
      bank: 'A/n. Mustofa — Bank BCA : 8810-2233-4455',
      taxRate: 11,
      signatory: 'MUSTOFA',
      logoDataUrl: ''
    },
    products: [
      { id: 'PRD-001', sku: 'KMJ-HCL-32', name: 'Asam Klorida (HCl 32%)', cas: '7647-01-0', category: 'Asam & Basa', unit: 'Jerigen 30L', stock: 18, minStock: 10, buyPrice: 145000, sellPrice: 185000, expiry: '2027-08-15', hazard: 'Korosif', location: 'Gudang A - Rak 1' },
      { id: 'PRD-002', sku: 'KMJ-NAOH-98', name: 'Caustic Soda Flake (NaOH 98%)', cas: '1310-73-2', category: 'Asam & Basa', unit: 'Zak 25kg', stock: 42, minStock: 15, buyPrice: 360000, sellPrice: 430000, expiry: '2028-02-20', hazard: 'Korosif', location: 'Gudang A - Rak 2' },
      { id: 'PRD-003', sku: 'KMJ-PAC-30', name: 'PAC (Poly Aluminium Chloride) Liquid', cas: '1327-41-9', category: 'Pengolahan Air', unit: 'Drum 250kg', stock: 6, minStock: 8, buyPrice: 1250000, sellPrice: 1550000, expiry: '2027-05-10', hazard: 'Iritan', location: 'Gudang B - Palet 1' },
      { id: 'PRD-004', sku: 'KMJ-KLP-60', name: 'Kaporit TCCA 90% Tablet', cas: '87-90-1', category: 'Pengolahan Air', unit: 'Pail 50kg', stock: 11, minStock: 6, buyPrice: 1420000, sellPrice: 1720000, expiry: '2027-11-30', hazard: 'Iritan', location: 'Gudang B - Rak 3' },
      { id: 'PRD-005', sku: 'KMJ-IPA-99', name: 'Isopropyl Alcohol (IPA 99%)', cas: '67-63-0', category: 'Pelarut Organik', unit: 'Drum 160kg', stock: 3, minStock: 5, buyPrice: 3850000, sellPrice: 4450000, expiry: '2027-02-14', hazard: 'Mudah Terbakar', location: 'Gudang C - B3' },
      { id: 'PRD-006', sku: 'KMJ-ACT-99', name: 'Aseton (Acetone Teknis)', cas: '67-64-1', category: 'Pelarut Organik', unit: 'Jerigen 20L', stock: 14, minStock: 8, buyPrice: 390000, sellPrice: 475000, expiry: '2027-09-01', hazard: 'Mudah Terbakar', location: 'Gudang C - B3' },
      { id: 'PRD-007', sku: 'KMJ-SLS-70', name: 'SLES / Texapon N70', cas: '68891-38-3', category: 'Pembersih & Deterjen', unit: 'Drum 170kg', stock: 9, minStock: 5, buyPrice: 3650000, sellPrice: 4150000, expiry: '2028-01-12', hazard: 'Non-B3', location: 'Gudang A - Palet 4' },
      { id: 'PRD-008', sku: 'KMJ-CIT-99', name: 'Asam Sitrat (Citric Acid Monohydrate)', cas: '5949-29-1', category: 'Industri Teknis', unit: 'Zak 25kg', stock: 26, minStock: 10, buyPrice: 315000, sellPrice: 385000, expiry: '2028-06-25', hazard: 'Non-B3', location: 'Gudang A - Rak 5' },
      { id: 'PRD-009', sku: 'KMJ-H2O2-50', name: 'Hidrogen Peroksida (H2O2 50%)', cas: '7722-84-1', category: 'Industri Teknis', unit: 'Jerigen 35kg', stock: 5, minStock: 10, buyPrice: 310000, sellPrice: 390000, expiry: '2027-01-28', hazard: 'Korosif', location: 'Gudang B - Rak 2' },
      { id: 'PRD-010', sku: 'KMJ-URE-46', name: 'Urea Teknis Prilled', cas: '57-13-6', category: 'Pertanian & Pupuk', unit: 'Zak 50kg', stock: 34, minStock: 12, buyPrice: 410000, sellPrice: 485000, expiry: '2028-10-10', hazard: 'Non-B3', location: 'Gudang A - Palet 2' },
      { id: 'PRD-011', sku: 'KMJ-JASA-PP', name: 'Jasa Instalasi Pipa Kimia (HDPE / PVC / PP)', cas: 'JASA', category: 'Instalasi & Tangki Kimia', unit: 'Paket / Titik', stock: 99, minStock: 1, buyPrice: 750000, sellPrice: 1250000, expiry: '2030-12-31', hazard: 'Non-B3', location: 'Layanan Teknisi' },
      { id: 'PRD-012', sku: 'KMJ-JASA-TNK', name: 'Jasa Instalasi & Dudukan Profile Tank Kimia', cas: 'JASA', category: 'Instalasi & Tangki Kimia', unit: 'Unit', stock: 99, minStock: 1, buyPrice: 850000, sellPrice: 1500000, expiry: '2030-12-31', hazard: 'Non-B3', location: 'Layanan Teknisi' },
      { id: 'PRD-013', sku: 'KMJ-TNK-1000', name: 'Profile Tank Kimia HDPE 1.000 Liter', cas: 'TANGKI', category: 'Instalasi & Tangki Kimia', unit: 'Unit', stock: 6, minStock: 2, buyPrice: 2850000, sellPrice: 3650000, expiry: '2035-12-31', hazard: 'Non-B3', location: 'Area Tangki - Outdoor' },
      { id: 'PRD-014', sku: 'KMJ-TNK-2000', name: 'Profile Tank Kimia HDPE 2.000 Liter', cas: 'TANGKI', category: 'Instalasi & Tangki Kimia', unit: 'Unit', stock: 4, minStock: 2, buyPrice: 4900000, sellPrice: 6250000, expiry: '2035-12-31', hazard: 'Non-B3', location: 'Area Tangki - Outdoor' },
      { id: 'PRD-015', sku: 'KMJ-TNK-5000', name: 'Profile Tank Kimia HDPE 5.000 Liter', cas: 'TANGKI', category: 'Instalasi & Tangki Kimia', unit: 'Unit', stock: 2, minStock: 1, buyPrice: 11200000, sellPrice: 13800000, expiry: '2035-12-31', hazard: 'Non-B3', location: 'Area Tangki - Outdoor' }
    ],
    customers: [
      { id: 'CST-001', name: 'PT Surya Tirta Mandiri', pic: 'Budi Santoso', phone: '0813-2211-8890', city: 'Surabaya', address: 'Kawasan SIER Blok C-12', type: 'Industri / Pabrik' },
      { id: 'CST-002', name: 'CV Bersih Sejahtera Laundry', pic: 'Rina Kusuma', phone: '0856-4432-1199', city: 'Sidoarjo', address: 'Jl. Diponegoro No. 22', type: 'Laundry Industri' },
      { id: 'CST-003', name: 'PDAM Tirta Delta', pic: 'Hendra Wijaya', phone: '0812-8877-3321', city: 'Sidoarjo', address: 'Jl. Pahlawan No. 1', type: 'Pengolahan Air' },
      { id: 'CST-004', name: 'Toko Kimia Berkah Abadi', pic: 'Ahmad Fauzi', phone: '0821-7765-4410', city: 'Malang', address: 'Jl. Soekarno-Hatta No. 89', type: 'Reseller / Toko' },
      { id: 'CST-005', name: 'PT Logam Jaya Perkasa', pic: 'Dewi Lestari', phone: '0811-3344-5566', city: 'Gresik', address: 'Jl. Raya Manyar KM 14', type: 'Industri / Pabrik' }
    ],
    suppliers: [
      { id: 'SUP-001', name: 'PT Petrokimia Nusantara', pic: 'Irwan Hakim', phone: '031-5544-2211', city: 'Gresik', address: 'Kawasan Industri Gresik', specialty: 'Asam, Basa & Pupuk' },
      { id: 'SUP-002', name: 'PT Indo Solvent Sejati', pic: 'Siti Rahma', phone: '021-8899-3344', city: 'Bekasi', address: 'MM2100 Industrial Town', specialty: 'Pelarut Organik & IPA' },
      { id: 'SUP-003', name: 'CV Prima Water Tech', pic: 'Darmawan', phone: '031-7788-9900', city: 'Surabaya', address: 'Jl. Margomulyo Indah 10', specialty: 'PAC & Kaporit' }
    ],
    sales: [
      {
        id: 'INV-2026-001', date: '2026-12-28', dueDate: '2027-01-27', quoteNo: 'K001/MKJ/XII/26', poNumber: '-',
        customerId: 'CST-001', customerName: 'PT Surya Tirta Mandiri', status: 'Dikirim', includeTax: true,
        items: [
          { productId: 'PRD-002', name: 'Caustic Soda Flake (NaOH 98%)', unit: 'Zak 25kg', qty: 10, price: 430000 },
          { productId: 'PRD-001', name: 'Asam Klorida (HCl 32%)', unit: 'Jerigen 30L', qty: 8, price: 185000 }
        ],
        subtotal: 5780000, tax: 635800, total: 6415800, notes: 'Sertakan MSDS saat pengiriman'
      },
      {
        id: 'INV-2026-002', date: '2026-12-26', dueDate: '2027-01-25', quoteNo: '-', poNumber: '-',
        customerId: 'CST-003', customerName: 'PDAM Tirta Delta', status: 'Lunas', includeTax: true,
        items: [
          { productId: 'PRD-003', name: 'PAC (Poly Aluminium Chloride) Liquid', unit: 'Drum 250kg', qty: 4, price: 1550000 },
          { productId: 'PRD-004', name: 'Kaporit TCCA 90% Tablet', unit: 'Pail 50kg', qty: 3, price: 1720000 }
        ],
        subtotal: 11360000, tax: 1249600, total: 12609600, notes: 'Pengiriman pagi sebelum jam 10.00'
      },
      {
        id: 'INV-2026-003', date: '2026-12-24', dueDate: '2027-01-23', quoteNo: '-', poNumber: '-',
        customerId: 'CST-002', customerName: 'CV Bersih Sejahtera Laundry', status: 'Lunas', includeTax: false,
        items: [
          { productId: 'PRD-007', name: 'SLES / Texapon N70', unit: 'Drum 170kg', qty: 2, price: 4150000 },
          { productId: 'PRD-009', name: 'Hidrogen Peroksida (H2O2 50%)', unit: 'Jerigen 35kg', qty: 5, price: 390000 }
        ],
        subtotal: 10250000, tax: 0, total: 10250000, notes: 'Pelanggan tetap non-PKP'
      },
      {
        id: 'INV-2026-004', date: '2026-12-29', dueDate: '2027-01-12', quoteNo: '-', poNumber: 'PO-LJP-092',
        customerId: 'CST-005', customerName: 'PT Logam Jaya Perkasa', status: 'Menunggu Pembayaran', includeTax: true,
        items: [
          { productId: 'PRD-005', name: 'Isopropyl Alcohol (IPA 99%)', unit: 'Drum 160kg', qty: 2, price: 4450000 },
          { productId: 'PRD-006', name: 'Aseton (Acetone Teknis)', unit: 'Jerigen 20L', qty: 6, price: 475000 }
        ],
        subtotal: 11750000, tax: 1292500, total: 13042500, notes: 'Pembayaran tempo 14 hari'
      }
    ],
    shipments: [
      { id: 'SJ-2026-001', invoiceId: 'INV-2026-001', date: '2026-12-28', poNumber: '-', signatory: 'MUSTOFA', destination: 'Kawasan SIER Blok C-12, Surabaya', driver: 'Slamet Riyadi', vehicle: 'L 8821 AB (Pick Up Box)', status: 'Dalam Perjalanan', b3Note: 'Muatan Korosif — Wajib APAR & Sarung Tangan' },
      { id: 'SJ-2026-002', invoiceId: 'INV-2026-002', date: '2026-12-26', poNumber: '-', signatory: 'MUSTOFA', destination: 'Jl. Pahlawan No. 1, Sidoarjo', driver: 'Agus Setiawan', vehicle: 'W 9104 KL (Truk Engkel)', status: 'Terkirim', b3Note: 'Selesai serah terima dengan petugas gudang' }
    ],
    projects: [
      { id: 'PRJ-2026-001', name: 'Instalasi Jalur Pipa Asam HCl 32% - Area WTP', client: 'PT Surya Tirta Mandiri', location: 'Kawasan SIER Blok C-12, Surabaya', type: 'Instalasi Pipa Kimia', status: 'Dikerjakan', lead: 'Mandor Sukardi (Tim Pipa HDPE)', workers: 4, days: 6, dailyWage: 175000, materialCost: 8500000, contractValue: 18500000, startDate: '2026-12-26', targetDate: '2027-01-03', specs: 'Pipa HDPE PN10 Ø2", flange PP, ball valve tahan asam, uji tekan (hydrotest) 4 bar' },
      { id: 'PRJ-2026-002', name: 'Pengadaan & Dudukan Profile Tank Kimia 5.000L', client: 'PDAM Tirta Delta', location: 'Jl. Pahlawan No. 1, Sidoarjo', type: 'Profile Tank Kimia', status: 'Survei', lead: 'Mandor Wahyu (Tim Tangki)', workers: 5, days: 8, dailyWage: 185000, materialCost: 14200000, contractValue: 29500000, startDate: '2027-01-02', targetDate: '2027-01-12', specs: 'Profile tank HDPE 5.000L tahan bahan kimia, koneksi inlet/outlet flanged, level gauge & breather valve' },
      { id: 'PRJ-2026-003', name: 'Cor Beton Bund Wall & Coating Tahan Asam', client: 'PT Logam Jaya Perkasa', location: 'Jl. Raya Manyar KM 14, Gresik', type: 'Sipil & Dudukan Kimia', status: 'Uji Coba', lead: 'Mandor Slamet (Tim Sipil Kimia)', workers: 6, days: 10, dailyWage: 165000, materialCost: 11500000, contractValue: 32000000, startDate: '2026-12-18', targetDate: '2026-12-30', specs: 'Pondasi beton K-300 bertulang, bund wall penahan tumpahan 110% kapasitas tangki, epoxy coating tahan kimia' }
    ],
    journal: [
      { id: 'JU-2026-001', date: '2026-12-01', ref: 'MJL-001', desc: 'Setoran modal awal Mustofa Kimia Jaya', debit: '1-101', credit: '3-101', amount: 150000000, post: 'Modal kerja' },
      { id: 'JU-2026-002', date: '2026-12-03', ref: 'INV-ARM', desc: 'Pembelian peralatan kerja & armada operasional', debit: '1-201', credit: '1-101', amount: 45000000, post: 'Pengembangan' },
      { id: 'JU-2026-003', date: '2026-12-05', ref: 'PO-001', desc: 'Pembelian stok bahan kimia (tunai)', debit: '1-103', credit: '1-101', amount: 35000000, post: 'Modal kerja' },
      { id: 'JU-2026-004', date: '2026-12-08', ref: 'PO-002', desc: 'Pembelian stok bahan kimia (kredit pemasok)', debit: '1-103', credit: '2-101', amount: 18000000, post: 'Modal kerja' },
      { id: 'JU-2026-005', date: '2026-12-12', ref: 'INV-2026-002', desc: 'Penjualan kimia lunas ke PDAM Tirta Delta', debit: '1-101', credit: '4-101', amount: 12609600, post: 'Modal kerja' },
      { id: 'JU-2026-006', date: '2026-12-12', ref: 'HPP-002', desc: 'HPP penjualan ke PDAM Tirta Delta', debit: '5-101', credit: '1-103', amount: 9260000, post: 'Modal kerja' },
      { id: 'JU-2026-007', date: '2026-12-15', ref: 'INV-2026-004', desc: 'Penjualan kimia tempo ke PT Logam Jaya Perkasa', debit: '1-102', credit: '4-101', amount: 13042500, post: 'Modal kerja' },
      { id: 'JU-2026-008', date: '2026-12-20', ref: 'PRJ-001', desc: 'DP proyek instalasi pipa kimia & profile tank', debit: '1-101', credit: '4-102', amount: 15000000, post: 'Pengembangan' },
      { id: 'JU-2026-009', date: '2026-12-24', ref: 'OPR-12', desc: 'Bayar listrik, internet & transportasi gudang', debit: '5-201', credit: '1-101', amount: 2450000, post: 'Operasional' },
      { id: 'JU-2026-010', date: '2026-12-27', ref: 'GJ-12', desc: 'Pembayaran gaji admin & tenaga kerja sipil kimia', debit: '5-202', credit: '1-101', amount: 7500000, post: 'Gaji' }
    ],
    monthlyTrend: [
      { label: 'Jul', sales: 38500000, purchases: 29000000 },
      { label: 'Agu', sales: 42100000, purchases: 31500000 },
      { label: 'Sep', sales: 39800000, purchases: 28200000 },
      { label: 'Okt', sales: 46700000, purchases: 34000000 },
      { label: 'Nov', sales: 51200000, purchases: 37600000 },
      { label: 'Des', sales: 42317900, purchases: 36100000 }
    ],
    checkedDocs: {}
  };
}

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // Fallback ke default
  }
  return createDefaultData();
}

export function saveLocalState(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    // Abaikan jika storage penuh / diblokir
  }
}

export async function loadInitialState() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('app_state')
        .select('data')
        .eq('id', SUPABASE_STATE_ID)
        .maybeSingle();
      if (!error && data?.data) {
        saveLocalState(data.data);
        return { state: data.data, source: 'supabase' };
      }
    } catch (e) {
      console.warn('Supabase load fallback to localStorage:', e);
    }
  }
  return { state: loadLocalState(), source: 'local' };
}

export async function persistState(nextState) {
  saveLocalState(nextState);
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('app_state').upsert({
        id: SUPABASE_STATE_ID,
        data: nextState,
        updated_at: new Date().toISOString()
      });
    } catch (e) {
      console.warn('Supabase sync failed (saved locally):', e);
    }
  }
}
