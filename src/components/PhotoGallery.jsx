import { useState } from 'react';
import Lightbox from './Lightbox';
import { ik, ikSrcSet } from '../lib/imagekit';

export default function PhotoGallery({ photos }) {
  const [open, setOpen] = useState(null);
  return (
    <>
      <div className="masonry">
        {photos.map((p, i) => (
          <button key={p.id} className="masonry-item vf-hover" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
            <img src={ik(p.image_url, { w: 700 })} srcSet={ikSrcSet(p.image_url, [400, 700, 1100])}
              sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw"
              width={p.width || undefined} height={p.height || undefined}
              style={p.width && p.height ? { aspectRatio: `${p.width} / ${p.height}` } : undefined}
              alt={p.alt_text || ''} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      {open !== null && <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
