import { Link } from 'react-router-dom';
import { ik, ikSrcSet } from '../lib/imagekit';
import { formatDate } from '../lib/utils';

export default function AlbumCard({ album }) {
  const date = formatDate(album.event_date);
  return (
    <Link to={`/album/${album.slug}`} className="album-card">
      <div className="album-thumb vf-hover">
        {album.cover_image ? (
          <img src={ik(album.cover_image, { w: 800 })} srcSet={ikSrcSet(album.cover_image, [480, 800, 1200])}
            sizes="(max-width: 700px) 100vw, 33vw" alt={album.title} loading="lazy" decoding="async" />
        ) : <div className="thumb-empty" />}
      </div>
      <h3>{album.title}</h3>
      {date && <time>{date}</time>}
    </Link>
  );
}
