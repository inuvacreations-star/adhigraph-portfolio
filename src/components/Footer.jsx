import { Link } from 'react-router-dom';
import { ArrowUp, Facebook, Instagram, Youtube } from 'lucide-react';
import Logo from './Logo';
import { useSettings } from '../lib/settings';

export default function Footer() {
  const s = useSettings();
  const social = [
    { href: s.facebook_url, label: 'Facebook', Icon: Facebook },
    { href: s.instagram_url, label: 'Instagram', Icon: Instagram },
    { href: s.youtube_url, label: 'YouTube', Icon: Youtube },
  ].filter((x) => x.href);

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo height={44} />
          <p className="footer-about">
            A creative photography and cinematography team in Sri Lanka, capturing weddings, birthdays, baby shoots and special events.
          </p>
        </div>
        <nav aria-label="Footer" className="footer-links">
          <Link to="/portfolio">Our Work</Link>
          <Link to="/films">Films</Link>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <div className="footer-social">
          {social.map(({ href, label, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon size={20} /></a>
          ))}
        </div>
      </div>
      <div className="container footer-base">
        <span>&copy; {new Date().getFullYear()} Team Adhigraph. All rights reserved.</span>
        <button className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Back to top <ArrowUp size={16} aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
