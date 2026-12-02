import { db, unwrap } from './supabase';

// Public read API. Row Level Security guarantees only active/published rows are returned.
export const api = {
  async settings() {
    const rows = unwrap(await db().from('site_settings').select('setting_key,setting_value'));
    return Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
  },
  async categories() {
    return unwrap(await db().from('categories').select('*, albums(count)').eq('is_active', true).order('display_order'));
  },
  async category(slug) {
    return unwrap(await db().from('categories').select('*').eq('slug', slug).eq('is_active', true).maybeSingle());
  },
  async albumsByCategory(categoryId) {
    return unwrap(
      await db().from('albums').select('*').eq('category_id', categoryId).eq('is_published', true)
        .order('display_order').order('event_date', { ascending: false })
    );
  },
  async album(slug) {
    return unwrap(
      await db().from('albums').select('*, categories(name, slug)').eq('slug', slug).eq('is_published', true).maybeSingle()
    );
  },
  async photos(albumId) {
    return unwrap(await db().from('photos').select('*').eq('album_id', albumId).order('display_order'));
  },
  async videos(limit) {
    let q = db().from('videos').select('*').eq('is_published', true).order('display_order');
    if (limit) q = q.limit(limit);
    return unwrap(await q);
  },
  async team() {
    return unwrap(await db().from('team_members').select('*').eq('is_active', true).order('display_order'));
  },
  async submitInquiry(payload) {
    const { error } = await db().from('inquiries').insert(payload);
    if (error) throw error;
  },
};
