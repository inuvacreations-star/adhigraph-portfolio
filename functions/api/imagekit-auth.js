// GET /api/imagekit-auth: returns short-lived ImageKit upload credentials to signed-in admins.
// The private key never leaves this function.
import { json, requireAdmin } from '../_utils.js';

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function onRequestGet({ request, env }) {
  const { error } = await requireAdmin(request, env);
  if (error) return error;
  if (!env.IMAGEKIT_PRIVATE_KEY || !env.IMAGEKIT_PUBLIC_KEY) {
    return json({ error: 'ImageKit keys are not configured on the server.' }, 500);
  }
  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 30 * 60; // must be < 1 hour
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(env.IMAGEKIT_PRIVATE_KEY),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );
  const signature = toHex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(token + expire)));
  return json({ token, expire, signature, publicKey: env.IMAGEKIT_PUBLIC_KEY });
}
