import { Link } from 'react-router-dom';
import { useSettings } from '../lib/settings';
import { ik } from '../lib/imagekit';

export default function Hero() {
  const s = useSettings();
  const words = s.hero_headline.split(/\s+/).filter(Boolean);
  return (
    <section className="hero vf">
      {s.hero_image && (
        <img className="hero-bg" src={ik(s.hero_image, { w: 2000 })} alt="" fetchpriority="high" />
      )}
      <div className="hero-shade" />
      <div className="hero-content">
        <h1 className="display" aria-label={s.hero_headline}>
          {words.map((w, i) => (
            <span className="word" key={i} aria-hidden="true">
              <span style={{ animationDelay: `${0.15 + i * 0.12}s` }}>{w}</span>
            </span>
          ))}
        </h1>
        <p className="hero-sub">{s.hero_description}</p>
        <div className="hero-actions">
          <Link to="/portfolio" className="btn btn-primary">Explore Our Work</Link>
          <Link to="/contact" className="btn btn-ghost">Contact Us</Link>
        </div>
      </div>
      <p className="hero-meta">{s.location}</p>
    </section>
  );
}
