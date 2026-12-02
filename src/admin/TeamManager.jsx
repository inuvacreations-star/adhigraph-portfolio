import { useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-react';
import { db, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/hooks';
import { deleteImageKitFiles, ik } from '../lib/imagekit';
import { Loading, ErrorState, Empty } from '../components/States';
import { Field, ImageField, Panel, Toggle, nextOrder, swapOrder, useToast } from './common';

const blank = { name: '', role: '', description: '', image_url: '', imagekit_file_id: '', display_order: 0, is_active: true };

export default function TeamManager() {
  const { data, loading, error, reload } = useQuery(async () => unwrap(await db().from('team_members').select('*').order('display_order')), []);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const notify = useToast();
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function save(e) {
    e.preventDefault();
    if (!form.name.trim()) return notify('Enter a name.', 'err');
    setSaving(true);
    try {
      const row = {
        name: form.name.trim(), role: form.role || null, description: form.description || null,
        image_url: form.image_url || null, imagekit_file_id: form.imagekit_file_id || null,
        display_order: Number(form.display_order) || 0, is_active: form.is_active,
      };
      if (form.id) unwrap(await db().from('team_members').update(row).eq('id', form.id));
      else unwrap(await db().from('team_members').insert(row));
      notify(form.id ? 'Team member saved.' : 'Team member added.');
      setForm(null); reload();
    } catch (err) { notify(err, 'err'); }
    setSaving(false);
  }

  async function remove(m) {
    if (!window.confirm(`Remove ${m.name} from the team?`)) return;
    try {
      unwrap(await db().from('team_members').delete().eq('id', m.id));
      await deleteImageKitFiles([m.imagekit_file_id]);
      notify('Team member removed.'); reload();
    } catch (err) { notify(err, 'err'); }
  }
  async function move(i, d) {
    const other = data[i + d]; if (!other) return;
    try { await swapOrder('team_members', data[i], other); reload(); } catch (err) { notify(err, 'err'); }
  }

  return (
    <>
      <h1 className="a-title">Team members</h1>
      <Panel title={form ? (form.id ? 'Edit team member' : 'Add team member') : 'The team'}
        actions={!form && <button className="a-btn a-btn-primary" onClick={async () => setForm({ ...blank, display_order: await nextOrder('team_members') })}><Plus size={16} /> Add member</button>}>
        {form ? (
          <form className="a-form" onSubmit={save}>
            <ImageField label="Profile photo" value={form.image_url} folder="/adhigraph/team"
              onChange={(url, fileId) => setForm((f) => ({ ...f, image_url: url, imagekit_file_id: fileId }))} />
            <Field label="Name"><input value={form.name} onChange={(e) => set('name', e.target.value)} required /></Field>
            <Field label="Role"><input value={form.role || ''} onChange={(e) => set('role', e.target.value)} placeholder="Lead photographer" /></Field>
            <Field label="Short bio"><textarea rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} /></Field>
            <Field label="Display order" hint="Lower numbers appear first."><input type="number" value={form.display_order} onChange={(e) => set('display_order', e.target.value)} /></Field>
            <Toggle label="Active (visible on the website)" checked={form.is_active} onChange={(v) => set('is_active', v)} />
            <div className="form-actions">
              <button className="a-btn a-btn-primary" disabled={saving}>{saving ? 'Saving' : 'Save member'}</button>
              <button type="button" className="a-btn" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        ) : loading ? <Loading /> : error ? <ErrorState error={error} onRetry={reload} /> :
          !data.length ? <Empty title="No team members yet" /> : (
            <ul className="rows">
              {data.map((m, i) => (
                <li key={m.id} className="row">
                  <div className="row-thumb round">{m.image_url && <img src={ik(m.image_url, { w: 160 })} alt="" />}</div>
                  <div className="row-main"><strong>{m.name}</strong><small>{m.role || 'No role'}</small></div>
                  <span className={`pill ${m.is_active ? 'on' : ''}`}>{m.is_active ? 'Active' : 'Hidden'}</span>
                  <button className="a-icon" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={17} /></button>
                  <button className="a-icon" aria-label="Move down" disabled={i === data.length - 1} onClick={() => move(i, 1)}><ArrowDown size={17} /></button>
                  <button className="a-icon" aria-label={`Edit ${m.name}`} onClick={() => setForm({ ...m })}><Edit3 size={17} /></button>
                  <button className="a-icon danger" aria-label={`Remove ${m.name}`} onClick={() => remove(m)}><Trash2 size={17} /></button>
                </li>
              ))}
            </ul>
          )}
      </Panel>
    </>
  );
}
