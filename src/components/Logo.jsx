import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../lib/settings';
import { ik } from '../lib/imagekit';

// Uses the official logo file untouched (CSS only inverts the black artwork for dark backgrounds).
// If no logo has been supplied yet, a plain text wordmark is shown instead.
export default function Logo({ height = 38 }) {
  const { logo_url } = useSettings();
  const [failed, setFailed] = useState(false);
  const src = logo_url ? ik(logo_url, { h: height * 2 }) : '/logo.png';
  return (
    <Link to="/" className="logo" aria-label="Team Adhigraph, home">
      {failed ? (
        <span className="logo-text">ADHIGRAPH</span>
      ) : (
        <img src={src} alt="Team Adhigraph" className="logo-img" style={{ height }} onError={() => setFailed(true)} />
      )}
    </Link>
  );
}
