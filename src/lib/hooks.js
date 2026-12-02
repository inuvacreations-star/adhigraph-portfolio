import { useCallback, useEffect, useState } from 'react';

export function useQuery(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    Promise.resolve()
      .then(fn)
      .then(
        (data) => !cancelled && setState({ data, loading: false, error: null }),
        (error) => !cancelled && setState({ data: null, loading: false, error })
      );
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

/** Sets document title, description, canonical and Open Graph tags for the current page. */
export function useSeo({ title, description, image } = {}) {
  useEffect(() => {
    const brand = 'Team Adhigraph';
    const fullTitle = title ? `${title} | ${brand}` : `${brand} | Photography & Cinematography in Sri Lanka`;
    document.title = fullTitle;
    const set = (selector, attr, value) => {
      if (!value) return;
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
        const m = selector.match(/\[(.+?)="(.+?)"\]/);
        if (m) el.setAttribute(m[1], m[2]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };
    set('meta[name="description"]', 'content', description);
    set('meta[property="og:title"]', 'content', fullTitle);
    set('meta[property="og:description"]', 'content', description);
    set('meta[property="og:image"]', 'content', image);
    set('meta[property="og:url"]', 'content', window.location.href);
    set('link[rel="canonical"]', 'href', window.location.origin + window.location.pathname);
  }, [title, description, image]);
}
