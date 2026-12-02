import { Link, useParams } from 'react-router-dom';
import PageHeader from './PageHeader';
import PhotoGallery from '../components/PhotoGallery';
import { Empty, ErrorState, Loading } from '../components/States';
import { api } from '../lib/api';
import { useQuery, useSeo } from '../lib/hooks';
import { ik } from '../lib/imagekit';
import { formatDate } from '../lib/utils';
import NotFound from './NotFound';

export default function AlbumDetails() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useQuery(async () => {
    const album = await api.album(slug);
    if (!album) return { album: null, photos: [] };
    return { album, photos: await api.photos(album.id) };
  }, [slug]);

  useSeo({
    title: data?.album?.title || 'Album',
    description: data?.album?.description || (data?.album ? `${data.album.title}, a photography album by Team Adhigraph.` : undefined),
    image: data?.album?.cover_image && ik(data.album.cover_image, { w: 1200 }),
  });

  if (loading) return <div className="page-pad"><Loading label="Loading album" /></div>;
  if (error) return <div className="page-pad"><ErrorState error={error} onRetry={reload} /></div>;
  if (!data.album) return <NotFound />;
  const { album, photos } = data;
  const cat = album.categories;

  return (
    <>
      <PageHeader label={cat ? <Link to={`/portfolio/${cat.slug}`}>{cat.name}</Link> : 'Album'} title={album.title}>
        {formatDate(album.event_date) && <time className="date">{formatDate(album.event_date)}</time>}
        {album.description && <p className="lead">{album.description}</p>}
      </PageHeader>
      <section className="section-tight">
        <div className="container">
          {photos.length ? <PhotoGallery photos={photos} /> : <Empty title="No photographs yet" />}
        </div>
      </section>
    </>
  );
}
