import { Link, useParams } from 'react-router-dom';
import PageHeader from './PageHeader';
import AlbumCard from '../components/AlbumCard';
import { Empty, ErrorState, Loading } from '../components/States';
import { api } from '../lib/api';
import { useQuery, useSeo } from '../lib/hooks';
import { ik } from '../lib/imagekit';
import NotFound from './NotFound';

export default function CategoryGallery() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useQuery(async () => {
    const category = await api.category(slug);
    if (!category) return { category: null, albums: [] };
    return { category, albums: await api.albumsByCategory(category.id) };
  }, [slug]);

  useSeo({
    title: data?.category?.name || 'Gallery',
    description: data?.category?.description || 'Photography galleries by Team Adhigraph.',
    image: data?.category?.cover_image && ik(data.category.cover_image, { w: 1200 }),
  });

  if (loading) return <div className="page-pad"><Loading /></div>;
  if (error) return <div className="page-pad"><ErrorState error={error} onRetry={reload} /></div>;
  if (!data.category) return <NotFound />;
  const { category, albums } = data;

  return (
    <>
      <PageHeader label={<Link to="/portfolio">Our Work</Link>} title={category.name}>
        {category.description && <p className="lead">{category.description}</p>}
      </PageHeader>
      {category.cover_image && (
        <div className="container"><img className="cover-wide" src={ik(category.cover_image, { w: 1800 })} alt={`${category.name} cover`} fetchpriority="high" /></div>
      )}
      <section className="section-tight">
        <div className="container">
          {albums.length ? <div className="album-grid">{albums.map((a) => <AlbumCard key={a.id} album={a} />)}</div>
            : <Empty title="No albums yet" text="Albums appear here as soon as they are published." />}
        </div>
      </section>
    </>
  );
}
