const ID = /^[A-Za-z0-9_-]{11}$/;

export function extractYouTubeId(input = '') {
  const value = input.trim();
  if (ID.test(value)) return value;
  try {
    const u = new URL(value.startsWith('http') ? value : `https://${value}`);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return ID.test(u.pathname.slice(1, 12)) ? u.pathname.slice(1, 12) : null;
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const v = u.searchParams.get('v');
      if (v && ID.test(v)) return v;
      const m = u.pathname.match(/\/(embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/);
      if (m) return m[2];
    }
  } catch { /* not a URL */ }
  return null;
}

export const youtubeThumbnail = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const youtubeEmbed = (id) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
