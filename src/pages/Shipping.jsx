import React, { useState } from 'react';
import { Printer, Pencil } from 'lucide-react';
import { SHIPPING_STYLES } from '../lib/data.js';
import { formatDate } from '../lib/format.js';
import Modal from '../components/Modal.jsx';

export default function Shipping({ state, updateState, toast, onPreviewSJ }) {
  const [editing, setEditing] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const updated = {
      ...editing,
      poNumber: fd.get('poNumber').trim(),
      signatory: fd.get('signatory').trim(),
      driver: fd.get('driver').trim() || 'Belum Ditugaskan',
      vehicle: fd.get('vehicle').trim() || 'Menunggu Jadwal',
      destination: fd.get('destination').trim(),
      b3Note: fd.get('b3Note').trim()
    };
    updateState({ ...state, shipments: state.shipments.map((s) => (s.id === editing.id ? updated : s)) });
    toast(`Data pengiriman ${updated.id} diperbarui.`);
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-bold text-slate-900 text-sm">Daftar Surat Jalan & Pengiriman</h3>
          <p className="text-xs text-slate-500">Surat jalan otomatis dibuat saat faktur penjualan baru disimpan</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold">No. Surat Jalan</th>
                <th className="px-4 py-3 font-semibold">Tujuan</th>
                <th className="px-4 py-3 font-semibold">Driver / Armada</th>
                <th className="px-4 py-3 font-semibold">Catatan B3 / K3</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.shipments.map((sh) => (
                <tr key={sh.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{sh.id}</div>
                    <div className="text-[11px] text-teal-700 font-medium">{sh.invoiceId} • {formatDate(sh.date)}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700 max-w-xs">{sh.destination}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-xs font-semibold text-slate-800">{sh.driver}</div>
                    <div className="text-[11px] text-slate-400">{sh.vehicle}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">{sh.b3Note}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <select
                      value={sh.status}
                      onChange={(e) => {
                        const status = e.target.value;
                        const nextSales = status === 'Dalam Perjalanan'
                          ? state.sales.map((inv) => (inv.id === sh.invoiceId && inv.status === 'Diproses' ? { ...inv, status: 'Dikirim' } : inv))
                          : state.sales;
                        updateState({ ...state, sales: nextSales, shipments: state.shipments.map((x) => (x.id === sh.id ? { ...x, status } : x)) });
                        toast(`Status pengiriman ${sh.id}: ${status}.`);
                      }}
                      className={`text-xs font-semibold rounded-full px-2.5 py-1 border ${SHIPPING_STYLES[sh.status] || ''}`}
                    >
                      {Object.keys(SHIPPING_STYLES).map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      <button onClick={() => onPreviewSJ(sh.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100">
                        <Printer className="w-3.5 h-3.5" /> Cetak
                      </button>
                      <button onClick={() => setEditing(sh)} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(editing)} title={`Atur Pengiriman ${editing?.id || ''}`} onClose={() => setEditing(null)} maxWidth="max-w-lg">
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">No. PO</label>
                <input name="poNumber" defaultValue={editing.poNumber || ''} placeholder="-" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Penandatangan</label>
                <input name="signatory" defaultValue={editing.signatory || state.company.signatory || 'MUSTOFA'} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Driver</label>
                <input name="driver" defaultValue={editing.driver} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">No. Kendaraan / Armada</label>
                <input name="vehicle" defaultValue={editing.vehicle} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Tujuan</label>
              <input name="destination" defaultValue={editing.destination} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan / Catatan B3</label>
              <textarea name="b3Note" rows="2" defaultValue={editing.b3Note} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg">Simpan</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
