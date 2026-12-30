import React, { useState } from 'react';
import { Search, FilePlus, Printer, Ban, Plus, X, CheckCircle2 } from 'lucide-react';
import { STATUS_STYLES } from '../lib/data.js';
import { formatDate, formatRp } from '../lib/format.js';
import { appendAuditLog, appendJournalEntries, applyStockMovement, nextDocumentNumber } from '../lib/ops.js';
import Modal from '../components/Modal.jsx';

export default function Sales({ state, updateState, toast, session, onPreviewInvoice }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [showNew, setShowNew] = useState(false);
  const [canceling, setCanceling] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [customerId, setCustomerId] = useState(state.customers[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [quoteNo, setQuoteNo] = useState('');
  const [poNumber, setPoNumber] = useState('');
  const [includeTax, setIncludeTax] = useState(true);
  const [notes, setNotes] = useState('');
  const [draftItems, setDraftItems] = useState([{ productId: state.products[0]?.id || '', qty: 1 }]);

  const filtered = state.sales.filter((s) => {
    const q = search.toLowerCase();
    const matchQ = !q || s.id.toLowerCase().includes(q) || s.customerName.toLowerCase().includes(q);
    const matchSt = statusFilter === 'Semua' || s.status === statusFilter;
    return matchQ && matchSt;
  });

  const subtotalDraft = draftItems.reduce((acc, it) => {
    const p = state.products.find((x) => x.id === it.productId);
    return acc + (p ? p.sellPrice * it.qty : 0);
  }, 0);
  const taxDraft = includeTax ? Math.round(subtotalDraft * ((state.company.taxRate || 0) / 100)) : 0;

  const handleCreateSale = () => {
    const cust = state.customers.find((c) => c.id === customerId) || state.customers[0];
    if (!cust) {
      toast('Tambahkan pelanggan terlebih dahulu.', 'error');
      return;
    }
    if (!state.products.length) {
      toast('Tambahkan produk terlebih dahulu.', 'error');
      return;
    }

    const items = draftItems.map((it) => {
      const p = state.products.find((x) => x.id === it.productId);
      return {
        productId: p.id,
        name: p.name,
        unit: p.unit,
        qty: it.qty,
        price: p.sellPrice,
        buyPrice: p.buyPrice || 0
      };
    });

    // 1. Atomic sequential document numbers (INV & SJ)
    const invSeq = nextDocumentNumber(state, 'INV', state.sales);
    const sjSeq = nextDocumentNumber({ ...state, docCounters: invSeq.docCounters }, 'SJ', state.shipments);
    let workingState = { ...state, docCounters: sjSeq.docCounters };

    // 2. Apply anti-negative stock movements for every line item
    for (const item of items) {
      const mv = applyStockMovement(workingState, session, {
        productId: item.productId,
        type: 'out',
        qty: item.qty,
        refNo: invSeq.number,
        note: `Penjualan ke ${cust.name}`
      });
      if (mv.error) {
        toast(mv.error, 'error');
        return;
      }
      workingState = mv.state;
    }

    const newSale = {
      id: invSeq.number,
      date,
      dueDate,
      quoteNo: quoteNo.trim() || '-',
      poNumber: poNumber.trim() || '-',
      customerId: cust.id,
      customerName: cust.name,
      status: 'Menunggu Pembayaran',
      includeTax,
      items,
      subtotal: subtotalDraft,
      tax: taxDraft,
      total: subtotalDraft + taxDraft,
      notes: notes.trim()
    };

    const newShip = {
      id: sjSeq.number,
      invoiceId: invSeq.number,
      date,
      poNumber: poNumber.trim() || '-',
      signatory: state.company.signatory || 'MUSTOFA',
      destination: `${cust.address}, ${cust.city}`,
      driver: 'Belum Ditugaskan',
      vehicle: 'Menunggu Jadwal',
      status: 'Siap Kirim',
      b3Note: 'Periksa label bahaya & MSDS sebelum berangkat'
    };

    // 3. Auto-post double-entry journal entries (Piutang vs Pendapatan + PPN + HPP)
    const cogsTotal = items.reduce((acc, it) => acc + it.qty * (it.buyPrice || 0), 0);
    const jEntries = [
      {
        date,
        ref: invSeq.number,
        desc: `Penjualan tempo ke ${cust.name}`,
        debit: '1-102',
        credit: '4-101',
        amount: subtotalDraft,
        post: 'Modal kerja'
      }
    ];
    if (taxDraft > 0) {
      jEntries.push({
        date,
        ref: invSeq.number,
        desc: `PPN Keluaran ${state.company.taxRate}% atas ${invSeq.number}`,
        debit: '1-102',
        credit: '2-102',
        amount: taxDraft,
        post: 'Pajak'
      });
    }
    if (cogsTotal > 0) {
      jEntries.push({
        date,
        ref: `HPP-${invSeq.number}`,
        desc: `HPP penjualan ${invSeq.number} (${cust.name})`,
        debit: '5-101',
        credit: '1-103',
        amount: cogsTotal,
        post: 'Modal kerja'
      });
    }
    const jRes = appendJournalEntries(workingState, jEntries);
    workingState = {
      ...workingState,
      sales: [newSale, ...workingState.sales],
      shipments: [newShip, ...workingState.shipments],
      journal: jRes.journal,
      docCounters: jRes.docCounters,
      auditLogs: appendAuditLog(workingState, session, {
        module: 'Penjualan & Faktur',
        action: 'BUAT_FAKTUR',
        summary: `Membuat faktur ${invSeq.number} ke ${cust.name} senilai ${formatRp(newSale.total)} (jurnal & kartu stok otomatis)`
      })
    };

    updateState(workingState);
    setShowNew(false);
    setQuoteNo('');
    setPoNumber('');
    setNotes('');
    toast(`Faktur ${invSeq.number} dibuat. Stok, Surat Jalan & Jurnal otomatis tercatat!`);
  };

  const handleMarkPaid = (sale) => {
    if (sale.status === 'Lunas' || sale.status === 'Dibatalkan') return;
    const jRes = appendJournalEntries(state, [
      {
        date: new Date().toISOString().slice(0, 10),
        ref: `BYR-${sale.id}`,
        desc: `Pelunasan piutang ${sale.id} (${sale.customerName})`,
        debit: '1-101',
        credit: '1-102',
        amount: sale.total,
        post: 'Modal kerja'
      }
    ]);
    updateState({
      ...state,
      sales: state.sales.map((x) => (x.id === sale.id ? { ...x, status: 'Lunas', paidAt: new Date().toISOString() } : x)),
      journal: jRes.journal,
      docCounters: jRes.docCounters,
      auditLogs: appendAuditLog(state, session, {
        module: 'Penjualan & Faktur',
        action: 'CATAT_LUNAS',
        summary: `Melunasi faktur ${sale.id} (${sale.customerName}) sebesar ${formatRp(sale.total)} → Kas & Bank bertambah`
      })
    });
    toast(`Faktur ${sale.id} lunas! Jurnal Kas & Bank otomatis tercatat.`);
  };

  const handleConfirmCancel = () => {
    if (!canceling) return;
    let workingState = { ...state };
    for (const item of canceling.items || []) {
      const mv = applyStockMovement(workingState, session, {
        productId: item.productId,
        type: 'in',
        qty: item.qty,
        refNo: `BTL-${canceling.id}`,
        note: `Pembatalan faktur ${canceling.id}: ${cancelReason || 'Tanpa alasan'}`
      });
      if (!mv.error) workingState = mv.state;
    }
    const jRes = appendJournalEntries(workingState, [
      {
        date: new Date().toISOString().slice(0, 10),
        ref: `BTL-${canceling.id}`,
        desc: `Pembalik pembatalan faktur ${canceling.id}`,
        debit: '4-101',
        credit: '1-102',
        amount: canceling.subtotal || canceling.total,
        post: 'Koreksi'
      }
    ]);
    updateState({
      ...workingState,
      sales: workingState.sales.map((x) =>
        x.id === canceling.id ? { ...x, status: 'Dibatalkan', cancelReason: cancelReason.trim() || 'Dibatalkan oleh user' } : x
      ),
      journal: jRes.journal,
      docCounters: jRes.docCounters,
      auditLogs: appendAuditLog(workingState, session, {
        module: 'Penjualan & Faktur',
        action: 'BATALKAN_FAKTUR',
        summary: `Membatalkan faktur ${canceling.id}. Stok dikembalikan & jurnal pembalik tercatat.`,
        details: { reason: cancelReason.trim() }
      })
    });
    toast(`Faktur ${canceling.id} dibatalkan (stok dikembalikan).`, 'info');
    setCanceling(null);
    setCancelReason('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nomor faktur atau pelanggan..." className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white">
            <option value="Semua">Semua Status</option>
            {Object.keys(STATUS_STYLES).map((st) => <option key={st} value={st}>{st}</option>)}
          </select>
        </div>
        <button onClick={() => setShowNew(true)} className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg">
          <FilePlus className="w-4 h-4" /> Buat Faktur Baru
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">No. Faktur</th>
                <th className="px-4 py-3 font-semibold">Pelanggan</th>
                <th className="px-4 py-3 font-semibold">Item</th>
                <th className="px-4 py-3 font-semibold">Total Tagihan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">Belum ada faktur penjualan.</td></tr>
              )}
              {filtered.map((s) => (
                <tr key={s.id} className={`hover:bg-slate-50/80 ${s.status === 'Dibatalkan' ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-semibold text-slate-900">{s.id}</div>
                    <div className="text-[11px] text-slate-400">{formatDate(s.date)}</div>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    <div>{s.customerName}</div>
                    {s.cancelReason && <div className="text-[11px] text-rose-500">Alasan: {s.cancelReason}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{s.items.length} jenis ({s.items.reduce((a, b) => a + b.qty, 0)} unit)</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{formatRp(s.total)}</div>
                    <div className="text-[11px] text-slate-400">{s.includeTax ? `Termasuk PPN ${state.company.taxRate}%` : 'Non-PPN'}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`text-xs font-semibold rounded-full px-2.5 py-1 border ${STATUS_STYLES[s.status] || ''}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      {s.status !== 'Lunas' && s.status !== 'Dibatalkan' && (
                        <button onClick={() => handleMarkPaid(s)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100" title="Catat Pelunasan & Jurnal Kas">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Lunas
                        </button>
                      )}
                      <button onClick={() => onPreviewInvoice(s.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100">
                        <Printer className="w-3.5 h-3.5" /> Cetak
                      </button>
                      {s.status !== 'Dibatalkan' && (
                        <button onClick={() => setCanceling(s)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50" title="Batalkan Faktur (Stok Dikembalikan)">
                          <Ban className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Buat Faktur Baru */}
      <Modal open={showNew} title="Buat Faktur Penjualan Baru" onClose={() => setShowNew(false)}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Pelanggan</label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                {state.customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.city})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Faktur</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">No. Penawaran</label>
              <input value={quoteNo} onChange={(e) => setQuoteNo(e.target.value)} placeholder="-" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">PO No.</label>
              <input value={poNumber} onChange={(e) => setPoNumber(e.target.value)} placeholder="-" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jatuh Tempo</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Daftar Barang Kimia / Jasa</span>
              <button type="button" onClick={() => setDraftItems([...draftItems, { productId: state.products[0]?.id || '', qty: 1 }])} className="text-xs font-semibold text-teal-600 inline-flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Tambah Baris
              </button>
            </div>
            {draftItems.map((it, idx) => {
              const p = state.products.find((x) => x.id === it.productId);
              return (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <select value={it.productId} onChange={(e) => setDraftItems(draftItems.map((d, i) => (i === idx ? { ...d, productId: e.target.value } : d)))} className="col-span-12 sm:col-span-6 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                    {state.products.map((prod) => <option key={prod.id} value={prod.id}>{prod.name} (stok: {prod.stock})</option>)}
                  </select>
                  <input type="number" min="1" value={it.qty} onChange={(e) => setDraftItems(draftItems.map((d, i) => (i === idx ? { ...d, qty: Math.max(1, parseInt(e.target.value, 10) || 1) } : d)))} className="col-span-4 sm:col-span-2 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg" />
                  <div className="col-span-6 sm:col-span-3 text-right text-xs font-bold">{formatRp((p?.sellPrice || 0) * it.qty)}</div>
                  <div className="col-span-2 sm:col-span-1 text-right">
                    {draftItems.length > 1 && <button onClick={() => setDraftItems(draftItems.filter((_, i) => i !== idx))} className="text-rose-500"><X className="w-4 h-4" /></button>}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <textarea rows="2" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan faktur / pengiriman..." className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg" />
              <label className="inline-flex items-center gap-2 mt-2 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={includeTax} onChange={(e) => setIncludeTax(e.target.checked)} className="rounded text-teal-600" />
                Kenakan PPN {state.company.taxRate}%
              </label>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600"><span>Subtotal</span><span className="font-semibold">{formatRp(subtotalDraft)}</span></div>
              <div className="flex justify-between text-slate-600"><span>PPN</span><span className="font-semibold">{formatRp(taxDraft)}</span></div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-base"><span>Total</span><span>{formatRp(subtotalDraft + taxDraft)}</span></div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setShowNew(false)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Batal</button>
            <button onClick={handleCreateSale} className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg">Simpan Faktur, Stok & Jurnal</button>
          </div>
        </div>
      </Modal>

      {/* Modal Soft-Cancel Faktur */}
      <Modal open={Boolean(canceling)} title={`Batalkan Faktur ${canceling?.id || ''}`} onClose={() => setCanceling(null)} maxWidth="max-w-md">
        {canceling && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600">
              Faktur <strong>tidak dihapus permanen</strong> agar jejak audit tetap utuh. Status berubah menjadi <strong>Dibatalkan</strong>, stok barang otomatis dikembalikan ke gudang, dan jurnal pembalik dicatat otomatis.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Alasan Pembatalan</label>
              <input value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Mis: PO dibatalkan pelanggan / salah input qty" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setCanceling(null)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Tutup</button>
              <button onClick={handleConfirmCancel} className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg">Ya, Batalkan Faktur</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
