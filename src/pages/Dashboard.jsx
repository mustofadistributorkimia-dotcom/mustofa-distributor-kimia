import React from 'react';
import {
  Boxes, TrendingUp, Truck, AlertTriangle, PackageX, CalendarClock, CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  PieChart, Pie, Cell
} from 'recharts';
import { STATUS_STYLES } from '../lib/data.js';
import { daysUntil, formatDate, formatRp, formatShortRp, getStockStatus } from '../lib/format.js';

const PIE_COLORS = ['#0d9488', '#0ea5e9', '#6366f1', '#f59e0b', '#f43f5e', '#10b981', '#8b5cf6'];

export default function Dashboard({ state, onNavigate, onPreviewInvoice }) {
  const totalInvValue = state.products.reduce((acc, p) => acc + p.stock * p.buyPrice, 0);
  const totalRevenue = state.sales.filter((s) => s.status !== 'Dibatalkan').reduce((acc, s) => acc + s.total, 0);
  const activeOrders = state.sales.filter((s) => ['Menunggu Pembayaran', 'Diproses', 'Dikirim'].includes(s.status)).length;
  const lowStockItems = state.products.filter((p) => p.stock <= p.minStock);
  const expiringSoon = state.products.filter((p) => daysUntil(p.expiry) <= 60);

  const trendData = state.monthlyTrend.map((m, idx) => ({
    label: m.label,
    Penjualan: +(
      (idx === state.monthlyTrend.length - 1 ? totalRevenue : m.sales) / 1e6
    ).toFixed(2),
    Pembelian: +(m.purchases / 1e6).toFixed(2)
  }));

  const catTotals = {};
  state.products.forEach((p) => {
    catTotals[p.category] = (catTotals[p.category] || 0) + p.stock * p.buyPrice;
  });
  const pieData = Object.entries(catTotals).map(([name, value]) => ({
    name,
    value: +(value / 1e6).toFixed(2)
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Nilai Inventaris</span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center"><Boxes className="w-5 h-5" /></div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">{formatShortRp(totalInvValue)}</div>
          <div className="mt-1 text-xs text-slate-500">{state.products.length} SKU produk • {state.products.reduce((a, b) => a + b.stock, 0)} unit total</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Penjualan</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><TrendingUp className="w-5 h-5" /></div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">{formatShortRp(totalRevenue)}</div>
          <div className="mt-1 text-xs text-emerald-600 font-medium">{state.sales.filter((s) => s.status !== 'Dibatalkan').length} faktur aktif tercatat</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Pesanan Berjalan</span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center"><Truck className="w-5 h-5" /></div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">{activeOrders} Faktur</div>
          <div className="mt-1 text-xs text-slate-500">{state.shipments.filter((s) => s.status !== 'Terkirim').length} surat jalan dalam proses</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Peringatan Gudang</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><AlertTriangle className="w-5 h-5" /></div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">{lowStockItems.length} Stok Menipis</div>
          <div className="mt-1 text-xs text-rose-600 font-medium">{expiringSoon.length} produk mendekati kedaluwarsa (&le;60 hr)</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Tren Penjualan vs Pembelian (6 Bulan)</h3>
              <p className="text-xs text-slate-500">Dalam jutaan Rupiah</p>
            </div>
            <span className="text-[11px] font-semibold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">2026</span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `Rp ${v}jt`} />
                <Tooltip formatter={(val) => `Rp ${val} jt`} />
                <Legend />
                <Bar dataKey="Penjualan" fill="#0d9488" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Pembelian" fill="#94a3b8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="mb-4">
            <h3 className="font-bold text-slate-900 text-sm">Nilai Stok per Kategori</h3>
            <p className="text-xs text-slate-500">Distribusi modal inventaris (juta Rp)</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={2}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(val) => `Rp ${val} jt`} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Transaksi Penjualan Terbaru</h3>
            <button onClick={() => onNavigate('sales')} className="text-xs font-semibold text-teal-600 hover:text-teal-700">Lihat Semua &rarr;</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3 font-semibold">No. Faktur</th>
                  <th className="px-5 py-3 font-semibold">Pelanggan</th>
                  <th className="px-5 py-3 font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.sales.slice(0, 5).map((s) => (
                  <tr key={s.id} onClick={() => onPreviewInvoice(s.id)} className="hover:bg-slate-50/80 cursor-pointer">
                    <td className="px-5 py-3 font-semibold text-slate-900 whitespace-nowrap">
                      {s.id}<div className="text-[11px] font-normal text-slate-400">{formatDate(s.date)}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-700">{s.customerName}</td>
                    <td className="px-5 py-3 font-semibold text-slate-900 whitespace-nowrap">{formatRp(s.total)}</td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${STATUS_STYLES[s.status] || ''}`}>{s.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Perlu Perhatian Segera</h3>
            <button onClick={() => onNavigate('inventory')} className="text-xs font-semibold text-teal-600 hover:text-teal-700">Kelola Stok</button>
          </div>
          <div className="p-4 space-y-2.5 flex-1">
            {lowStockItems.length === 0 && expiringSoon.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-sm">
                <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                Semua stok dan kedaluwarsa aman.
              </div>
            )}
            {lowStockItems.map((p) => {
              const st = getStockStatus(p);
              return (
                <div key={p.id} className={`flex items-start gap-3 p-3 rounded-xl border ${st.label === 'Kritis' ? 'bg-rose-50/70 border-rose-200' : 'bg-amber-50/70 border-amber-200'}`}>
                  <PackageX className={`w-4 h-4 mt-0.5 shrink-0 ${st.label === 'Kritis' ? 'text-rose-600' : 'text-amber-600'}`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">{p.name}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">Sisa <strong>{p.stock}</strong> {p.unit} (min. {p.minStock})</div>
                  </div>
                </div>
              );
            })}
            {expiringSoon.map((p) => {
              const d = daysUntil(p.expiry);
              return (
                <div key={`exp-${p.id}`} className="flex items-start gap-3 p-3 rounded-xl border bg-orange-50/60 border-orange-200">
                  <CalendarClock className="w-4 h-4 mt-0.5 shrink-0 text-orange-600" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">{p.name}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5">Kedaluwarsa {formatDate(p.expiry)} ({d <= 0 ? 'Sudah lewat' : `${d} hari lagi`})</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
