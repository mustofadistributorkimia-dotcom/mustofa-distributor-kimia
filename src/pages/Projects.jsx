import React, { useState } from 'react';
import { HardHat, Users, Wallet, CheckCircle2, Plus, Pencil, Trash2, Building2 } from 'lucide-react';
import { PROJECT_STATUSES, PROJECT_TYPES } from '../lib/data.js';
import { formatDate, formatRp, formatShortRp, generateId } from '../lib/format.js';
import Modal from '../components/Modal.jsx';

export default function Projects({ state, updateState, toast }) {
  const [filter, setFilter] = useState('Semua');
  const [editing, setEditing] = useState(null);

  const projects = state.projects || [];
  const filtered = projects.filter((p) => filter === 'Semua' || p.type === filter);
  const activeCount = projects.filter((p) => p.status !== 'Selesai').length;
  const doneCount = projects.filter((p) => p.status === 'Selesai').length;
  const totalWorkers = projects.filter((p) => p.status !== 'Selesai').reduce((a, b) => a + (Number(b.workers) || 0), 0);
  const totalContract = projects.reduce((a, b) => a + (Number(b.contractValue) || 0), 0);

  const handleSave = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const obj = {
      id: editing.id || generateId('PRJ-2026', projects),
      name: fd.get('name').trim(),
      type: fd.get('type'),
      status: fd.get('status'),
      client: fd.get('client').trim(),
      location: fd.get('location').trim(),
      lead: fd.get('lead').trim() || 'Tim Teknis Mustofa Kimia Jaya',
      workers: Math.max(1, parseInt(fd.get('workers'), 10) || 1),
      days: Math.max(1, parseInt(fd.get('days'), 10) || 1),
      dailyWage: Math.max(0, parseInt(fd.get('dailyWage'), 10) || 0),
      materialCost: Math.max(0, parseInt(fd.get('materialCost'), 10) || 0),
      contractValue: Math.max(0, parseInt(fd.get('contractValue'), 10) || 0),
      startDate: fd.get('startDate'),
      targetDate: fd.get('targetDate'),
      specs: fd.get('specs').trim()
    };
    const nextProjects = editing.id ? projects.map((p) => (p.id === editing.id ? obj : p)) : [obj, ...projects];
    updateState({ ...state, projects: nextProjects });
    toast(`Proyek ${obj.id} berhasil disimpan.`);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase">Proyek Aktif</span><div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center"><HardHat className="w-5 h-5" /></div></div>
          <div className="mt-3 text-2xl font-bold">{activeCount} Proyek</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase">Tenaga Kerja Aktif</span><div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><Users className="w-5 h-5" /></div></div>
          <div className="mt-3 text-2xl font-bold">{totalWorkers} Orang</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase">Total Nilai Kontrak</span><div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center"><Wallet className="w-5 h-5" /></div></div>
          <div className="mt-3 text-2xl font-bold">{formatShortRp(totalContract)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase">Proyek Selesai</span><div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div></div>
          <div className="mt-3 text-2xl font-bold">{doneCount} Proyek</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-slate-200/80 p-1 rounded-xl gap-1">
          {['Semua', ...PROJECT_TYPES].map((t) => (
            <button key={t} onClick={() => setFilter(t)} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${filter === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}>{t}</button>
          ))}
        </div>
        <button onClick={() => setEditing({})} className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg">
          <Plus className="w-4 h-4" /> Tambah Proyek Baru
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((p) => {
          const laborCost = (Number(p.workers) || 0) * (Number(p.days) || 0) * (Number(p.dailyWage) || 0);
          const totalCost = laborCost + (Number(p.materialCost) || 0);
          const estProfit = (Number(p.contractValue) || 0) - totalCost;
          return (
            <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">{p.id}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">{p.type}</span>
                  </div>
                  <select
                    value={p.status}
                    onChange={(e) => {
                      updateState({ ...state, projects: projects.map((x) => (x.id === p.id ? { ...x, status: e.target.value } : x)) });
                      toast(`Status ${p.id}: ${e.target.value}`);
                    }}
                    className={`text-[11px] font-semibold rounded-full px-2.5 py-0.5 border ${PROJECT_STATUSES[p.status] || ''}`}
                  >
                    {Object.keys(PROJECT_STATUSES).map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{p.name}</h4>
                  <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> {p.client} • {p.location}</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs space-y-1">
                  <div className="font-semibold text-slate-800">{p.lead}</div>
                  <div className="text-slate-600">{p.workers} pekerja × {p.days} hari × {formatRp(p.dailyWage)}/hr = <strong>{formatRp(laborCost)}</strong></div>
                  <div className="text-slate-500 pt-1">{p.specs}</div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100"><div className="text-[10px] text-slate-400 uppercase font-semibold">Biaya Modal</div><div className="font-bold mt-0.5">{formatShortRp(totalCost)}</div></div>
                  <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-100"><div className="text-[10px] text-teal-700 uppercase font-semibold">Nilai Kontrak</div><div className="font-bold text-teal-800 mt-0.5">{formatShortRp(p.contractValue)}</div></div>
                  <div className={`p-2.5 rounded-xl border ${estProfit >= 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}><div className="text-[10px] uppercase font-semibold">Est. Laba</div><div className="font-bold mt-0.5">{formatShortRp(estProfit)}</div></div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">{formatDate(p.startDate)} – {formatDate(p.targetDate)}</span>
                <div className="inline-flex gap-1">
                  <button onClick={() => setEditing(p)} className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => { updateState({ ...state, projects: projects.filter((x) => x.id !== p.id) }); toast(`Proyek ${p.id} dihapus.`, 'info'); }} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={Boolean(editing)} title={editing?.id ? `Edit Proyek ${editing.id}` : 'Tambah Proyek Instalasi & Sipil Kimia'} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2"><label className="block text-xs font-semibold mb-1">Nama Pekerjaan *</label><input name="name" required defaultValue={editing.name || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            <div><label className="block text-xs font-semibold mb-1">Kategori</label><select name="type" defaultValue={editing.type || PROJECT_TYPES[0]} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">{PROJECT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1">Status</label><select name="status" defaultValue={editing.status || 'Survei'} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">{Object.keys(PROJECT_STATUSES).map((st) => <option key={st} value={st}>{st}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1">Pelanggan *</label><input name="client" required defaultValue={editing.client || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            <div><label className="block text-xs font-semibold mb-1">Lokasi</label><input name="location" defaultValue={editing.location || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-semibold mb-1">Mandor / Tim Tenaga Kerja Sipil</label><input name="lead" defaultValue={editing.lead || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              <div><label className="block text-xs font-semibold mb-1">Jml Pekerja</label><input name="workers" type="number" min="1" defaultValue={editing.workers ?? 4} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
              <div><label className="block text-xs font-semibold mb-1">Durasi (Hr)</label><input name="days" type="number" min="1" defaultValue={editing.days ?? 5} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
              <div><label className="block text-xs font-semibold mb-1">Upah/Hr</label><input name="dailyWage" type="number" min="0" defaultValue={editing.dailyWage ?? 175000} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            </div>
            <div><label className="block text-xs font-semibold mb-1">Biaya Material</label><input name="materialCost" type="number" min="0" defaultValue={editing.materialCost ?? 0} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            <div><label className="block text-xs font-semibold mb-1">Nilai Kontrak</label><input name="contractValue" type="number" min="0" defaultValue={editing.contractValue ?? 0} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            <div><label className="block text-xs font-semibold mb-1">Mulai</label><input name="startDate" type="date" defaultValue={editing.startDate || '2026-12-29'} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            <div><label className="block text-xs font-semibold mb-1">Target Selesai</label><input name="targetDate" type="date" defaultValue={editing.targetDate || '2027-01-10'} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-semibold mb-1">Spesifikasi Pipa / Profile Tank / Sipil</label><textarea name="specs" rows="2" defaultValue={editing.specs || ''} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" /></div>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-sm bg-slate-100 rounded-lg">Batal</button>
              <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg">Simpan Proyek</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
