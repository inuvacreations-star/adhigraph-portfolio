import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { db } from '../lib/supabase';
import { deleteImageKitFiles, ik, uploadToImageKit } from '../lib/imagekit';
import { errorMessage } from '../lib/utils';

/* ---------- Toasts ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const notify = useCallback((message, type = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setItems((l) => [...l, { id, message: typeof message === 'string' ? message : errorMessage(message), type }]);
    setTimeout(() => setItems((l) => l.filter((x) => x.id !== id)), 4500);
  }, []);
  return (
    <ToastCtx.Provider value={notify}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Layout helpers ---------- */
export function Panel({ title, actions, children }) {
  return (
    <section className="panel">
      <div className="panel-head"><h2>{title}</h2><div className="panel-actions">{actions}</div></div>
      {children}
    </section>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="a-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}

/* ---------- Single image upload (covers, team, logo) ---------- */
export function ImageField({ label, value, onChange, folder = '/adhigraph', hint }) {
  const input = useRef(null);
  const [progress, setProgress] = useState(null);
  const notify = useToast();

  async function pick(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) return notify('Choose an image file (JPG, PNG or WebP).', 'err');
    setProgress(0);
    try {
      const res = await uploadToImageKit(file, { folder, onProgress: setProgress });
      onChange(res.url, res.fileId);
    } catch (e) { notify(e, 'err'); }
    setProgress(null);
  }

  return (
    <div className="a-field">
      <span>{label}</span>
      <div className="image-field">
        <div className="image-preview">
          {value ? <img src={ik(value, { w: 300 })} alt="" /> : <ImagePlus size={24} aria-hidden="true" />}
        </div>
        <div className="image-actions">
          <button type="button" className="a-btn" disabled={progress !== null} onClick={() => input.current?.click()}>
            {progress !== null ? <><Loader2 size={16} className="spin" /> Uploading {progress}%</> : value ? 'Replace image' : 'Upload image'}
          </button>
          {value && progress === null && (
            <button type="button" className="a-btn a-btn-quiet" onClick={() => onChange('', '')}><X size={16} /> Remove</button>
          )}
          {hint && <small>{hint}</small>}
        </div>
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
      </div>
    </div>
  );
}

/* ---------- ImageKit cleanup helpers ---------- */
export async function cleanupAlbumFiles(albumIds) {
  if (!albumIds.length) return;
  const { data } = await db().from('photos').select('imagekit_file_id').in('album_id', albumIds);
  await deleteImageKitFiles((data || []).map((p) => p.imagekit_file_id));
}

export async function nextOrder(table, filter) {
  let q = db().from(table).select('display_order').order('display_order', { ascending: false }).limit(1);
  if (filter) q = q.eq(filter[0], filter[1]);
  const { data } = await q;
  return (data?.[0]?.display_order ?? 0) + 1;
}

/** Swap display_order of two rows (used by move up/down buttons). */
export async function swapOrder(table, a, b) {
  const [r1, r2] = await Promise.all([
    db().from(table).update({ display_order: b.display_order }).eq('id', a.id),
    db().from(table).update({ display_order: a.display_order }).eq('id', b.id),
  ]);
  if (r1.error || r2.error) throw r1.error || r2.error;
}
