export function formatRp(num) {
  return 'Rp ' + (Number(num) || 0).toLocaleString('id-ID');
}

export function formatRpDot(num) {
  return 'Rp. ' + (Number(num) || 0).toLocaleString('id-ID');
}

export function formatShortRp(num) {
  const val = Number(num) || 0;
  if (val >= 1e9) return 'Rp ' + (val / 1e9).toFixed(1).replace('.', ',') + ' M';
  if (val >= 1e6) return 'Rp ' + (val / 1e6).toFixed(1).replace('.', ',') + ' jt';
  if (val >= 1e3) return 'Rp ' + (val / 1e3).toFixed(0) + ' rb';
  return formatRp(val);
}

export function formatDate(iso) {
  if (!iso) return '-';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const m = parseInt(parts[1], 10) - 1;
  return `${parts[2]} ${months[m] || parts[1]} ${parts[0]}`;
}

export function formatDateLong(iso) {
  if (!iso) return '-';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const m = parseInt(parts[1], 10) - 1;
  return `${parseInt(parts[2], 10)} ${months[m] || parts[1]} ${parts[0]}`;
}

export function daysUntil(isoDate) {
  if (!isoDate) return 9999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(isoDate + 'T00:00:00');
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
}

export function getStockStatus(p) {
  if (p.stock <= Math.max(2, Math.floor(p.minStock * 0.5))) {
    return { label: 'Kritis', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
  if (p.stock <= p.minStock) {
    return { label: 'Menipis', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
  }
  return { label: 'Aman', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
}

export function generateId(prefix, existingList = []) {
  let max = 0;
  existingList.forEach((item) => {
    const match = String(item.id || '').match(/(\d+)$/);
    if (match) max = Math.max(max, parseInt(match[1], 10));
  });
  return `${prefix}-${String(max + 1).padStart(3, '0')}`;
}

export function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 100);
}

export function compressLogoFile(file, onSuccess, onError) {
  if (!file || !file.type.startsWith('image/')) {
    onError?.('Pilih file gambar (PNG, JPG, WebP, atau SVG).');
    return;
  }
  if (file.type === 'image/svg+xml' || file.size <= 120 * 1024) {
    const reader = new FileReader();
    reader.onload = (ev) => onSuccess(ev.target.result);
    reader.onerror = () => onError?.('Gagal membaca file gambar.');
    reader.readAsDataURL(file);
    return;
  }
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const maxSize = 320;
      let w = img.width;
      let h = img.height;
      if (w > maxSize || h > maxSize) {
        if (w >= h) {
          h = Math.round((h * maxSize) / w);
          w = maxSize;
        } else {
          w = Math.round((w * maxSize) / h);
          h = maxSize;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      onSuccess(canvas.toDataURL(outType, 0.85));
    };
    img.onerror = () => onError?.('Format gambar tidak didukung.');
    img.src = ev.target.result;
  };
  reader.onerror = () => onError?.('Gagal membaca file gambar.');
  reader.readAsDataURL(file);
}
