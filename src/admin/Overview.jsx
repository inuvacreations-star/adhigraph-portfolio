import { Link } from 'react-router-dom';
import { db } from '../lib/supabase';
import { useQuery } from '../lib/hooks';
import { Loading, ErrorState } from '../components/States';

const STATS = [
  ['categories', 'Categories', '/admin/categories'],
  ['albums', 'Albums', '/admin/albums'],
  ['photos', 'Photographs', '/admin/photos'],
  ['videos', 'YouTube videos', '/admin/videos'],
  ['inquiries', 'Inquiries', '/admin/inquiries'],
];

export default function Overview() {
  const { data, loading, error, reload } = useQuery(async () => {
    const res = await Promise.all(STATS.map(([t]) => db().from(t).select('*', { count: 'exact', head: true })));
    res.forEach((r) => { if (r.error) throw r.error; });
    const { count: fresh } = await db().from('inquiries').select('*', { count: 'exact', head: true }).eq('status', 'new');
    return { counts: res.map((r) => r.count ?? 0), fresh: fresh ?? 0 };
  }, []);
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  return (
    <>
      <h1 className="a-title">Overview</h1>
      <div className="stat-grid">
        {STATS.map(([, label, to], i) => (
          <Link key={label} to={to} className="stat">
            <strong>{data.counts[i]}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <p className="a-note">{data.fresh} new {data.fresh === 1 ? 'inquiry is' : 'inquiries are'} waiting for a reply.</p>
      <div className="quick">
        <h2>Quick start</h2>
        <ol>
          <li>Open <Link to="/admin/albums">Albums</Link> and create an album in a category.</li>
          <li>Open <Link to="/admin/photos">Photos</Link>, pick the album and drop in your photographs.</li>
          <li>Choose a cover, then publish the album. It appears on the website straight away.</li>
        </ol>
      </div>
    </>
  );
}
