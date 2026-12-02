import { useCallback, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Star, Trash2, UploadCloud } from 'lucide-react';
import { db, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/hooks';
import { deleteImageKitFiles, ik, uploadToImageKit } from '../lib/imagekit';
import { Loading, ErrorState } from '../components/States';
import { Panel, useToast } from './common';

const MAX_BYTES = 25 * 1024 * 1024;
const CONCURRENCY = 3;

export default function PhotosManager() {
  const [params, setParams] = useSearchParams();
  const albumId = params.get('album') || '';
  const notify = useToast();
  const [queue, setQueue] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [dragId, setDragId] = useState(null);
  const input = useRef(null);

  const albums = useQuery(async () => unwrap(await db().from('albums').select('id,title,cover_image,categories(name)').order('created_at', { ascending: false })), []);
  const photos = useQuery(async () => {
    if (!albumId) return [];
    return unwrap(await db().from('photos').select('*').eq('album_id', albumId).order('display_order'));
  }, [albumId]);

  const album = albums.data?.find((a) => a.id === albumId);
  const list = photos.data || [];

  const patchQueue = (id, patch) => setQueue((q) => q.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const uploadFiles = useCallback(async (files) => {
    const imgs = [...files].filter((f) => f.type.startsWith('image/'));
    const skipped = files.length - imgs.length;
    if (skipped) notify(`${skipped} file${skipped > 1 ? 's were' : ' was'} skipped because they are not images.`, 'err');
    if (!imgs.length) return;
    const items = imgs.map((file) => ({ id: crypto.randomUUID(), file, name: file.name, progress: 0, status: 'waiting' }));
    setQueue((q) => [...q, ...items]);

    const { data: last } = await db().from('photos').select('display_order').eq('album_id', albumId).order('display_order', { ascending: false }).limit(1);
    let order = last?.[0]?.display_order ?? 0;
    const orders = new Map(items.map((it) => [it.id, ++order]));
    let coverSet = Boolean(album?.cover_image);
    let cursor = 0;

    async function worker() {
      while (cursor < items.length) {
        const it = items[cursor++];
        if (it.file.size > MAX_BYTES) { patchQueue(it.id, { status: 'error', error: 'File is larger than 25 MB.' }); continue; }
        patchQueue(it.id, { status: 'uploading' });
        try {
          const res = await uploadToImageKit(it.file, { folder: `/adhigraph/albums/${albumId}`, onProgress: (p) => patchQueue(it.id, { progress: p }) });
          unwrap(await db().from('photos').insert({
            album_id: albumId, image_url: res.url, imagekit_file_id: res.fileId, thumbnail_url: ik(res.url, { w: 600 }),
            width: res.width, height: res.height, alt_text: album?.title || null, display_order: orders.get(it.id),
          }));
          if (!coverSet) {
            coverSet = true;
            await db().from('albums').update({ cover_image: res.url }).eq('id', albumId);
          }
          patchQueue(it.id, { status: 'done', progress: 100 });
        } catch (e) { patchQueue(it.id, { status: 'error', error: e.message }); }
      }
    }
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, worker));
    photos.reload(); albums.reload();
    setTimeout(() => setQueue((q) => q.filter((x) => x.status === 'error')), 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [albumId, album, notify]);

  async function persistOrder(next) {
    const changed = next.map((p, i) => ({ id: p.id, display_order: i + 1, was: p.display_order })).filter((p) => p.display_order !== p.was);
    try {
      const res = await Promise.all(changed.map((p) => db().from('photos').update({ display_order: p.display_order }).eq('id', p.id)));
      res.forEach((r) => { if (r.error) throw r.error; });
    } catch (e) { notify(e, 'err'); }
    photos.reload();
  }

  const move = (from, to) => {
    if (to < 0 || to >= list.length) return;
    const next = [...list]; const [m] = next.splice(from, 1); next.splice(to, 0, m);
    persistOrder(next);
  };

  async function setCover(p) {
    try { unwrap(await db().from('albums').update({ cover_image: p.image_url }).eq('id', albumId)); notify('Album cover updated.'); albums.reload(); }
    catch (e) { notify(e, 'err'); }
  }

  async function remove(p) {
    if (!window.confirm('Delete this photograph? This cannot be undone.')) return;
    try {
      unwrap(await db().from('photos').delete().eq('id', p.id));
      await deleteImageKitFiles([p.imagekit_file_id]);
      notify('Photograph deleted.'); photos.reload();
    } catch (e) { notify(e, 'err'); }
  }

  async function saveAlt(p, value) {
    if (value === (p.alt_text || '')) return;
    const { error } = await db().from('photos').update({ alt_text: value || null }).eq('id', p.id);
    if (error) notify(error, 'err'); else notify('Description saved.');
  }

  return (
    <>
      <h1 className="a-title">Photos</h1>
      <Panel title="Album"
        actions={
          <select className="a-select" aria-label="Select album" value={albumId} onChange={(e) => setParams(e.target.value ? { album: e.target.value } : {})}>
            <option value="">Select an album</option>
            {albums.data?.map((a) => <option key={a.id} value={a.id}>{a.title}{a.categories?.name ? ` (${a.categories.name})` : ''}</option>)}
          </select>
        }>
        {albums.loading ? <Loading /> : albums.error ? <ErrorState error={albums.error} onRetry={albums.reload} /> :
          !albumId ? <p className="a-note">Select an album to upload and arrange its photographs. {albums.data.length === 0 && 'Create an album first.'}</p> : (
            <>
              <div className={`dropzone ${dragOver ? 'over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length) uploadFiles([...e.dataTransfer.files]); }}>
                <UploadCloud size={30} aria-hidden="true" />
                <p><strong>Drag photographs here</strong> or</p>
                <button className="a-btn a-btn-primary" onClick={() => input.current?.click()}>Select files</button>
                <small>JPG, PNG or WebP, up to 25 MB each. Select as many as you like.</small>
                <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { const picked = [...e.target.files]; e.target.value = ''; if (picked.length) uploadFiles(picked); }} />
              </div>

              {queue.length > 0 && (
                <ul className="queue" aria-label="Upload progress">
                  {queue.map((q) => (
                    <li key={q.id} className={q.status}>
                      <span className="q-name">{q.name}</span>
                      <span className="q-bar"><i style={{ width: `${q.progress}%` }} /></span>
                      <span className="q-status">{q.status === 'error' ? q.error : q.status === 'done' ? 'Uploaded' : q.status === 'waiting' ? 'Waiting' : `${q.progress}%`}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
      </Panel>

      {albumId && (
        <Panel title={`Photographs (${list.length})`}>
          {photos.loading ? <Loading /> : photos.error ? <ErrorState error={photos.error} onRetry={photos.reload} /> :
            !list.length ? <p className="a-note">No photographs yet. Upload some above.</p> : (
              <>
                <p className="a-note">Drag a photo to reorder it, or use the arrows. The starred photo is the album cover.</p>
                <ul className="photo-grid">
                  {list.map((p, i) => (
                    <li key={p.id} draggable className={`photo ${dragId === p.id ? 'dragging' : ''}`}
                      onDragStart={() => setDragId(p.id)} onDragEnd={() => setDragId(null)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { e.preventDefault(); const from = list.findIndex((x) => x.id === dragId); setDragId(null); if (from > -1 && from !== i) move(from, i); }}>
                      <img src={ik(p.image_url, { w: 400 })} alt={p.alt_text || ''} loading="lazy" draggable={false} />
                      {album?.cover_image === p.image_url && <span className="cover-tag">Cover</span>}
                      <div className="photo-bar">
                        <button className="a-icon" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, i - 1)}><ArrowLeft size={16} /></button>
                        <button className="a-icon" aria-label="Move later" disabled={i === list.length - 1} onClick={() => move(i, i + 1)}><ArrowRight size={16} /></button>
                        <button className="a-icon" aria-label="Set as album cover" onClick={() => setCover(p)}><Star size={16} /></button>
                        <button className="a-icon danger" aria-label="Delete photo" onClick={() => remove(p)}><Trash2 size={16} /></button>
                      </div>
                      <input className="alt-input" aria-label="Photo description" placeholder="Describe this photo" defaultValue={p.alt_text || ''} onBlur={(e) => saveAlt(p, e.target.value.trim())} />
                    </li>
                  ))}
                </ul>
              </>
            )}
        </Panel>
      )}
    </>
  );
}
