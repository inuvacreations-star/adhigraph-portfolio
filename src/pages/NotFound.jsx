import { Link } from 'react-router-dom';
import { useSeo } from '../lib/hooks';

export default function NotFound() {
  useSeo({ title: 'Page not found', description: 'This page could not be found.' });
  return (
    <div className="page-pad notfound">
      <h1 className="h1">This frame is empty.</h1>
      <p className="lead">The page you are looking for does not exist or is no longer published.</p>
      <Link to="/" className="btn btn-primary">Back to home</Link>
    </div>
  );
}
