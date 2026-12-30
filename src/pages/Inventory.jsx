import React, { useState } from 'react';
import { Search, Plus, Download, ArrowUpDown, Pencil, Trash2, History } from 'lucide-react';
import { CATEGORIES, HAZARD_LEVELS } from '../lib/data.js';
import { daysUntil, downloadBlob, formatDate, formatRp, generateId, getStockStatus } from '../lib/format.js';
import { appendAuditLog, applyStockMovement } from '../lib/ops.js';
import Modal from '../components/Modal.jsx';

export default function Inventory({ state, updateState, toast, session }) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Semua');
  const [stockFilter, setStockFilter] = useState('Semua');
  const [editing, setEditing] = useState(null);
  const [adjusting, setAdjusting] = useState(null);
  const [adjType, setAdjType] = useState('in');
  const [adjQty, setAdjQty] = useState(5);
  const [adjNote, setAdjNote] = useState('');
  const [adjRef, setAdjRef] = useState('');
  const [historyProduct, setHistoryProduct] = useState(null);

  const filtered = state.products.filter((p) => {
    const q = search.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.cas || '').toLowerCase().includes(q);
    const matchCat = catFilter === 'Semua' || p.category === catFilter;
    const matchSt = stockFilter === 'Semua' || getStockStatus(p).label === stockFilter;
    return matchQ && matchCat && matchSt;
  });

  const exportCSV = () => {
    const headers = ['ID', 'SKU', 'Nama Produk', 'CAS No', 'Kategori', 'Satuan', 'Stok', 'Min Stok', 'Harga Beli', 'Harga Jual', 'Kedaluwarsa', 'Bahaya', 'Lokasi'];
    const rows = state.products.map((p) =>
      [p.id, p.sku, `"${String(p.name).replace(/"/g, '""')}"`, p.cas, p.category, p.unit, p.stock, p.minStock, p.buyPrice, p.sellPrice, p.expiry, p.hazard, `"${String(p.location || '').replace(/"/g, '""')}"`].join(',')
    );
    downloadBlob([headers.join(','), ...rows].join('\n'), 'stok_mustofa_kimia_jaya.csv', 'text/csv;charset=utf-8;');
    toast('Data stok diekspor ke CSV.');
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const obj = {
      id: editing.id || generateId('PRD', state.products),
      name: fd.get('name').trim(),
      sku: fd.get('sku').trim(),
      cas: fd.get('cas').trim(),
      category: fd.get('category'),
      hazard: fd.get('hazard'),
      unit: fd.get('unit').trim(),
      location: fd.get('location').trim(),
      stock: Math.max(0, parseInt(fd.get('stock'), 10) || 0),
      minStock: Math.max(0, parseInt(fd.get('minStock'), 10) || 0),
      buyPrice: Math.max(0, parseInt(fd.get('buyPrice'), 10) || 0),
      sellPrice: Math.max(0, parseInt(fd.get('sellPrice'), 10) || 0),
      expiry: fd.get('expiry')
    };
    const nextProducts = editing.id
      ? state.products.map((p) => (p.id === editing.id ? obj : p))
      : [obj, ...state.products];
    const nextAudits = appendAuditLog(state, session, {
      module: 'Gudang & Stok',
      action: editing.id ? 'EDIT_PRODUK' : 'TAMBAH_PRODUK',
      summary: `${editing.id ? 'Memperbarui' : 'Menambahkan'} produk "${obj.name}" (${obj.sku}), stok ${obj.stock} ${obj.unit}`
    });
    updateState({ ...state, products: nextProducts, auditLogs: nextAudits });
    toast(editing.id ? `Produk "${obj.name}" diperbarui.` : `Produk "${obj.name}" ditambahkan.`);
    setEditing(null);
  };

  const handleAdjustStock = () => {
    if (!adjusting) return;
    const res = applyStockMovement(state, session, {
      productId: adjusting.id,
      type: adjType,
      qty: parseInt(adjQty, 10) || 0,
      refNo: adjRef.trim() || '-',
      note: adjNote.trim()
    });
    if (res.error) {
      toast(res.error, 'error');
      return;
    }
    updateState(res.state);
    toast(`Kartu stok ${adjusting.name} diperbarui (${adjType === 'in' ? '+' : '-'}${adjQty} ${adjusting.unit}).`);
    setAdjusting(null);
    setAdjNote('');
    setAdjRef('');
  };

  const handleDelete = (p) => {
    const nextAudits = appendAuditLog(state, session, {
      module: 'Gudang & Stok',
      action: 'HAPUS_PRODUK',
      summary: `Menghapus produk "${p.name}" (${p.sku})`
    });
    updateState({ ...state, products: state.products.filter((x) => x.id !== p.id), auditLogs: nextAudits });
    toast(`Produk "${p.name}" dihapus.`, 'info');
  };

  const productHistory = historyProduct
    ? (state.stockMovements || []).filter((m) => m.productId === historyProduct.id)
    : [];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk, SKU, atau CAS..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
            />
          </div>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white">
            <option value="Semua">Semua Kategori</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white">
            <option value="Semua">Semua Status Stok</option>
            <option value="Aman">Aman</option>
            <option value="Menipis">Menipis</option>
            <option value="Kritis">Kritis</option>
          </select>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={exportCSV} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg">
            <Download className="w-4 h-4" /> CSV
          </button>
          <button onClick={() => setEditing({})} className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg">
            <Plus className="w-4 h-4" /> Tambah Produk
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">Produk & CAS No.</th>
                <th className="px-4 py-3 font-semibold">Kategori / Lokasi</th>
                <th className="px-4 py-3 font-semibold">Bahaya</th>
                <th className="px-4 py-3 font-semibold">Stok</th>
                <th className="px-4 py-3 font-semibold">Harga Jual</th>
                <th className="px-4 py-3 font-semibold">Kedaluwarsa</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-400">Belum ada produk atau tidak sesuai filter.</td></tr>
              )}
              {filtered.map((p) => {
                const st = getStockStatus(p);
                const dExp = daysUntil(p.expiry);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{p.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{p.sku} • CAS: {p.cas || '-'} • {p.unit}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="text-xs font-medium text-slate-700">{p.category}</div>
                      <div className="text-[11px] text-slate-400">{p.location || '-'}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${HAZARD_LEVELS[p.hazard] || HAZARD_LEVELS['Non-B3']}`}>{p.hazard}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{p.stock}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${st.cls}`}>{st.label}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">Min: {p.minStock}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{formatRp(p.sellPrice)}</div>
                      <div className="text-[11px] text-slate-400">Beli: {formatRp(p.buyPrice)}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className={`text-xs font-medium ${dExp <= 60 ? 'text-rose-600 font-semibold' : 'text-slate-700'}`}>{formatDate(p.expiry)}</div>
                      <div className="text-[11px] text-slate-400">{dExp <= 0 ? 'Lewat!' : `${dExp} hr lagi`}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button onClick={() => setHistoryProduct(p)} className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50" title="Kartu Stok"><History className="w-4 h-4" /></button>
                        <button onClick={() => { setAdjusting(p); setAdjType('in'); setAdjQty(5); setAdjNote(''); setAdjRef(''); }} className="p-1.5 rounded-lg text-teal-600 hover:bg-teal-50" title="Catat Mutasi Stok"><ArrowUpDown className="w-4 h-4" /></button>
                        <button onClick={() => setEditing(p)} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100" title="Edit"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(p)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="Hapus"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Produk */}
      <Modal open={Boolean(editing)} title={editing?.id ? 'Edit Produk Kimia' : 'Tambah Produk Kimia Baru'} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Bahan Kimia / Jasa *</label>
              <input name="name" required defaultValue={editing.name || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kode SKU *</label>
              <input name="sku" required defaultValue={editing.sku || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">CAS Number</label>
              <input name="cas" defaultValue={editing.cas || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <select name="category" defaultValue={editing.category || CATEGORIES[0]} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Klasifikasi Bahaya</label>
              <select name="hazard" defaultValue={editing.hazard || 'Non-B3'} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                {Object.keys(HAZARD_LEVELS).map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kemasan / Satuan *</label>
              <input name="unit" required defaultValue={editing.unit || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lokasi Rak / Gudang</label>
              <input name="location" defaultValue={editing.location || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Stok Saat Ini *</label>
              <input name="stock" type="number" min="0" required defaultValue={editing.stock ?? 0} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Batas Minimum Stok *</label>
              <input name="minStock" type="number" min="0" required defaultValue={editing.minStock ?? 5} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Harga Beli (Rp) *</label>
              <input name="buyPrice" type="number" min="0" required defaultValue={editing.buyPrice ?? 0} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Harga Jual (Rp) *</label>
              <input name="sellPrice" type="number" min="0" required defaultValue={editing.sellPrice ?? 0} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Kedaluwarsa</label>
              <input name="expiry" type="date" defaultValue={editing.expiry || '2028-12-31'} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm font-medium bg-slate-100 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg">Simpan</button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Mutasi Stok (Anti-Minus + Kartu Stok) */}
      <Modal open={Boolean(adjusting)} title="Mutasi & Kartu Stok" onClose={() => setAdjusting(null)} maxWidth="max-w-md">
        {adjusting && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-900 text-sm">{adjusting.name}</div>
              <div className="text-xs text-slate-500 mt-0.5">Stok saat ini: <strong>{adjusting.stock} {adjusting.unit}</strong></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Mutasi</label>
                <select value={adjType} onChange={(e) => setAdjType(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                  <option value="in">Stok Masuk (+)</option>
                  <option value="out">Stok Keluar (-)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah</label>
                <input type="number" min="1" value={adjQty} onChange={(e) => setAdjQty(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">No. Referensi (PO / SJ / Opname)</label>
              <input value={adjRef} onChange={(e) => setAdjRef(e.target.value)} placeholder="Mis: PO-2026-014" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan</label>
              <input value={adjNote} onChange={(e) => setAdjNote(e.target.value)} placeholder="Mis: Barang datang dari supplier" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setAdjusting(null)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Batal</button>
              <button onClick={handleAdjustStock} className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg">Simpan Mutasi</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Kartu Stok Produk */}
      <Modal open={Boolean(historyProduct)} title={`Kartu Stok — ${historyProduct?.name || ''}`} onClose={() => setHistoryProduct(null)} maxWidth="max-w-2xl">
        {historyProduct && (
          <div className="space-y-3">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
              <div><span className="text-slate-500">SKU:</span> <strong>{historyProduct.sku}</strong></div>
              <div><span className="text-slate-500">Stok Akhir:</span> <strong className="text-teal-700">{historyProduct.stock} {historyProduct.unit}</strong></div>
            </div>
            {productHistory.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Belum ada riwayat mutasi untuk produk ini. Mutasi otomatis tercatat saat ada penyesuaian stok, faktur penjualan, atau pembatalan faktur.
              </div>
            ) : (
              <div className="overflow-x-auto max-h-80">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 sticky top-0">
                    <tr>
                      <th className="px-3 py-2">Tanggal</th>
                      <th className="px-3 py-2">Jenis</th>
                      <th className="px-3 py-2 text-right">Qty</th>
                      <th className="px-3 py-2 text-right">Saldo</th>
                      <th className="px-3 py-2">Ref / Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {productHistory.map((m) => (
                      <tr key={m.id}>
                        <td className="px-3 py-2 whitespace-nowrap text-slate-500">{new Date(m.date).toLocaleDateString('id-ID')}</td>
                        <td className="px-3 py-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${m.type === 'in' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                            {m.type === 'in' ? 'Masuk' : m.type === 'out' ? 'Keluar' : 'Opname'}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right font-semibold">{m.type === 'in' ? '+' : '-'}{m.qty}</td>
                        <td className="px-3 py-2 text-right font-bold">{m.balanceAfter}</td>
                        <td className="px-3 py-2 text-slate-600">{m.refNo} — {m.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
