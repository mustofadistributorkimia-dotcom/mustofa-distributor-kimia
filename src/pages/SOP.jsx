import React, { useState } from 'react';
import { SOP_ITEMS, WAREHOUSE_DOCS, SAMPLE_STOCK_CARD, CUSTOMER_SEGMENTS, SALES_SLA, DB_CUSTOMER_FIELDS } from '../lib/data.js';

export default function SOP({ state, updateState }) {
  const [subTab, setSubTab] = useState('sop_list');
  const [usage, setUsage] = useState(5);
  const [lead, setLead] = useState(6);
  const [safety, setSafety] = useState(10);

  const checkedDocs = state.checkedDocs || {};
  const rop = (Number(usage) || 0) * (Number(lead) || 0) + (Number(safety) || 0);

  const toggleDoc = (i) => {
    updateState({ ...state, checkedDocs: { ...checkedDocs, [i]: !checkedDocs[i] } });
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap bg-slate-200/80 p-1 rounded-xl gap-1">
        <button onClick={() => setSubTab('sop_list')} className={`px-4 py-1.5 rounded-lg text-sm font-semibold ${subTab === 'sop_list' ? 'bg-white shadow-sm' : 'text-slate-600'}`}>9 SOP Operasional</button>
        <button onClick={() => setSubTab('warehouse')} className={`px-4 py-1.5 rounded-lg text-sm font-semibold ${subTab === 'warehouse' ? 'bg-white shadow-sm' : 'text-slate-600'}`}>Manajemen Gudang & ROP</button>
        <button onClick={() => setSubTab('marketing')} className={`px-4 py-1.5 rounded-lg text-sm font-semibold ${subTab === 'marketing' ? 'bg-white shadow-sm' : 'text-slate-600'}`}>Penjualan & SLA</button>
      </div>

      {subTab === 'sop_list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {SOP_ITEMS.map((item, idx) => (
            <div key={item.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-200">SOP-0{idx + 1}</span>
              <h4 className="font-bold text-slate-900 text-sm mt-2">{item.title}</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      )}

      {subTab === 'warehouse' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-sm">Kalkulator Reorder Point (ROP)</h3>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block text-[11px] font-semibold mb-1">Pemakaian/hr</label><input type="number" value={usage} onChange={(e) => setUsage(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                <div><label className="block text-[11px] font-semibold mb-1">Lead Time (hr)</label><input type="number" value={lead} onChange={(e) => setLead(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
                <div><label className="block text-[11px] font-semibold mb-1">Safety Stock</label><input type="number" value={safety} onChange={(e) => setSafety(e.target.value)} className="w-full px-3 py-2 text-sm border rounded-lg" /></div>
              </div>
              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 flex justify-between items-center">
                <div className="text-xs font-mono text-teal-700">({usage} × {lead}) + {safety}</div>
                <div className="text-2xl font-extrabold text-teal-800">{rop} unit</div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b font-bold text-sm">Format Kartu Stok (Contoh)</div>
              <table className="w-full text-sm text-center">
                <thead className="bg-slate-50 text-xs uppercase"><tr><th className="px-4 py-2 text-left">Tanggal</th><th className="px-4 py-2">Masuk</th><th className="px-4 py-2">Keluar</th><th className="px-4 py-2">Saldo</th></tr></thead>
                <tbody className="divide-y">{SAMPLE_STOCK_CARD.map((r) => <tr key={r.date}><td className="px-4 py-2 text-left">{r.date}</td><td className="text-emerald-700 font-semibold">{r.inQty}</td><td className="text-rose-600 font-semibold">{r.outQty}</td><td className="font-bold">{r.balance}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-bold text-sm mb-3">Checklist 9 Dokumen Wajib Gudang</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {WAREHOUSE_DOCS.map((doc, i) => (
                <label key={doc} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer ${checkedDocs[i] ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                  <input type="checkbox" checked={Boolean(checkedDocs[i])} onChange={() => toggleDoc(i)} className="rounded text-teal-600" />
                  <span className={`text-xs font-semibold ${checkedDocs[i] ? 'line-through opacity-75' : ''}`}>{i + 1}. {doc}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'marketing' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b font-bold text-sm">Standar Pelayanan Penjualan (SLA)</div>
              <table className="w-full text-sm text-left">
                <tbody className="divide-y">{SALES_SLA.map((row) => <tr key={row.activity}><td className="px-5 py-2.5 font-semibold">{row.activity}</td><td className="px-5 py-2.5 text-teal-700 font-semibold text-xs">{row.target}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-3">8 Segmentasi Pelanggan</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{CUSTOMER_SEGMENTS.map((seg, i) => <div key={seg} className="p-2.5 rounded-xl bg-slate-50 border text-xs font-medium">{i + 1}. {seg}</div>)}</div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-bold text-sm mb-2">Standar Kolom Database Pelanggan</h3>
            <div className="flex flex-wrap gap-2">{DB_CUSTOMER_FIELDS.map((f) => <span key={f} className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold border">{f}</span>)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
