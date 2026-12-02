import PageHeader from './PageHeader';
import { AboutSection, TeamSection } from '../components/Sections';
import { useSeo } from '../lib/hooks';

export default function About() {
  useSeo({ title: 'About Us', description: 'Meet Team Adhigraph, a creative photography and cinematography team in Sri Lanka.' });
  return (
    <>
      <PageHeader label="About Us" title="Team Adhigraph." />
      <AboutSection />
      <TeamSection />
    </>
  );
}
