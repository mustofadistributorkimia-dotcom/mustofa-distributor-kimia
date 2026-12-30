import React, { useEffect, useState } from 'react';
import {
  FlaskConical, LayoutDashboard, Package, Receipt, Users, Truck,
  HardHat, Calculator, ClipboardCheck, ShieldCheck, Settings as SettingsIcon, Menu, X, Camera, Upload, Trash2, Printer, LogOut
} from 'lucide-react';
import { createDefaultData, loadInitialState, persistState } from './lib/data.js';
import { ROLES, canAccessTab, getCurrentSession, signOutUser } from './lib/auth.js';
import { uploadCompanyAsset } from './lib/storage.js';
import Modal from './components/Modal.jsx';
import ToastContainer from './components/Toast.jsx';
import { InvoiceDocument, SuratJalanDocument, triggerPrintHtml } from './components/PrintDocs.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Inventory from './pages/Inventory.jsx';
import Sales from './pages/Sales.jsx';
import Partners from './pages/Partners.jsx';
import Shipping from './pages/Shipping.jsx';
import Projects from './pages/Projects.jsx';
import Finance from './pages/Finance.jsx';
import SOP from './pages/SOP.jsx';
import AuditLog from './pages/AuditLog.jsx';
import Settings from './pages/Settings.jsx';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard, title: 'Ringkasan Operasional', sub: 'Pantau stok bahan kimia, penjualan, dan pengiriman hari ini' },
  { id: 'inventory', label: 'Stok & Produk', icon: Package, title: 'Stok & Produk Kimia', sub: 'Kelola inventaris, nomor CAS, batas minimum, dan klasifikasi bahaya' },
  { id: 'sales', label: 'Penjualan & Faktur', icon: Receipt, title: 'Penjualan & Faktur', sub: 'Buat faktur baru, hitung PPN 11%, dan cetak PDF' },
  { id: 'partners', label: 'Pelanggan & Supplier', icon: Users, title: 'Pelanggan & Supplier', sub: 'Direktori mitra industri dan pemasok bahan kimia' },
  { id: 'shipping', label: 'Pengiriman', icon: Truck, title: 'Pengiriman & Surat Jalan', sub: 'Lacak armada dan cetak Surat Jalan berlogo' },
  { id: 'projects', label: 'Proyek & Sipil', icon: HardHat, title: 'Proyek Instalasi, Profile Tank & Sipil Kimia', sub: 'Kelola tenaga kerja teknis, sipil, material, dan progres proyek' },
  { id: 'finance', label: 'Keuangan & Neraca', icon: Calculator, title: 'Keuangan, Jurnal Umum & Neraca', sub: 'Jurnal debit/kredit, neraca otomatis, laba rugi, dan kalkulator harga' },
  { id: 'sop', label: 'SOP & Panduan', icon: ClipboardCheck, title: 'SOP, Gudang & Standar Penjualan', sub: 'Prosedur operasional standar, kalkulator ROP, kartu stok, dan SLA' },
  { id: 'audit', label: 'Audit Log', icon: ShieldCheck, title: 'Audit Log Aktivitas', sub: 'Jejak lengkap siapa mengubah stok, faktur, pelunasan, dan pengaturan' },
  { id: 'settings', label: 'Data & Pengaturan', icon: SettingsIcon, title: 'Data & Pengaturan', sub: 'Profil perusahaan, logo, koneksi Supabase, dan backup data' }
];

