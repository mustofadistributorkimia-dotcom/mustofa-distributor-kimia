# Panduan Go-Live Operasional — Mustofa Kimia Jaya (MKJ)

Panduan singkat ini menjelaskan langkah mengaktifkan versi produksi **React + Vite + Supabase + GitHub Pages** dengan login & hak akses (`owner`, `gudang`, `sales`).

## 1. Setup Database & Storage di Supabase
1. Buka **Supabase Dashboard** → pilih project Anda.
2. Buka menu **SQL Editor → New query**.
3. Copy-paste seluruh isi file **`supabase/schema.sql`**, lalu klik **Run**.
   - Ini otomatis membuat tabel relasional (`products`, `stock_movements`, `partners`, `sales_invoices`, `sales_invoice_items`, `shipments`, `projects`, `journal_entries`, `audit_logs`, `document_counters`, `company_profile`, `user_roles`, `app_state`).
   - Sekaligus mengaktifkan **Row Level Security (RLS)** per peran dan bucket **Supabase Storage (`mkj-assets`)**.

## 2. Buat Akun Login Tim
1. Di Supabase, buka **Authentication → Users → Add user → Create new user**.
2. Buat akun masing-masing staf (misal: `owner@...`, `gudang@...`, `sales@...`).
3. Atur perannya lewat **SQL Editor**:
```sql
insert into public.user_roles (user_id, email, full_name, role)
select id, email, 'Mustofa (Owner)', 'owner'
from auth.users where email = 'owner@emailanda.com'
on conflict (user_id) do update set role = 'owner';
```
Ganti `'owner'` dengan `'gudang'` atau `'sales'` untuk akun staf.

## 3. Upload ke GitHub & Aktifkan GitHub Pages
1. Ekstrak **`mkj-management-system.zip`**.
2. Upload **semua isi folder** ke repo `mustofadistributorkimia-dotcom/MKJ-Management-System`.
   - **JANGAN** upload folder `node_modules` dan file `.env`.
3. Buka repo GitHub → **Settings → Secrets and variables → Actions → New repository secret**:
   - `VITE_SUPABASE_URL` → isi Project URL Supabase Anda.
   - `VITE_SUPABASE_ANON_KEY` → isi `anon` / `publishable` key Supabase Anda.
4. Buka **Settings → Pages → Build and deployment → Source** → pilih **GitHub Actions**.
5. Buka tab **Actions** → tunggu proses build selesai (ikon hijau ✅).
6. Buka situs Anda di: `https://mustofadistributorkimia-dotcom.github.io/MKJ-Management-System/`.

## 4. Persiapan Mulai Data Asli (Go-Live)
1. Login sebagai **Owner**.
2. Masuk menu **Data & Pengaturan**:
   - Upload logo resmi perusahaan (otomatis tersimpan ke Supabase Storage).
   - Klik **Kosongkan Data Demo (Mulai Asli)**.
3. Mulai input data asli secara berurutan:
   - **Pelanggan & Supplier**
   - **Stok & Produk** (stok awal gudang)
   - **Keuangan & Neraca** (modal awal & saldo kas/bank)
   - Setelah itu setiap pembuatan **Faktur**, **Pelunasan**, **Pembatalan**, dan **Mutasi Stok** akan tercatat otomatis ke **Kartu Stok**, **Jurnal Umum**, dan **Audit Log**.
