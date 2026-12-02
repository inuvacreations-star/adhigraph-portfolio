import { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { db, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/hooks';
import { ik } from '../lib/imagekit';
import { slugify } from '../lib/utils';
import { Loading, ErrorState, Empty } from '../components/States';
import { Field, ImageField, Panel, Toggle, cleanupAlbumFiles, nextOrder, useToast } from './common';

const blank = { name: '', slug: '', description: '', cover_image: '', display_order: 0, is_active: true };

export default function CategoriesManager() {
  const { data, loading, error, reload } = useQuery(async () =>
    unwrap(await db().from('categories').select('*').order('display_order')), []);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const notify = useToast();
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function save(e) {
    e.preventDefault();
    if (!form.name.trim()) return notify('Enter a category name.', 'err');
    setSaving(true);
    try {
      const row = {
        name: form.name.trim(), slug: slugify(form.slug || form.name), description: form.description || null,
        cover_image: form.cover_image || null, display_order: Number(form.display_order) || 0, is_active: form.is_active,
      };
      if (form.id) unwrap(await db().from('categories').update(row).eq('id', form.id));
      else unwrap(await db().from('categories').insert(row));
      notify(form.id ? 'Category saved.' : 'Category created.');
      setForm(null); reload();
    } catch (err) { notify(err, 'err'); }
    setSaving(false);
  }

  async function remove(c) {
    if (!window.confirm(`Delete "${c.name}"? All its albums and photos will be deleted too. This cannot be undone.`)) return;
    try {
      const albums = unwrap(await db().from('albums').select('id').eq('category_id', c.id));
      await cleanupAlbumFiles(albums.map((a) => a.id));
      unwrap(await db().from('categories').delete().eq('id', c.id));
      notify('Category deleted.'); reload();
    } catch (err) { notify(err, 'err'); }
  }

  async function toggle(c) {
    try { unwrap(await db().from('categories').update({ is_active: !c.is_active }).eq('id', c.id)); reload(); }
    catch (err) { notify(err, 'err'); }
  }

  return (
    <>
      <h1 className="a-title">Categories</h1>
      <Panel title={form ? (form.id ? 'Edit category' : 'New category') : 'All categories'}
        actions={!form && <button className="a-btn a-btn-primary" onClick={async () => setForm({ ...blank, display_order: await nextOrder('categories') })}><Plus size={16} /> New category</button>}>
        {form ? (
          <form className="a-form" onSubmit={save}>
            <Field label="Name"><input value={form.name} onChange={(e) => set('name', e.target.value)} required /></Field>
            <Field label="Page address" hint={`/portfolio/${slugify(form.slug || form.name) || '...'}`}>
              <input value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="Created from the name" />
            </Field>
            <Field label="Description"><textarea rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} /></Field>
            <ImageField label="Cover image" value={form.cover_image} folder="/adhigraph/categories" onChange={(url) => set('cover_image', url)} />
            <Field label="Display order" hint="Lower numbers appear first.">
              <input type="number" value={form.display_order} onChange={(e) => set('display_order', e.target.value)} />
            </Field>
            <Toggle label="Active (visible on the website)" checked={form.is_active} onChange={(v) => set('is_active', v)} />
            <div className="form-actions">
              <button className="a-btn a-btn-primary" disabled={saving}>{saving ? 'Saving' : 'Save category'}</button>
              <button type="button" className="a-btn" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        ) : loading ? <Loading /> : error ? <ErrorState error={error} onRetry={reload} /> :
          !data.length ? <Empty title="No categories yet" /> : (
            <ul className="rows">
              {data.map((c) => (
                <li key={c.id} className="row">
                  <div className="row-thumb">{c.cover_image && <img src={ik(c.cover_image, { w: 160 })} alt="" />}</div>
                  <div className="row-main"><strong>{c.name}</strong><small>/portfolio/{c.slug} &nbsp; Order {c.display_order}</small></div>
                  <Toggle label={c.is_active ? 'Active' : 'Hidden'} checked={c.is_active} onChange={() => toggle(c)} />
                  <button className="a-icon" aria-label={`Edit ${c.name}`} onClick={() => setForm(c)}><Edit3 size={17} /></button>
                  <button className="a-icon danger" aria-label={`Delete ${c.name}`} onClick={() => remove(c)}><Trash2 size={17} /></button>
                </li>
              ))}
            </ul>
          )}
      </Panel>
    </>
  );
}
