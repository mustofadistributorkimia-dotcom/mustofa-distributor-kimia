import { supabase, isSupabaseConfigured } from './supabase.js';

const LOCAL_SESSION_KEY = 'mkj_auth_session_v1';

export const ROLES = {
  owner: {
    label: 'Owner / Admin',
    badge: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
    tabs: ['dashboard', 'inventory', 'sales', 'partners', 'shipping', 'projects', 'finance', 'sop', 'audit', 'settings']
  },
  gudang: {
    label: 'Admin Gudang',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    tabs: ['dashboard', 'inventory', 'shipping', 'projects', 'sop']
  },
  sales: {
    label: 'Sales / Penjualan',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
    tabs: ['dashboard', 'inventory', 'sales', 'partners', 'shipping', 'sop']
  }
};

export const DEMO_USERS = [
  { email: 'owner@mkj.local', password: '123', fullName: 'Mustofa (Owner)', role: 'owner' },
  { email: 'gudang@mkj.local', password: '123', fullName: 'Admin Gudang MKJ', role: 'gudang' },
  { email: 'sales@mkj.local', password: '123', fullName: 'Sales MKJ', role: 'sales' }
];

export function canAccessTab(role, tabId) {
  const cfg = ROLES[role] || ROLES.sales;
  return cfg.tabs.includes(tabId);
}

export async function getCurrentSession() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return null;
      const { data: roleRow } = await supabase
        .from('user_roles')
        .select('role, full_name')
        .eq('user_id', session.user.id)
        .maybeSingle();
      return {
        email: session.user.email,
        fullName: roleRow?.full_name || session.user.email,
        role: roleRow?.role || 'owner',
        source: 'supabase'
      };
    } catch {
      return null;
    }
  }
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function signInUser(email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { error: 'Email dan password wajib diisi.' };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) return { error: error.message };
    const { data: roleRow } = await supabase
      .from('user_roles')
      .select('role, full_name')
      .eq('user_id', data.user.id)
      .maybeSingle();
    return {
      session: {
        email: data.user.email,
        fullName: roleRow?.full_name || data.user.email,
        role: roleRow?.role || 'owner',
        source: 'supabase'
      }
    };
  }

  const found = DEMO_USERS.find((u) => u.email === cleanEmail && u.password === password);
  if (!found) {
    return { error: 'Email atau password tidak sesuai. Gunakan akun demo lokal di bawah.' };
  }
  const session = {
    email: found.email,
    fullName: found.fullName,
    role: found.role,
    source: 'local'
  };
  try {
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Abaikan jika localStorage diblokir
  }
  return { session };
}

export async function signUpSupabaseUser(email, password, fullName) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Pendaftaran akun baru hanya tersedia saat Supabase terhubung.' };
  }
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { full_name: fullName.trim() } }
  });
  if (error) return { error: error.message };
  if (data.user) {
    await supabase.from('user_roles').upsert({
      user_id: data.user.id,
      email: data.user.email,
      full_name: fullName.trim() || data.user.email,
      role: 'sales'
    });
  }
  return { message: 'Akun berhasil dibuat (peran awal: Sales). Silakan cek email verifikasi jika diaktifkan, lalu masuk.' };
}

export async function signOutUser() {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
  }
  try {
    localStorage.removeItem(LOCAL_SESSION_KEY);
  } catch {
    // Abaikan
  }
}
