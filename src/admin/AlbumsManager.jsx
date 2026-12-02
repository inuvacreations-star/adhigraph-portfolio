import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Images, Plus, Trash2 } from 'lucide-react';
import { db, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/hooks';
import { ik } from '../lib/imagekit';
import { formatDate, slugify } from '../lib/utils';
import { Loading, ErrorState, Empty } from '../components/States';
import { Field, ImageField, Panel, Toggle, cleanupAlbumFiles, nextOrder, useToast } from './common';

const blank = { category_id: '', title: '', slug: '', description: '', cover_image: '', event_date: '', is_published: false, display_order: 0 };

export default function AlbumsManager() {
  const { data, loading, error, reload } = useQuery(async () => ({
    cats: unwrap(await db().from('categories').select('id,name').order('display_order')),
    albums: unwrap(await db().from('albums').select('*, categories(name)').order('created_at', { ascending: false })),
  }), []);
  const [form, setForm] = useState(null);
  const [filter, setFilter] = useState('');
  const [saving, setSaving] = useState(false);
  const notify = useToast();
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function save(e) {
    e.preventDefault();
    if (!form.category_id) return notify('Select a category.', 'err');
    if (!form.title.trim()) return notify('Enter an album title.', 'err');
    setSaving(true);
    try {
      const row = {
        category_id: form.category_id, title: form.title.trim(), slug: slugify(form.slug || form.title),
        description: form.description || null, cover_image: form.cover_image || null,
        event_date: form.event_date || null, is_published: form.is_published, display_order: Number(form.display_order) || 0,
      };
      if (form.id) unwrap(await db().from('albums').update(row).eq('id', form.id));
      else unwrap(await db().from('albums').insert(row));
      notify(form.id ? 'Album saved.' : 'Album created. Add photographs next.');
      setForm(null); reload();
    } catch (err) { notify(err, 'err'); }
    setSaving(false);
  }

  async function remove(a) {
    if (!window.confirm(`Delete "${a.title}" and all its photographs? This cannot be undone.`)) return;
    try {
      await cleanupAlbumFiles([a.id]);
      unwrap(await db().from('albums').delete().eq('id', a.id));
      notify('Album deleted.'); reload();
    } catch (err) { notify(err, 'err'); }
  }

  async function togglePublish(a) {
    try { unwrap(await db().from('albums').update({ is_published: !a.is_published }).eq('id', a.id)); notify(a.is_published ? 'Album unpublished.' : 'Album published.'); reload(); }
    catch (err) { notify(err, 'err'); }
  }

  const shown = data?.albums.filter((a) => !filter || a.category_id === filter) || [];

  return (
    <>
      <h1 className="a-title">Albums</h1>
      <Panel title={form ? (form.id ? 'Edit album' : 'New album') : 'All albums'}
        actions={!form && (
          <>
            <select className="a-select" aria-label="Filter by category" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All categories</option>
              {data?.cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button className="a-btn a-btn-primary" onClick={async () => setForm({ ...blank, category_id: filter, display_order: await nextOrder('albums') })}><Plus size={16} /> New album</button>
          </>
        )}>
        {form ? (
          <form className="a-form" onSubmit={save}>
            <Field label="Category">
              <select value={form.category_id} onChange={(e) => set('category_id', e.target.value)} required>
                <option value="">Select a category</option>
                {data.cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Album title"><input value={form.title} onChange={(e) => set('title', e.target.value)} required /></Field>
            <Field label="Page address" hint={`/album/${slugify(form.slug || form.title) || '...'}`}>
              <input value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="Created from the title" />
            </Field>
            <Field label="Description"><textarea rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} /></Field>
            <ImageField label="Cover image" value={form.cover_image} folder="/adhigraph/albums" onChange={(url) => set('cover_image', url)}
              hint="You can also pick the cover from the album's photos." />
            <Field label="Event date"><input type="date" value={form.event_date || ''} onChange={(e) => set('event_date', e.target.value)} /></Field>
            <Field label="Display order" hint="Lower numbers appear first."><input type="number" value={form.display_order} onChange={(e) => set('display_order', e.target.value)} /></Field>
            <Toggle label="Published (visible on the website)" checked={form.is_published} onChange={(v) => set('is_published', v)} />
            <div className="form-actions">
              <button className="a-btn a-btn-primary" disabled={saving}>{saving ? 'Saving' : 'Save album'}</button>
              <button type="button" className="a-btn" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        ) : loading ? <Loading /> : error ? <ErrorState error={error} onRetry={reload} /> :
          !shown.length ? <Empty title="No albums yet" text={data.cats.length ? 'Create your first album.' : 'Create a category first, then add albums to it.'} /> : (
            <ul className="rows">
              {shown.map((a) => (
                <li key={a.id} className="row">
                  <div className="row-thumb">{a.cover_image && <img src={ik(a.cover_image, { w: 160 })} alt="" />}</div>
                  <div className="row-main"><strong>{a.title}</strong><small>{a.categories?.name}{a.event_date ? ` \u00A0 ${formatDate(a.event_date)}` : ''}</small></div>
                  <Toggle label={a.is_published ? 'Published' : 'Draft'} checked={a.is_published} onChange={() => togglePublish(a)} />
                  <Link className="a-icon" aria-label={`Manage photos in ${a.title}`} to={`/admin/photos?album=${a.id}`}><Images size={17} /></Link>
                  <button className="a-icon" aria-label={`Edit ${a.title}`} onClick={() => setForm({ ...a })}><Edit3 size={17} /></button>
                  <button className="a-icon danger" aria-label={`Delete ${a.title}`} onClick={() => remove(a)}><Trash2 size={17} /></button>
                </li>
              ))}
            </ul>
          )}
      </Panel>
    </>
  );
}
