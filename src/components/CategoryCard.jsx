import { Link } from 'react-router-dom';
import { ik, ikSrcSet } from '../lib/imagekit';

export default function CategoryCard({ category }) {
  const count = category.albums?.[0]?.count ?? 0;
  return (
    <Link to={`/portfolio/${category.slug}`} className="cat-card vf-hover">
      {category.cover_image && (
        <img src={ik(category.cover_image, { w: 900 })} srcSet={ikSrcSet(category.cover_image, [600, 900, 1400])}
          sizes="(max-width: 800px) 100vw, 60vw" alt="" loading="lazy" decoding="async" />
      )}
      <div className="cat-shade" />
      <div className="cat-body">
        <h3>{category.name}</h3>
        {category.description && <p>{category.description}</p>}
        <span className="cat-meta">{count} {count === 1 ? 'album' : 'albums'} &nbsp;View gallery</span>
      </div>
    </Link>
  );
}
