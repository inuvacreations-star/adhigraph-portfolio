import { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ik, ikSrcSet } from '../lib/imagekit';

export default function Lightbox({ photos, index, onClose, onIndex }) {
  const touchX = useRef(null);
  const closeRef = useRef(null);
  const total = photos.length;
  const go = useCallback((d) => onIndex((index + d + total) % total), [index, total, onIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [go, onClose]);

  // Preload neighbours so next/previous feels instant.
  useEffect(() => {
    [1, -1].forEach((d) => {
      const p = photos[(index + d + total) % total];
      if (p) new Image().src = ik(p.image_url, { w: 2000 });
    });
  }, [index, photos, total]);

  const photo = photos[index];
  if (!photo) return null;

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer"
      onClick={onClose}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}>
      <button ref={closeRef} className="lb-btn lb-close" aria-label="Close" onClick={onClose}><X size={26} /></button>
      <span className="lb-count" aria-live="polite">{index + 1} / {total}</span>
      {total > 1 && (
        <>
          <button className="lb-btn lb-prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); go(-1); }}><ChevronLeft size={30} /></button>
          <button className="lb-btn lb-next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1); }}><ChevronRight size={30} /></button>
        </>
      )}
      <img key={photo.id} className="lb-img" onClick={(e) => e.stopPropagation()}
        src={ik(photo.image_url, { w: 2000 })} srcSet={ikSrcSet(photo.image_url, [1000, 1600, 2400])}
        sizes="100vw" alt={photo.alt_text || ''} />
    </div>
  );
}
