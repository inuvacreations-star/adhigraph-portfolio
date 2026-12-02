// POST /api/imagekit-delete { fileId }: removes a file from ImageKit (admins only).
import { json, requireAdmin } from '../_utils.js';

export async function onRequestPost({ request, env }) {
  const { error } = await requireAdmin(request, env);
  if (error) return error;
  if (!env.IMAGEKIT_PRIVATE_KEY) return json({ error: 'ImageKit keys are not configured on the server.' }, 500);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  const fileId = String(body?.fileId || '');
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(fileId)) return json({ error: 'Invalid file id.' }, 400);
  const res = await fetch(`https://api.imagekit.io/v1/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: 'Basic ' + btoa(env.IMAGEKIT_PRIVATE_KEY + ':') },
  });
  if (res.ok || res.status === 404) return json({ ok: true });
  return json({ error: 'ImageKit could not delete the file.' }, 502);
}
