// Shared helpers for Pages Functions. Exports no onRequest handlers, so it is not a route.
export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export const supabaseConfig = (env) => ({
  url: env.SUPABASE_URL || env.VITE_SUPABASE_URL,
  anon: env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY,
});

// Verifies the caller's Supabase session AND that they are in public.admin_users.
// Uses only the anon key + the caller's own JWT, so no service-role key is needed.
export async function requireAdmin(request, env) {
  const { url, anon } = supabaseConfig(env);
  if (!url || !anon) return { error: json({ error: 'Server is missing Supabase configuration.' }, 500) };
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return { error: json({ error: 'Not signed in.' }, 401) };
  const headers = { apikey: anon, Authorization: auth };
  const user = await fetch(`${url}/auth/v1/user`, { headers });
  if (!user.ok) return { error: json({ error: 'Session expired. Sign in again.' }, 401) };
  const rpc = await fetch(`${url}/rest/v1/rpc/is_admin`, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json' },
    body: '{}',
  });
  if (!rpc.ok || (await rpc.json()) !== true) {
    return { error: json({ error: 'This account is not an administrator.' }, 403) };
  }
  return {};
}
