import PageHeader from './PageHeader';
import { CategoriesGrid } from '../components/Sections';
import { useSeo } from '../lib/hooks';

export default function Portfolio() {
  useSeo({ title: 'Our Work', description: 'Wedding, birthday, baby and event photography by Team Adhigraph in Sri Lanka. Browse our galleries.' });
  return (
    <>
      <PageHeader label="Our Work" title="Every album, kept as it was felt." />
      <section className="section-tight"><div className="container"><CategoriesGrid /></div></section>
    </>
  );
}
