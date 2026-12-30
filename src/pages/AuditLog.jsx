import React, { useState } from 'react';
import { ShieldCheck, Search, Download } from 'lucide-react';
import { downloadBlob } from '../lib/format.js';

const MODULE_COLORS = {
  'Penjualan & Faktur': 'bg-teal-50 text-teal-700 border-teal-200',
  'Gudang & Stok': 'bg-amber-50 text-amber-700 border-amber-200',
  'Pengaturan': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Keuangan': 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

export default function AuditLog({ state, toast }) {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('Semua');
  const logs = Array.isArray(state.auditLogs) ? state.auditLogs : [];

  const modules = ['Semua', ...Array.from(new Set(logs.map((l) => l.module).filter(Boolean)))];

  const filtered = logs.filter((l) => {
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      String(l.summary || '').toLowerCase().includes(q) ||
      String(l.actorName || '').toLowerCase().includes(q) ||
      String(l.action || '').toLowerCase().includes(q);
    const matchM = moduleFilter === 'Semua' || l.module === moduleFilter;
    return matchQ && matchM;
  });

  const exportCSV = () => {
    const headers = ['Waktu', 'Pengguna', 'Email', 'Peran', 'Modul', 'Aksi', 'Ringkasan'];
    const rows = logs.map((l) =>
      [
        l.timestamp,
        `"${String(l.actorName || '').replace(/"/g, '""')}"`,
        l.actorEmail,
        l.actorRole,
        `"${String(l.module || '').replace(/"/g, '""')}"`,
        l.action,
        `"${String(l.summary || '').replace(/"/g, '""')}"`
      ].join(',')
    );
    downloadBlob([headers.join(','), ...rows].join('\n'), 'audit_log_mkj.csv', 'text/csv;charset=utf-8;');
    toast('Audit log berhasil diekspor ke CSV.');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari aktivitas, nama staf, atau kode aksi..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
            />
          </div>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white"
          >
            {modules.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <button
          onClick={exportCSV}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg shrink-0"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Jejak Aktivitas Operasional (Khusus Owner)
          </div>
          <span className="text-xs text-slate-500">{filtered.length} catatan</span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Belum ada aktivitas tercatat. Setiap pembuatan faktur, pelunasan, atau perubahan stok otomatis masuk ke sini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Waktu</th>
                  <th className="px-4 py-3 font-semibold">Pengguna</th>
                  <th className="px-4 py-3 font-semibold">Modul</th>
                  <th className="px-4 py-3 font-semibold">Aksi</th>
                  <th className="px-4 py-3 font-semibold">Ringkasan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(l.timestamp).toLocaleString('id-ID', {
                        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 text-xs">{l.actorName}</div>
                      <div className="text-[11px] text-slate-400">{l.actorRole}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${MODULE_COLORS[l.module] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                        {l.module}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">{l.action}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{l.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
