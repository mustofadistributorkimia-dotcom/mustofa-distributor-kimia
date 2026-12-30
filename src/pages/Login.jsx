import React, { useState } from 'react';
import { FlaskConical, Lock, Mail, User, LogIn } from 'lucide-react';
import { DEMO_USERS, ROLES, signInUser, signUpSupabaseUser } from '../lib/auth.js';
import { isSupabaseConfigured } from '../lib/supabase.js';

export default function Login({ company, onLogin }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    if (mode === 'signup') {
      const res = await signUpSupabaseUser(email, password, fullName);
      setLoading(false);
      if (res.error) setError(res.error);
      else {
        setInfo(res.message);
        setMode('login');
      }
      return;
    }
    const res = await signInUser(email, password);
    setLoading(false);
    if (res.error) setError(res.error);
    else if (res.session) onLogin(res.session);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 px-6 py-7 text-center text-white">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-teal-500 flex items-center justify-center overflow-hidden shadow-lg border-2 border-white/20">
            {company.logoDataUrl ? (
              <img src={company.logoDataUrl} alt="Logo" className="w-full h-full object-contain bg-white" />
            ) : (
              <FlaskConical className="w-9 h-9 text-white" />
            )}
          </div>
          <h1 className="text-lg font-extrabold tracking-wide mt-3 uppercase">{company.name}</h1>
          <p className="text-xs text-teal-200 mt-1">{company.tagline}</p>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">{mode === 'login' ? 'Masuk ke Sistem' : 'Daftar Akun Tim'}</h2>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isSupabaseConfigured ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
              {isSupabaseConfigured ? 'Supabase Auth' : 'Mode Demo Lokal'}
            </span>
          </div>

          {error && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">{error}</div>}
          {info && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">{info}</div>}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Nama lengkap" className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-500" />
                </div>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="email@perusahaan.com" className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••" className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-500" />
              </div>
            </div>
            <button disabled={loading} type="submit" className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm transition disabled:opacity-60">
              <LogIn className="w-4 h-4" /> {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar'}
            </button>
          </form>

          {isSupabaseConfigured && (
            <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); setInfo(''); }} className="w-full text-xs font-semibold text-teal-700 hover:underline">
              {mode === 'login' ? 'Belum punya akun? Daftar di sini' : 'Sudah punya akun? Kembali masuk'}
            </button>
          )}

          {!isSupabaseConfigured && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Akun Demo Lokal (Password: 123)</div>
              <div className="grid grid-cols-1 gap-1.5">
                {DEMO_USERS.map((u) => (
                  <button
                    key={u.email}
                    type="button"
                    onClick={() => { setEmail(u.email); setPassword(u.password); }}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 hover:bg-teal-50 border border-slate-200 text-xs transition text-left"
                  >
                    <span className="font-semibold text-slate-800">{u.email}</span>
                    <span className="text-[10px] font-bold text-teal-700 uppercase">{ROLES[u.role].label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
