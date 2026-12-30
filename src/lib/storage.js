import { supabase, isSupabaseConfigured } from './supabase.js';
import { compressLogoFile } from './format.js';

const BUCKET = 'mkj-assets';

/**
 * Upload gambar ke Supabase Storage (bucket: mkj-assets).
 * Jika Supabase belum dikonfigurasi, otomatis fallback ke base64 terkompresi lokal.
 */
export function uploadCompanyAsset(file, folder = 'logos', onSuccess, onError) {
  if (!file || !file.type.startsWith('image/')) {
    onError?.('Pilih file gambar (PNG, JPG, WebP, atau SVG).');
    return;
  }

  if (isSupabaseConfigured && supabase) {
    const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || 'png'}`;

    supabase.storage
      .from(BUCKET)
      .upload(filePath, file, { cacheControl: '3600', upsert: true })
      .then(({ error }) => {
        if (error) {
          // Fallback ke kompresi lokal jika bucket belum dibuat
          compressLogoFile(file, onSuccess, onError);
          return;
        }
        const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
        if (data?.publicUrl) {
          onSuccess(data.publicUrl, 'supabase-storage');
        } else {
          compressLogoFile(file, onSuccess, onError);
        }
      })
      .catch(() => compressLogoFile(file, onSuccess, onError));
    return;
  }

  compressLogoFile(file, (dataUrl) => onSuccess(dataUrl, 'local'), onError);
}
