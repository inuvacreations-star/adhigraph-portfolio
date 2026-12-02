import { supabase } from './supabase';

const ENDPOINT = (import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT || '').replace(/\/$/, '');

/** Build an optimized ImageKit URL. Non-ImageKit URLs are returned unchanged. */
export function ik(url, { w, h, q = 80 } = {}) {
  if (!url) return '';
  if (!ENDPOINT || !url.startsWith(ENDPOINT)) return url;
  const tr = ['f-auto', `q-${q}`];
  if (w) tr.push(`w-${w}`);
  if (h) tr.push(`h-${h}`);
  return `${url.split('?')[0]}?tr=${tr.join(',')}`;
}

export function ikSrcSet(url, widths = [480, 800, 1200, 1800]) {
  if (!url || !ENDPOINT || !url.startsWith(ENDPOINT)) return undefined;
  return widths.map((w) => `${ik(url, { w })} ${w}w`).join(', ');
}

async function authHeader() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('You are signed out. Sign in again.');
  return { Authorization: `Bearer ${token}` };
}

async function getUploadAuth() {
  const res = await fetch('/api/imagekit-auth', { headers: await authHeader() });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Could not get upload permission from the server.');
  return body;
}

/**
 * Upload one file straight from the browser to ImageKit using a server-signed token.
 * Resolves { url, fileId, width, height }.
 */
export async function uploadToImageKit(file, { folder = '/adhigraph', onProgress } = {}) {
  const auth = await getUploadAuth();
  const form = new FormData();
  form.append('file', file);
  form.append('fileName', file.name);
  form.append('publicKey', auth.publicKey);
  form.append('signature', auth.signature);
  form.append('expire', String(auth.expire));
  form.append('token', auth.token);
  form.append('folder', folder);
  form.append('useUniqueFileName', 'true');

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'https://upload.imagekit.io/api/v1/files/upload');
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new Error('Network error while uploading.'));
    xhr.onload = () => {
      let body = {};
      try { body = JSON.parse(xhr.responseText); } catch { /* ignore */ }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ url: body.url, fileId: body.fileId, width: body.width, height: body.height });
      } else {
        reject(new Error(body.message || `Upload failed (${xhr.status}).`));
      }
    };
    xhr.send(form);
  });
}

/** Best-effort removal of files from ImageKit. Never throws. */
export async function deleteImageKitFiles(fileIds = []) {
  const headers = { ...(await authHeader()), 'content-type': 'application/json' };
  await Promise.all(
    fileIds.filter(Boolean).map((fileId) =>
      fetch('/api/imagekit-delete', { method: 'POST', headers, body: JSON.stringify({ fileId }) }).catch(() => null)
    )
  );
}
