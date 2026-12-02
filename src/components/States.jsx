import { AlertTriangle, ImageOff } from 'lucide-react';

export function Loading({ label = 'Loading' }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="state state-error" role="alert">
      <AlertTriangle size={22} aria-hidden="true" />
      <p>{error?.message || 'Something went wrong while loading this content.'}</p>
      {onRetry && <button className="btn btn-ghost" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Empty({ title = 'Nothing here yet', text }) {
  return (
    <div className="state">
      <ImageOff size={22} aria-hidden="true" />
      <strong>{title}</strong>
      {text && <p>{text}</p>}
    </div>
  );
}
