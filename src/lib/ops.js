/**
 * Operational Engine — Mustofa Kimia Jaya
 * Otomasi nomor dokumen, kartu stok (anti-minus), jurnal akuntansi otomatis, dan audit log.
 * Berjalan konsisten baik di mode Supabase maupun mode lokal.
 */

export function isServiceProduct(product) {
  if (!product) return false;
  return (
    String(product.cas || '').toUpperCase() === 'JASA' ||
    String(product.sku || '').toUpperCase().includes('JASA')
  );
}

export function nextDocumentNumber(state, prefix, existingList = []) {
  const year = new Date().getFullYear();
  const key = `${prefix}-${year}`;
  const counters = { ...(state.docCounters || {}) };

  let maxFromList = 0;
  const rx = new RegExp(`^${prefix}-${year}-(\\d+)$`);
  for (const row of existingList) {
    const m = String(row?.id || '').match(rx);
    if (m) maxFromList = Math.max(maxFromList, parseInt(m[1], 10) || 0);
  }

  const nextSeq = Math.max(counters[key] || 0, maxFromList) + 1;
  counters[key] = nextSeq;
  return {
    number: `${prefix}-${year}-${String(nextSeq).padStart(4, '0')}`,
    docCounters: counters
  };
}

export function appendAuditLog(state, session, { module, action, summary, details = {} }) {
  const entry = {
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    actorEmail: session?.email || 'system@mkj.local',
    actorName: session?.fullName || 'Sistem',
    actorRole: session?.role || 'owner',
    module,
    action,
    summary,
    details
  };
  const current = Array.isArray(state.auditLogs) ? state.auditLogs : [];
  return [entry, ...current].slice(0, 500);
}

export function applyStockMovement(state, session, { productId, type, qty, refNo = '-', note = '' }) {
  const products = state.products || [];
  const target = products.find((p) => p.id === productId);
  if (!target) {
    return { error: 'Produk tidak ditemukan.' };
  }
  const cleanQty = Math.max(0, Number(qty) || 0);
  if (cleanQty <= 0) {
    return { error: 'Jumlah harus lebih besar dari 0.' };
  }

  const service = isServiceProduct(target);
  if (type === 'out' && !service && target.stock < cleanQty) {
    return {
      error: `Stok "${target.name}" tidak mencukupi (tersedia ${target.stock} ${target.unit}, butuh ${cleanQty}).`
    };
  }

  const nextStock = service
    ? target.stock
    : type === 'in'
      ? target.stock + cleanQty
      : type === 'out'
        ? target.stock - cleanQty
        : cleanQty;

  const move = {
    id: `SM-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    date: new Date().toISOString(),
    productId: target.id,
    sku: target.sku,
    productName: target.name,
    unit: target.unit,
    type,
    qty: cleanQty,
    balanceAfter: nextStock,
    refNo,
    note: note || (type === 'in' ? 'Barang masuk' : type === 'out' ? 'Barang keluar' : 'Penyesuaian stok'),
    actor: session?.fullName || session?.email || 'Sistem'
  };

  const nextProducts = products.map((p) => (p.id === productId ? { ...p, stock: nextStock } : p));
  const nextMovements = [move, ...(state.stockMovements || [])].slice(0, 1000);
  const nextAudits = appendAuditLog(state, session, {
    module: 'Gudang & Stok',
    action: type === 'in' ? 'STOK_MASUK' : type === 'out' ? 'STOK_KELUAR' : 'STOK_OPNAME',
    summary: `${target.name}: ${type === 'in' ? '+' : type === 'out' ? '-' : '='}${cleanQty} ${target.unit} (saldo ${nextStock})`,
    details: { refNo, note }
  });

  return {
    state: {
      ...state,
      products: nextProducts,
      stockMovements: nextMovements,
      auditLogs: nextAudits
    },
    move
  };
}

export function appendJournalEntries(state, entries = []) {
  const existing = Array.isArray(state.journal) ? state.journal : [];
  let docCounters = { ...(state.docCounters || {}) };
  const added = [];

  for (const e of entries) {
    if (!e || !(Number(e.amount) > 0)) continue;
    const seqRes = nextDocumentNumber({ docCounters }, 'JU', [...existing, ...added]);
    docCounters = seqRes.docCounters;
    added.push({
      id: seqRes.number,
      date: e.date || new Date().toISOString().slice(0, 10),
      ref: e.ref || '-',
      desc: e.desc,
      debit: e.debit,
      credit: e.credit,
      amount: Math.round(Number(e.amount)),
      post: e.post || 'Operasional'
    });
  }

  return {
    journal: [...added, ...existing],
    docCounters
  };
}

export function createEmptyOperationalState(currentCompany) {
  return {
    company: { ...currentCompany },
    products: [],
    customers: [],
    suppliers: [],
    sales: [],
    shipments: [],
    projects: [],
    journal: [],
    stockMovements: [],
    auditLogs: [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actorEmail: 'owner@mkj.local',
        actorName: 'Owner',
        actorRole: 'owner',
        module: 'Pengaturan',
        action: 'GO_LIVE_RESET',
        summary: 'Data contoh (demo) dikosongkan. Sistem siap diisi data operasional asli.',
        details: {}
      }
    ],
    docCounters: {},
    sopChecklist: {}
  };
}
