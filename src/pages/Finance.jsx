import React, { useState } from 'react';
import { ShieldCheck, Plus, Trash2, Printer, CheckCircle2 } from 'lucide-react';
import { COA, FINANCE_POSTS, FINANCE_REPORTS, RECEIVABLE_RULES } from '../lib/data.js';
import { formatDate, formatDateLong, formatRp, formatShortRp, generateId } from '../lib/format.js';
import Modal from '../components/Modal.jsx';
import { triggerPrintHtml } from '../components/PrintDocs.jsx';

export default function Finance({ state, updateState, toast }) {
  const [subTab, setSubTab] = useState('overview');
  const [showJournalModal, setShowJournalModal] = useState(false);
  const [buyPrice, setBuyPrice] = useState(10000000);
  const [directCost, setDirectCost] = useState(500000);
  const [marginPct, setMarginPct] = useState(20);

  const journal = state.journal || [];
  const bal = {};
  Object.keys(COA).forEach((c) => { bal[c] = 0; });
  journal.forEach((j) => {
    const amt = Number(j.amount) || 0;
    const dType = COA[j.debit]?.type;
    const cType = COA[j.credit]?.type;
    if (['ASSET', 'ASSET_FIXED', 'COGS', 'EXPENSE'].includes(dType)) bal[j.debit] += amt;
    else if (dType) bal[j.debit] -= amt;
    if (['ASSET', 'ASSET_FIXED', 'COGS', 'EXPENSE'].includes(cType)) bal[j.credit] -= amt;
    else if (cType) bal[j.credit] += amt;
  });

  const currentAssets = ['1-101', '1-102', '1-103', '1-104'].map((c) => ({ code: c, name: COA[c].name, value: bal[c] }));
  const fixedAssets = ['1-201'].map((c) => ({ code: c, name: COA[c].name, value: bal[c] }));
  const totalCurrentAssets = currentAssets.reduce((a, b) => a + b.value, 0);
  const totalFixedAssets = fixedAssets.reduce((a, b) => a + b.value, 0);
  const totalAssets = totalCurrentAssets + totalFixedAssets;
  const liabilities = ['2-101', '2-102'].map((c) => ({ code: c, name: COA[c].name, value: bal[c] }));
  const totalLiabilities = liabilities.reduce((a, b) => a + b.value, 0);
  const revenues = ['4-101', '4-102'].map((c) => ({ code: c, name: COA[c].name, value: bal[c] }));
  const cogs = ['5-101'].map((c) => ({ code: c, name: COA[c].name, value: bal[c] }));
  const expenses = ['5-201', '5-202', '5-203'].map((c) => ({ code: c, name: COA[c].name, value: bal[c] }));
  const totalRevenue = revenues.reduce((a, b) => a + b.value, 0);
  const totalCogs = cogs.reduce((a, b) => a + b.value, 0);
  const grossProfit = totalRevenue - totalCogs;
  const totalExpense = expenses.reduce((a, b) => a + b.value, 0);
  const netProfit = grossProfit - totalExpense;
  const paidInCapital = bal['3-101'];
  const totalEquity = paidInCapital + netProfit;
  const totalPasiva = totalLiabilities + totalEquity;
  const isBalanced = Math.abs(totalAssets - totalPasiva) < 1;
  const totalDebit = journal.reduce((a, b) => a + (Number(b.amount) || 0), 0);

  const totalCostCalc = (Number(buyPrice) || 0) + (Number(directCost) || 0);
  const mClamped = Math.min(95, Math.max(0, Number(marginPct) || 0));
  const sellPriceCalc = Math.round(totalCostCalc / (1 - mClamped / 100));
  const grossProfitCalc = sellPriceCalc - totalCostCalc;

  const handleSaveJournal = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const debit = fd.get('debit');
    const credit = fd.get('credit');
    if (debit === credit) {
      toast('Akun Debit dan Kredit tidak boleh sama.', 'error');
      return;
    }
    const entry = {
      id: generateId('JU-2026', journal),
      date: fd.get('date'),
      ref: fd.get('ref').trim() || '-',
      desc: fd.get('desc').trim(),
      debit,
      credit,
      amount: Math.max(1, parseInt(fd.get('amount'), 10) || 0),
      post: fd.get('post')
    };
    updateState({ ...state, journal: [entry, ...journal] });
    setShowJournalModal(false);
    toast(`Jurnal ${entry.id} disimpan & Neraca diperbarui.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-slate-200/80 p-1 rounded-xl gap-1">
          {[
            ['overview', 'Ringkasan & Harga'],
            ['journal', `Jurnal Umum (${journal.length})`],
            ['balance', 'Neraca'],
            ['pl', 'Laba Rugi']
          ].map(([k, label]) => (
            <button key={k} onClick={() => setSubTab(k)} className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold ${subTab === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}>{label}</button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {subTab === 'balance' && (
            <button onClick={() => triggerPrintHtml('neraca-print-doc')} className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg">
              <Printer className="w-4 h-4" /> Cetak Neraca
            </button>
          )}
          <button onClick={() => setShowJournalModal(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 rounded-lg">
            <Plus className="w-4 h-4" /> Catat Jurnal
          </button>
        </div>
      </div>

      {subTab === 'overview' && (
        <>
          <div className="bg-gradient-to-r from-slate-900 to-teal-900 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-teal-300 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold uppercase text-teal-300">Aturan Dasar Keuangan</div>
                <div className="text-base font-bold">Pisahkan Uang Perusahaan dan Uang Pribadi</div>
                <div className="text-xs text-slate-300">Total Aktiva: <strong>{formatRp(totalAssets)}</strong> • Laba Bersih: <strong className="text-emerald-300">{formatRp(netProfit)}</strong></div>
              </div>
            </div>
            <div className="text-right text-sm font-bold text-emerald-300">{formatShortRp(netProfit)} Laba</div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-slate-900 text-sm mb-1">Kalkulator Rumus Harga Jual</h3>
              <p className="text-xs text-slate-500 mb-4">Rumus: <span className="font-mono font-semibold text-teal-700">Total Biaya / (1 - Margin)</span></p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                <div><label className="block text-xs font-semibold mb-1">Harga Beli (Rp)</label><input type="number" value={buyPrice} onChange={(e) => setBuyPrice(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
                <div><label className="block text-xs font-semibold mb-1">Ongkos Angkut</label><input type="number" value={directCost} onChange={(e) => setDirectCost(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
                <div><label className="block text-xs font-semibold mb-1">Margin (%)</label><input type="number" min="1" max="90" value={marginPct} onChange={(e) => setMarginPct(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
              </div>
              <table className="w-full text-sm border border-slate-200 rounded-xl overflow-hidden">
                <tbody className="divide-y divide-slate-100">
                  <tr className="bg-slate-50"><td className="px-4 py-2">Total biaya perolehan</td><td className="px-4 py-2 text-right font-bold">{formatRp(totalCostCalc)}</td></tr>
                  <tr className="bg-teal-50"><td className="px-4 py-2.5 font-bold text-teal-900">Harga jual sebelum pajak</td><td className="px-4 py-2.5 text-right font-extrabold text-teal-700">{formatRp(sellPriceCalc)}</td></tr>
                  <tr className="bg-emerald-50"><td className="px-4 py-2 font-bold text-emerald-900">Laba kotor</td><td className="px-4 py-2 text-right font-bold text-emerald-700">{formatRp(grossProfitCalc)}</td></tr>
                </tbody>
              </table>
            </div>
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-slate-900 text-sm mb-3">Aturan Piutang Pelanggan</h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {RECEIVABLE_RULES.map((r) => (
                  <li key={r} className="flex items-start gap-2 p-2 rounded-lg bg-slate-50"><CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" /><span>{r}</span></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FINANCE_POSTS.map((p) => (
              <div key={p.name} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <div className="font-bold text-slate-900 text-sm">{p.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{p.usage}</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 font-bold text-sm">Laporan Keuangan Wajib</div>
            <table className="w-full text-sm text-left">
              <tbody className="divide-y divide-slate-100">
                {FINANCE_REPORTS.map((r, i) => (
                  <tr key={r.name}><td className="px-5 py-2 text-slate-400 w-12">{i + 1}</td><td className="px-5 py-2 font-medium">{r.name}</td><td className="px-5 py-2 text-xs font-semibold text-teal-700">{r.freq}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {subTab === 'journal' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm">Jurnal Umum (Double-Entry)</h3>
              <p className="text-xs text-slate-500">Otomatis memperbarui Neraca dan Laba Rugi</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">SEIMBANG</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Tanggal / Ref</th>
                  <th className="px-4 py-3">Keterangan</th>
                  <th className="px-4 py-3">Akun Debit</th>
                  <th className="px-4 py-3">Akun Kredit</th>
                  <th className="px-4 py-3 text-right">Nominal</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {journal.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 whitespace-nowrap"><div className="font-bold text-xs">{formatDate(j.date)}</div><div className="text-[11px] text-teal-700">{j.id} • {j.ref}</div></td>
                    <td className="px-4 py-3"><div className="font-medium text-xs">{j.desc}</div><span className="text-[10px] text-slate-500">{j.post}</span></td>
                    <td className="px-4 py-3 text-xs font-semibold text-emerald-700 whitespace-nowrap">{j.debit} — {COA[j.debit]?.name}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-sky-700 whitespace-nowrap">{j.credit} — {COA[j.credit]?.name}</td>
                    <td className="px-4 py-3 text-right font-bold whitespace-nowrap">{formatRp(j.amount)}</td>
                    <td className="px-4 py-3 text-right"><button onClick={() => updateState({ ...state, journal: journal.filter((x) => x.id !== j.id) })} className="p-1.5 text-rose-600"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t-2 font-bold">
                <tr><td colSpan={4} className="px-4 py-3 text-right">TOTAL DEBIT & KREDIT</td><td className="px-4 py-3 text-right text-teal-700">{formatRp(totalDebit)}</td><td /></tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {subTab === 'balance' && (
        <div id="neraca-print-doc" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="text-center border-b-2 border-slate-900 pb-4">
            <div className="text-xl font-extrabold uppercase tracking-widest">{state.company.name}</div>
            <div className="text-base font-bold text-teal-700">NERACA (BALANCE SHEET)</div>
            <div className="text-xs text-slate-500">Per {formatDateLong(new Date().toISOString().slice(0, 10))}</div>
            <div className={`mt-2 inline-block px-3 py-0.5 rounded-full text-xs font-bold border ${isBalanced ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
              {isBalanced ? 'SEIMBANG (AKTIVA = PASIVA)' : 'TIDAK SEIMBANG'}
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
            <div className="border border-slate-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-slate-900 text-white px-4 py-2.5 font-bold uppercase text-xs">Aktiva (Aset)</div>
              <div className="p-4 space-y-4 flex-1">
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase mb-2">Aktiva Lancar</div>
                  {currentAssets.map((a) => <div key={a.code} className="flex justify-between py-0.5"><span>{a.code} {a.name}</span><span className="font-semibold">{formatRp(a.value)}</span></div>)}
                  <div className="flex justify-between pt-1.5 mt-1 border-t font-bold"><span>Total Aktiva Lancar</span><span>{formatRp(totalCurrentAssets)}</span></div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase mb-2">Aktiva Tetap</div>
                  {fixedAssets.map((a) => <div key={a.code} className="flex justify-between py-0.5"><span>{a.code} {a.name}</span><span className="font-semibold">{formatRp(a.value)}</span></div>)}
                  <div className="flex justify-between pt-1.5 mt-1 border-t font-bold"><span>Total Aktiva Tetap</span><span>{formatRp(totalFixedAssets)}</span></div>
                </div>
              </div>
              <div className="bg-teal-50 border-t-2 border-teal-600 px-4 py-3 flex justify-between font-extrabold text-teal-900"><span>TOTAL AKTIVA</span><span>{formatRp(totalAssets)}</span></div>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden flex flex-col">
              <div className="bg-slate-900 text-white px-4 py-2.5 font-bold uppercase text-xs">Pasiva (Kewajiban & Ekuitas)</div>
              <div className="p-4 space-y-4 flex-1">
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase mb-2">Kewajiban / Utang</div>
                  {liabilities.map((l) => <div key={l.code} className="flex justify-between py-0.5"><span>{l.code} {l.name}</span><span className="font-semibold">{formatRp(l.value)}</span></div>)}
                  <div className="flex justify-between pt-1.5 mt-1 border-t font-bold"><span>Total Kewajiban</span><span>{formatRp(totalLiabilities)}</span></div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase mb-2">Ekuitas / Modal</div>
                  <div className="flex justify-between py-0.5"><span>3-101 Modal Disetor</span><span className="font-semibold">{formatRp(paidInCapital)}</span></div>
                  <div className="flex justify-between py-0.5"><span>Laba Bersih Berjalan</span><span className="font-semibold text-emerald-700">{formatRp(netProfit)}</span></div>
                  <div className="flex justify-between pt-1.5 mt-1 border-t font-bold"><span>Total Ekuitas</span><span>{formatRp(totalEquity)}</span></div>
                </div>
              </div>
              <div className="bg-teal-50 border-t-2 border-teal-600 px-4 py-3 flex justify-between font-extrabold text-teal-900"><span>TOTAL PASIVA</span><span>{formatRp(totalPasiva)}</span></div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'pl' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 max-w-3xl">
          <div className="border-b-2 border-slate-900 pb-3">
            <div className="text-lg font-extrabold uppercase">Laporan Laba Rugi</div>
            <div className="text-xs text-slate-500">{state.company.name}</div>
          </div>
          {revenues.map((r) => <div key={r.code} className="flex justify-between text-sm"><span>{r.code} {r.name}</span><span className="font-semibold">{formatRp(r.value)}</span></div>)}
          <div className="flex justify-between py-2 border-t font-bold text-sm"><span>Total Pendapatan</span><span>{formatRp(totalRevenue)}</span></div>
          {cogs.map((c) => <div key={c.code} className="flex justify-between text-sm"><span>{c.code} {c.name}</span><span className="text-rose-700">({formatRp(c.value)})</span></div>)}
          <div className="flex justify-between py-2 bg-slate-50 px-3 rounded-lg font-bold text-sm"><span>Laba Kotor</span><span>{formatRp(grossProfit)}</span></div>
          {expenses.map((e) => <div key={e.code} className="flex justify-between text-sm"><span>{e.code} {e.name}</span><span className="text-rose-700">({formatRp(e.value)})</span></div>)}
          <div className="flex justify-between px-4 py-3 rounded-xl font-extrabold text-base bg-emerald-50 text-emerald-900 border border-emerald-200"><span>LABA BERSIH BERJALAN</span><span>{formatRp(netProfit)}</span></div>
        </div>
      )}

      <Modal open={showJournalModal} title="Catat Transaksi Jurnal Umum" onClose={() => setShowJournalModal(false)} maxWidth="max-w-xl">
        <form onSubmit={handleSaveJournal} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div><label className="block text-xs font-semibold mb-1">Tanggal *</label><input name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">No. Bukti</label><input name="ref" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div className="sm:col-span-2"><label className="block text-xs font-semibold mb-1">Keterangan *</label><input name="desc" required className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">Akun DEBIT</label><select name="debit" defaultValue="1-101" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">{Object.entries(COA).map(([c, a]) => <option key={c} value={c}>{c} — {a.name}</option>)}</select></div>
          <div><label className="block text-xs font-semibold mb-1">Akun KREDIT</label><select name="credit" defaultValue="4-101" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">{Object.entries(COA).map(([c, a]) => <option key={c} value={c}>{c} — {a.name}</option>)}</select></div>
          <div><label className="block text-xs font-semibold mb-1">Nominal (Rp) *</label><input name="amount" type="number" min="1" required className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
          <div><label className="block text-xs font-semibold mb-1">Pos Keuangan</label><select name="post" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">{FINANCE_POSTS.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}</select></div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowJournalModal(false)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Batal</button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg">Simpan Jurnal</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