export default function App() {
  const [state, setState] = useState(createDefaultData);
  const [dataSource, setDataSource] = useState('local');
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState('dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [previewInvoiceId, setPreviewInvoiceId] = useState(null);
  const [previewSJId, setPreviewSJId] = useState(null);
  const [showLogoModal, setShowLogoModal] = useState(false);

  useEffect(() => {
    Promise.all([loadInitialState(), getCurrentSession()]).then(([{ state: loaded, source }, sess]) => {
      setState(loaded);
      setDataSource(source);
      setSession(sess);
      setAuthReady(true);
    });
  }, []);

  const toast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  };

  const updateState = (next) => {
    setState(next);
    persistState(next);
  };

  const handleLogout = async () => {
    await signOutUser();
    setSession(null);
    setTab('dashboard');
    toast('Anda telah keluar dari sistem.', 'info');
  };

  if (!authReady) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white text-sm">Memuat MKJ Management System...</div>;
  }

  if (!session) {
    return (
      <>
        <Login
          company={state.company}
          onLogin={(sess) => {
            setSession(sess);
            setTab('dashboard');
            loadInitialState().then(({ state: loaded, source }) => {
              setState(loaded);
              setDataSource(source);
            });
            toast(`Selamat datang, ${sess.fullName}!`);
          }}
        />
        <ToastContainer toasts={toasts} />
      </>
    );
  }

  const allowedNav = NAV_ITEMS.filter((item) => canAccessTab(session.role, item.id));
  const activeTab = canAccessTab(session.role, tab) ? tab : allowedNav[0]?.id || 'dashboard';
  const currentMeta = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];
  const roleInfo = ROLES[session.role] || ROLES.sales;

  const lowCount = state.products.filter((p) => p.stock <= p.minStock).length;
  const activeShip = state.shipments.filter((s) => s.status !== 'Terkirim').length;

  const previewSale = previewInvoiceId ? state.sales.find((s) => s.id === previewInvoiceId) : null;
  const previewSJ = previewSJId ? state.shipments.find((s) => s.id === previewSJId) : null;

  const handleUploadLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadCompanyAsset(
      file,
      'logos',
      (url, src) => {
        updateState({ ...state, company: { ...state.company, logoDataUrl: url } });
        toast(src === 'supabase-storage' ? 'Logo disimpan ke Supabase Storage.' : 'Logo perusahaan berhasil diperbarui.');
      },
      (err) => toast(err, 'error')
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2.5">
          <button onClick={() => setShowLogoModal(true)} className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center overflow-hidden">
            {state.company.logoDataUrl ? <img src={state.company.logoDataUrl} alt="Logo" className="w-full h-full object-contain bg-white" /> : <FlaskConical className="w-5 h-5" />}
          </button>
          <div>
            <div className="font-bold text-sm leading-tight">{state.company.name}</div>
            <div className="text-[11px] text-teal-300 leading-tight">{roleInfo.label}</div>
          </div>
        </div>
        <button onClick={() => setMobileMenu(true)} className="p-2 rounded-lg hover:bg-slate-800"><Menu className="w-5 h-5" /></button>
      </header>

      {mobileMenu && <div onClick={() => setMobileMenu(false)} className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" />}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-slate-900 text-slate-300 flex flex-col z-50 transform ${mobileMenu ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-200 shrink-0`}>
        <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setShowLogoModal(true)} title="Klik untuk ganti logo" className="group relative w-11 h-11 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white shrink-0 overflow-hidden">
              {state.company.logoDataUrl ? <img src={state.company.logoDataUrl} alt="Logo" className="w-full h-full object-contain bg-white" /> : <FlaskConical className="w-6 h-6" />}
              <span className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition"><Camera className="w-4 h-4" /></span>
            </button>
            <div className="min-w-0">
              <h1 className="text-white font-bold text-sm truncate">{state.company.name}</h1>
              <p className="text-[11px] text-teal-300 truncate">{state.company.city}</p>
            </div>
          </div>
          <button onClick={() => setMobileMenu(false)} className="lg:hidden p-1 text-slate-400"><X className="w-5 h-5" /></button>
        </div>

        <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto scrollbar-thin">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => { setTab(item.id); setMobileMenu(false); }}
                className={`nav-item ${activeTab === item.id ? 'active' : ''} w-full flex items-center gap-3 px-3 py-2.5 rounded-r-lg text-sm font-medium hover:bg-slate-800/70 hover:text-white`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.id === 'inventory' && lowCount > 0 && <span className="ml-auto bg-amber-500/20 text-amber-300 text-[11px] font-semibold px-2 py-0.5 rounded-full">{lowCount}</span>}
                {item.id === 'shipping' && activeShip > 0 && <span className="ml-auto bg-sky-500/20 text-sky-300 text-[11px] font-semibold px-2 py-0.5 rounded-full">{activeShip}</span>}
              </button>
            );
          })}
        </nav>

        {/* Active User & Logout */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          <div className="bg-slate-800/70 rounded-xl p-3">
            <div className="text-xs font-bold text-white truncate">{session.fullName}</div>
            <div className="text-[11px] text-slate-400 truncate">{session.email}</div>
            <span className={`inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${roleInfo.badge}`}>{roleInfo.label}</span>
          </div>
          <button onClick={handleLogout} className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition">
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">{currentMeta.title}</h2>
          <p className="text-xs sm:text-sm text-slate-500">{currentMeta.sub}</p>
        </div>
        <div className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && <Dashboard state={state} onNavigate={(t) => canAccessTab(session.role, t) && setTab(t)} onPreviewInvoice={(id) => canAccessTab(session.role, 'sales') && setPreviewInvoiceId(id)} />}
          {activeTab === 'inventory' && <Inventory state={state} updateState={updateState} toast={toast} session={session} />}
          {activeTab === 'sales' && <Sales state={state} updateState={updateState} toast={toast} session={session} onPreviewInvoice={setPreviewInvoiceId} />}
          {activeTab === 'partners' && <Partners state={state} updateState={updateState} toast={toast} />}
          {activeTab === 'shipping' && <Shipping state={state} updateState={updateState} toast={toast} onPreviewSJ={setPreviewSJId} />}
          {activeTab === 'projects' && <Projects state={state} updateState={updateState} toast={toast} />}
          {activeTab === 'finance' && <Finance state={state} updateState={updateState} toast={toast} />}
          {activeTab === 'sop' && <SOP state={state} updateState={updateState} />}
          {activeTab === 'audit' && <AuditLog state={state} toast={toast} />}
          {activeTab === 'settings' && <Settings state={state} updateState={updateState} toast={toast} dataSource={dataSource} session={session} />}
        </div>
      </main>

      {/* Print Preview: Faktur */}
      <Modal
        open={Boolean(previewSale)}
        title={`Cetak Faktur ${previewSale?.id || ''}`}
        onClose={() => setPreviewInvoiceId(null)}
        maxWidth="max-w-4xl"
        footer={
          <>
            <button onClick={() => setPreviewInvoiceId(null)} className="px-4 py-2 text-sm bg-slate-100 rounded-full">Tutup</button>
            <button onClick={() => triggerPrintHtml('invoice-print-doc')} className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-bold text-white bg-blue-900 hover:bg-blue-950 rounded-full">
              <Printer className="w-4 h-4" /> Cetak / Simpan PDF
            </button>
          </>
        }
      >
        {previewSale && (
          <InvoiceDocument
            sale={previewSale}
            company={state.company}
            shipment={state.shipments.find((sh) => sh.invoiceId === previewSale.id)}
            onClickLogo={() => setShowLogoModal(true)}
          />
        )}
      </Modal>

      {/* Print Preview: Surat Jalan */}
      <Modal
        open={Boolean(previewSJ)}
        title={`Cetak Surat Jalan ${previewSJ?.id || ''}`}
        onClose={() => setPreviewSJId(null)}
        maxWidth="max-w-4xl"
        footer={
          <>
            <button onClick={() => setPreviewSJId(null)} className="px-4 py-2 text-sm bg-slate-100 rounded-full">Tutup</button>
            <button onClick={() => triggerPrintHtml('sj-print-doc')} className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-bold text-white bg-blue-900 hover:bg-blue-950 rounded-full">
              <Printer className="w-4 h-4" /> Cetak / Simpan PDF
            </button>
          </>
        }
      >
        {previewSJ && (
          <SuratJalanDocument
            shipment={previewSJ}
            sale={state.sales.find((s) => s.id === previewSJ.invoiceId)}
            company={state.company}
            products={state.products}
            onClickLogo={() => setShowLogoModal(true)}
          />
        )}
      </Modal>

      {/* Logo Upload Modal */}
      <Modal open={showLogoModal} title="Unggah Logo / Foto Perusahaan" onClose={() => setShowLogoModal(false)} maxWidth="max-w-md">
        <div className="space-y-4 text-center">
          <div className="w-28 h-28 mx-auto rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden">
            {state.company.logoDataUrl ? (
              <img src={state.company.logoDataUrl} alt="Preview Logo" className="w-full h-full object-contain bg-white" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white"><FlaskConical className="w-12 h-12" /></div>
            )}
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-2">
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-600 rounded-xl cursor-pointer">
              <Upload className="w-4 h-4" /> Pilih Foto / Gambar Logo
              <input type="file" accept="image/*" onChange={handleUploadLogo} className="hidden" />
            </label>
            {state.company.logoDataUrl && (
              <button onClick={() => { updateState({ ...state, company: { ...state.company, logoDataUrl: '' } }); toast('Logo dihapus.', 'info'); }} className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
                <Trash2 className="w-4 h-4" /> Hapus Logo
              </button>
            )}
          </div>
        </div>
      </Modal>

      <ToastContainer toasts={toasts} />
      <div id="print-area" className="hidden" />
    </div>
  );
}
