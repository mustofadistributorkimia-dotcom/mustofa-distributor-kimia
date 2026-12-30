# MKJ Management System (Mustofa Kimia Jaya)

Aplikasi manajemen distributor bahan kimia, instalasi pipa kimia, profile tank, pekerjaan sipil kimia, keuangan, jurnal umum, neraca, serta SOP berbasis **Vite + React + Recharts + Lucide + Supabase**.

## Fitur Utama
- **Ringkasan (Dashboard)**: KPI nilai inventaris, penjualan, pesanan berjalan, peringatan stok menipis/kedaluwarsa, serta grafik tren penjualan & nilai stok (Recharts).
- **Stok & Produk Kimia**: Pencarian, filter kategori & bahaya B3, nomor CAS, mutasi stok cepat, dan ekspor CSV.
- **Penjualan & Faktur**: Pembuatan faktur baru (No. Penawaran, PO No., Jatuh Tempo, PPN 11%), otomatis mengurangi stok & membuat Surat Jalan, plus pratinjau cetak PDF format klasik berlogo.
- **Pelanggan & Supplier**: Direktori mitra industri lengkap dengan total transaksi per pelanggan.
- **Pengiriman & Surat Jalan**: Pengaturan driver, no. kendaraan, no. PO, penandatangan, dan cetak PDF Surat Jalan format klasik berlogo.
- **Proyek & Sipil Kimia**: Pengelolaan pekerjaan instalasi pipa kimia, profile tank HDPE, serta sipil & dudukan kimia lengkap dengan perhitungan upah tenaga kerja otomatis.
- **Keuangan, Jurnal Umum & Neraca**: Kalkulator rumus harga jual, 6 pos keuangan, aturan piutang, jadwal 9 laporan wajib, **Jurnal Umum double-entry**, **Neraca otomatis seimbang**, dan **Laporan Laba Rugi**.
- **SOP & Panduan**: 9 SOP Operasional, Kalkulator Reorder Point (ROP), contoh Kartu Stok, checklist 9 dokumen wajib gudang, SLA penjualan, dan 8 segmentasi pelanggan.
- **Upload Logo / Foto**: Klik logo di sidebar, header mobile, kop Faktur, kop Surat Jalan, atau menu Data & Pengaturan.

## Cara Menjalankan Lokal
1. Instal dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
3. (Opsional) Jalankan mode lokal langsung tanpa Supabase — aplikasi otomatis menyimpan data di `localStorage` browser sebagai cadangan.
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Build untuk produksi:
   ```bash
   npm run build
   ```

## Menghubungkan ke Supabase
1. Buat proyek baru di Supabase Dashboard.
2. Buka **SQL Editor**, tempel dan jalankan isi file `supabase/schema.sql`.
3. Isi `.env` dengan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari menu **Project Settings -> API**.
4. Restart `npm run dev`. Status koneksi Supabase akan tampil di menu **Data & Pengaturan**, dan setiap perubahan otomatis disinkronkan ke tabel `app_state` di Supabase sekaligus di-cache lokal.
