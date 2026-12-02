import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-react';
import { db, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/hooks';
import { extractYouTubeId, youtubeThumbnail } from '../lib/youtube';
import { Loading, ErrorState, Empty } from '../components/States';
import { Field, Panel, Toggle, nextOrder, swapOrder, useToast } from './common';

const blank = { title: '', description: '', category: '', youtube_url: '', display_order: 0, is_published: true };

export default function VideosManager() {
  const { data, loading, error, reload } = useQuery(async () => unwrap(await db().from('videos').select('*').order('display_order')), []);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const notify = useToast();
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const videoId = useMemo(() => (form ? extractYouTubeId(form.youtube_url) : null), [form]);
  const categories = [...new Set((data || []).map((v) => v.category).filter(Boolean))];

  async function save(e) {
    e.preventDefault();
    if (!videoId) return notify('Paste a valid YouTube link.', 'err');
    if (!form.title.trim()) return notify('Enter a video title.', 'err');
    setSaving(true);
    try {
      const row = {
        title: form.title.trim(), description: form.description || null, category: form.category.trim() || null,
        youtube_url: form.youtube_url.trim(), youtube_video_id: videoId, thumbnail_url: youtubeThumbnail(videoId),
        display_order: Number(form.display_order) || 0, is_published: form.is_published,
      };
      if (form.id) unwrap(await db().from('videos').update(row).eq('id', form.id));
      else unwrap(await db().from('videos').insert(row));
      notify(form.id ? 'Video saved.' : 'Video added.');
      setForm(null); reload();
    } catch (err) { notify(err, 'err'); }
    setSaving(false);
  }

  async function remove(v) {
    if (!window.confirm(`Delete "${v.title}"?`)) return;
    try { unwrap(await db().from('videos').delete().eq('id', v.id)); notify('Video deleted.'); reload(); }
    catch (err) { notify(err, 'err'); }
  }
  async function toggle(v) {
    try { unwrap(await db().from('videos').update({ is_published: !v.is_published }).eq('id', v.id)); reload(); }
    catch (err) { notify(err, 'err'); }
  }
  async function move(i, d) {
    const other = data[i + d]; if (!other) return;
    try { await swapOrder('videos', data[i], other); reload(); } catch (err) { notify(err, 'err'); }
  }

  return (
    <>
      <h1 className="a-title">YouTube videos</h1>
      <Panel title={form ? (form.id ? 'Edit video' : 'Add video') : 'All videos'}
        actions={!form && <button className="a-btn a-btn-primary" onClick={async () => setForm({ ...blank, display_order: await nextOrder('videos') })}><Plus size={16} /> Add video</button>}>
        {form ? (
          <form className="a-form" onSubmit={save}>
            <Field label="YouTube link" hint={form.youtube_url ? (videoId ? `Video ID: ${videoId}` : 'This does not look like a YouTube link.') : 'Paste any YouTube link, for example https://youtu.be/...'}>
              <input value={form.youtube_url} onChange={(e) => set('youtube_url', e.target.value)} placeholder="https://www.youtube.com/watch?v=..." required />
            </Field>
            {videoId && <img className="yt-preview" src={youtubeThumbnail(videoId)} alt="Video thumbnail preview" />}
            <Field label="Title"><input value={form.title} onChange={(e) => set('title', e.target.value)} required /></Field>
            <Field label="Description"><textarea rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} /></Field>
            <Field label="Category" hint="For example Wedding Film or Highlights.">
              <input list="video-cats" value={form.category || ''} onChange={(e) => set('category', e.target.value)} />
              <datalist id="video-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
            <Field label="Display order" hint="Lower numbers appear first."><input type="number" value={form.display_order} onChange={(e) => set('display_order', e.target.value)} /></Field>
            <Toggle label="Published (visible on the website)" checked={form.is_published} onChange={(v) => set('is_published', v)} />
            <div className="form-actions">
              <button className="a-btn a-btn-primary" disabled={saving}>{saving ? 'Saving' : 'Save video'}</button>
              <button type="button" className="a-btn" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        ) : loading ? <Loading /> : error ? <ErrorState error={error} onRetry={reload} /> :
          !data.length ? <Empty title="No videos yet" text="Add your first YouTube video." /> : (
            <ul className="rows">
              {data.map((v, i) => (
                <li key={v.id} className="row">
                  <div className="row-thumb wide"><img src={v.thumbnail_url || youtubeThumbnail(v.youtube_video_id)} alt="" /></div>
                  <div className="row-main"><strong>{v.title}</strong><small>{v.category || 'No category'}</small></div>
                  <Toggle label={v.is_published ? 'Published' : 'Draft'} checked={v.is_published} onChange={() => toggle(v)} />
                  <button className="a-icon" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={17} /></button>
                  <button className="a-icon" aria-label="Move down" disabled={i === data.length - 1} onClick={() => move(i, 1)}><ArrowDown size={17} /></button>
                  <button className="a-icon" aria-label={`Edit ${v.title}`} onClick={() => setForm({ ...v })}><Edit3 size={17} /></button>
                  <button className="a-icon danger" aria-label={`Delete ${v.title}`} onClick={() => remove(v)}><Trash2 size={17} /></button>
                </li>
              ))}
            </ul>
          )}
      </Panel>
    </>
  );
}
