import React, { useState } from 'react';
import { Plus, Pencil, Trash2, User, Phone, MapPin } from 'lucide-react';
import { formatRp, generateId } from '../lib/format.js';
import Modal from '../components/Modal.jsx';

export default function Partners({ state, updateState, toast }) {
  const [subTab, setSubTab] = useState('customers');
  const [editing, setEditing] = useState(null);

  const list = state[subTab];
  const isCust = subTab === 'customers';

  const handleSave = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const obj = {
      id: editing.id || generateId(isCust ? 'CST' : 'SUP', list),
      name: fd.get('name').trim(),
      pic: fd.get('pic').trim(),
      phone: fd.get('phone').trim(),
      city: fd.get('city').trim(),
      address: fd.get('address').trim()
    };
    if (isCust) obj.type = fd.get('extra').trim() || 'Mitra';
    else obj.specialty = fd.get('extra').trim() || 'Bahan Kimia';
    const nextList = editing.id ? list.map((x) => (x.id === editing.id ? obj : x)) : [obj, ...list];
    updateState({ ...state, [subTab]: nextList });
    toast(`${isCust ? 'Pelanggan' : 'Supplier'} berhasil disimpan.`);
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-slate-200/80 p-1 rounded-xl">
          <button onClick={() => setSubTab('customers')} className={`px-4 py-1.5 rounded-lg text-sm font-semibold ${isCust ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'}`}>Pelanggan ({state.customers.length})</button>
          <button onClick={() => setSubTab('suppliers')} className={`px-4 py-1.5 rounded-lg text-sm font-semibold ${!isCust ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'}`}>Supplier ({state.suppliers.length})</button>
        </div>
        <button onClick={() => setEditing({})} className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg">
          <Plus className="w-4 h-4" /> Tambah {isCust ? 'Pelanggan' : 'Supplier'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {list.map((item) => {
          const totalSpent = isCust
            ? state.sales.filter((s) => s.customerId === item.id && s.status !== 'Dibatalkan').reduce((a, b) => a + b.total, 0)
            : 0;
          return (
            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${isCust ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-indigo-50 text-indigo-700 border-indigo-200'}`}>
                    {isCust ? item.type || 'Mitra' : 'Supplier'}
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => setEditing(item)} className="p-1 text-slate-400 hover:text-slate-700"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => { updateState({ ...state, [subTab]: list.filter((x) => x.id !== item.id) }); toast('Data dihapus.', 'info'); }} className="p-1 text-slate-400 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <h4 className="font-bold text-slate-900 mt-2 text-sm">{item.name}</h4>
                <div className="text-xs text-slate-500 mt-2 space-y-1">
                  <div className="flex items-center gap-2"><User className="w-3.5 h-3.5 text-slate-400" /> {item.pic}</div>
                  <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> {item.phone}</div>
                  <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {item.address}, {item.city}</div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs flex justify-between">
                {isCust ? (
                  <>
                    <span className="text-slate-500">Total transaksi</span>
                    <span className="font-bold text-slate-900">{formatRp(totalSpent)}</span>
                  </>
                ) : (
                  <span className="text-slate-600"><strong>Pasokan:</strong> {item.specialty || 'Bahan Kimia'}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={Boolean(editing)} title={`${editing?.id ? 'Edit' : 'Tambah'} ${isCust ? 'Pelanggan' : 'Supplier'}`} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Perusahaan / Toko *</label>
              <input name="name" required defaultValue={editing.name || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama PIC *</label>
              <input name="pic" required defaultValue={editing.pic || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">No. Telepon / WA *</label>
              <input name="phone" required defaultValue={editing.phone || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kota *</label>
              <input name="city" required defaultValue={editing.city || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">{isCust ? 'Tipe Pelanggan' : 'Spesialisasi'}</label>
              <input name="extra" defaultValue={isCust ? editing.type || 'Industri / Pabrik' : editing.specialty || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat Lengkap *</label>
              <input name="address" required defaultValue={editing.address || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg">Simpan</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
