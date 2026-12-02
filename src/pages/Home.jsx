import Hero from '../components/Hero';
import { AboutSection, ContactSection, FilmsSection, PortfolioSection, TeamSection } from '../components/Sections';
import { useSeo } from '../lib/hooks';
import { useSettings } from '../lib/settings';
import { ik } from '../lib/imagekit';

export default function Home() {
  const s = useSettings();
  useSeo({
    description: 'Team Adhigraph is a creative photography and cinematography team in Sri Lanka, capturing weddings, birthdays, baby shoots and special events through professional photography and cinematic films.',
    image: s.hero_image && ik(s.hero_image, { w: 1200 }),
  });
  return (
    <>
      <Hero />
      <AboutSection />
      <PortfolioSection />
      <FilmsSection />
      <TeamSection />
      <ContactSection />
    </>
  );
}
