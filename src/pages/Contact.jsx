import PageHeader from './PageHeader';
import { ContactSection } from '../components/Sections';
import { useSeo } from '../lib/hooks';

export default function Contact() {
  useSeo({ title: 'Contact', description: 'Book Team Adhigraph for your wedding, birthday, baby shoot or event in Sri Lanka.' });
  return (
    <>
      <PageHeader label="Contact" title="Let us talk about your day." />
      <ContactSection />
    </>
  );
}
