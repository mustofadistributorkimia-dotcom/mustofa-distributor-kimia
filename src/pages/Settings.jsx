import React, { useState } from 'react';
import { Upload, Trash2, Download, RotateCcw, Database, FlaskConical, Eraser } from 'lucide-react';
import { createDefaultData } from '../lib/data.js';
import { downloadBlob } from '../lib/format.js';
import { appendAuditLog, createEmptyOperationalState } from '../lib/ops.js';
import { uploadCompanyAsset } from '../lib/storage.js';
import { isSupabaseConfigured } from '../lib/supabase.js';
import Modal from '../components/Modal.jsx';

export default function Settings({ state, updateState, toast, dataSource, session }) {
  const c = state.company;
  const [confirmMode, setConfirmMode] = useState(null); // 'empty' | 'demo'

  const handleSaveCompany = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const nextAudits = appendAuditLog(state, session, {
      module: 'Pengaturan',
      action: 'EDIT_PROFIL',
      summary: 'Memperbarui profil perusahaan & informasi kop dokumen.'
    });
    updateState({
      ...state,
      company: {
        ...c,
        name: fd.get('name').trim(),
        tagline: fd.get('tagline').trim(),
        address: fd.get('address').trim(),
        city: fd.get('city').trim(),
        phone: fd.get('phone').trim(),
        email: fd.get('email').trim(),
        bank: fd.get('bank').trim(),
        npwp: fd.get('npwp').trim(),
        signatory: fd.get('signatory').trim() || 'MUSTOFA',
        taxRate: Math.max(0, Math.min(20, parseFloat(fd.get('taxRate')) || 0))
      },
      auditLogs: nextAudits
    });
    toast('Profil perusahaan berhasil disimpan.');
  };

  const handleUploadLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadCompanyAsset(
      file,
      'logos',
      (url, src) => {
        const nextAudits = appendAuditLog(state, session, {
          module: 'Pengaturan',
          action: 'UPLOAD_LOGO',
          summary: `Mengunggah logo perusahaan (${src}).`
        });
        updateState({ ...state, company: { ...c, logoDataUrl: url }, auditLogs: nextAudits });
        toast(src === 'supabase-storage' ? 'Logo berhasil diunggah ke Supabase Storage.' : 'Logo perusahaan berhasil diperbarui.');
      },
      (err) => toast(err, 'error')
    );
  };

  const handleConfirmReset = () => {
    if (confirmMode === 'empty') {
      updateState(createEmptyOperationalState(c));
      toast('Data demo dikosongkan. Sistem siap diisi data operasional asli!', 'success');
    } else if (confirmMode === 'demo') {
      updateState(createDefaultData());
      toast('Data dikembalikan ke contoh awal.', 'info');
    }
    setConfirmMode(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-20 h-20 rounded-xl border bg-white flex items-center justify-center overflow-hidden shrink-0">
            {c.logoDataUrl ? (
              <img src={c.logoDataUrl} alt="Logo" className="w-full h-full object-contain" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white"><FlaskConical className="w-8 h-8" /></div>
            )}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <div className="text-sm font-bold">Logo & Foto Perusahaan</div>
            <div className="text-xs text-slate-500">Tampil otomatis di sidebar, header mobile, kop Faktur & Surat Jalan. Disimpan ke Supabase Storage saat online.</div>
            <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload Foto / Logo
                <input type="file" accept="image/*" onChange={handleUploadLogo} className="hidden" />
              </label>
              {c.logoDataUrl && (
                <button onClick={() => updateState({ ...state, company: { ...c, logoDataUrl: '' } })} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveCompany} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-xs font-semibold mb-1">Nama Perusahaan</label><input name="name" defaultValue={c.name} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">Tagline</label><input name="tagline" defaultValue={c.tagline} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div className="sm:col-span-2"><label className="block text-xs font-semibold mb-1">Alamat</label><input name="address" defaultValue={c.address} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">Kota</label><input name="city" defaultValue={c.city} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">No. Telepon / HP</label><input name="phone" defaultValue={c.phone} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">Email</label><input name="email" defaultValue={c.email} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">Tarif PPN (%)</label><input name="taxRate" type="number" defaultValue={c.taxRate} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">Penandatangan Default</label><input name="signatory" defaultValue={c.signatory || 'MUSTOFA'} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">NPWP</label><input name="npwp" defaultValue={c.npwp} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div className="sm:col-span-2"><label className="block text-xs font-semibold mb-1">Rekening Bank</label><input name="bank" defaultValue={c.bank} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div className="sm:col-span-2 pt-2"><button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-600 rounded-lg">Simpan Profil</button></div>
        </form>
      </div>

      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm"><Database className="w-4 h-4 text-teal-600" /> Status Supabase</div>
          <div className={`px-3 py-2 rounded-xl text-xs font-semibold border ${isSupabaseConfigured ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
            {isSupabaseConfigured ? `Terhubung (${dataSource})` : 'Mode Lokal (localStorage) — Isi .env untuk Supabase'}
          </div>
          <p className="text-[11px] text-slate-500">Jalankan <code>supabase/schema.sql</code> di Supabase SQL Editor lalu isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> pada GitHub Secrets atau file <code>.env</code>.</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-sm">Backup & Persiapan Go-Live</h3>
          <button onClick={() => { downloadBlob(JSON.stringify(state, null, 2), `backup_mkj_${new Date().toISOString().slice(0, 10)}.json`, 'application/json'); toast('Backup JSON diunduh.'); }} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg">
            <Download className="w-4 h-4" /> Unduh Backup Lengkap (JSON)
          </button>
          <button onClick={() => setConfirmMode('empty')} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
            <Eraser className="w-4 h-4" /> Kosongkan Data Demo (Mulai Asli)
          </button>
          <button onClick={() => setConfirmMode('demo')} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg">
            <RotateCcw className="w-4 h-4" /> Reset ke Data Contoh Awal
          </button>
        </div>
      </div>

      <Modal
        open={Boolean(confirmMode)}
        title={confirmMode === 'empty' ? 'Kosongkan Data Demo?' : 'Reset ke Data Contoh?'}
        onClose={() => setConfirmMode(null)}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            {confirmMode === 'empty'
              ? 'Semua transaksi demo (produk, pelanggan, faktur, surat jalan, proyek, jurnal, kartu stok) akan dikosongkan. Profil perusahaan & logo Anda tetap tersimpan. Disarankan unduh Backup JSON dulu.'
              : 'Semua perubahan Anda akan diganti kembali dengan data contoh awal Mustofa Kimia Jaya.'}
          </p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setConfirmMode(null)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Batal</button>
            <button onClick={handleConfirmReset} className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg">
              Ya, Lanjutkan
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
