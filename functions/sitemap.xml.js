// Dynamic sitemap built from published content (read with the public anon key, so RLS applies).
import { supabaseConfig } from './_utils.js';

export async function onRequestGet({ request, env }) {
  const origin = new URL(request.url).origin;
  const { url, anon } = supabaseConfig(env);
  const paths = ['/', '/portfolio', '/films', '/about', '/contact'];
  if (url && anon) {
    const get = async (q) => {
      try {
        const r = await fetch(`${url}/rest/v1/${q}`, { headers: { apikey: anon, Authorization: `Bearer ${anon}` } });
        return r.ok ? await r.json() : [];
      } catch { return []; }
    };
    const [cats, albums] = await Promise.all([
      get('categories?select=slug&is_active=eq.true'),
      get('albums?select=slug&is_published=eq.true'),
    ]);
    cats.forEach((c) => paths.push(`/portfolio/${c.slug}`));
    albums.forEach((a) => paths.push(`/album/${a.slug}`));
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${origin}${p}</loc></url>`)
    .join('\n')}\n</urlset>`;
  return new Response(xml, { headers: { 'content-type': 'application/xml', 'cache-control': 'public, max-age=3600' } });
}
