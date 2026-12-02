import PageHeader from './PageHeader';
import { VideoGrid } from '../components/Sections';
import { useSeo } from '../lib/hooks';

export default function Films() {
  useSeo({ title: 'Films', description: 'Wedding films and cinematic videography by Team Adhigraph in Sri Lanka.' });
  return (
    <>
      <PageHeader label="Cinematography" title="Stories in Motion." />
      <section className="section-tight"><div className="container"><VideoGrid /></div></section>
    </>
  );
}
