import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone, Youtube } from 'lucide-react';
import { api } from '../lib/api';
import { useQuery } from '../lib/hooks';
import { useSettings } from '../lib/settings';
import { ik } from '../lib/imagekit';
import CategoryCard from './CategoryCard';
import VideoCard from './VideoCard';
import { Empty, ErrorState, Loading } from './States';

export function SectionHead({ label, title, children }) {
  return (
    <div className="section-head">
      {label && <span className="label">{label}</span>}
      <h2 className="h2">{title}</h2>
      {children}
    </div>
  );
}

export function AboutSection() {
  const s = useSettings();
  return (
    <section className="section" id="about">
      <div className="container about-grid">
        <h2 className="h2">{s.about_headline}</h2>
        <div>
          <p className="lead">{s.about_description}</p>
          <ul className="service-list">
            {['Wedding photography', 'Birthday and baby shoots', 'Event coverage', 'Cinematic films'].map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function CategoriesGrid() {
  const { data, loading, error, reload } = useQuery(api.categories, []);
  if (loading) return <Loading label="Loading collections" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data.length) return <Empty title="No collections yet" text="Collections appear here once they are added in the admin dashboard." />;
  return <div className="cat-grid">{data.map((c) => <CategoryCard key={c.id} category={c} />)}</div>;
}

export function PortfolioSection() {
  return (
    <section className="section section-alt" id="work">
      <div className="container">
        <SectionHead label="Our Work" title="Chosen frames, grouped by the day they came from." />
        <CategoriesGrid />
      </div>
    </section>
  );
}

export function VideoGrid({ limit }) {
  const { data, loading, error, reload } = useQuery(() => api.videos(limit), [limit]);
  if (loading) return <Loading label="Loading films" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data.length) return <Empty title="No films yet" text="Published films will appear here." />;
  return <div className="video-grid">{data.map((v) => <VideoCard key={v.id} video={v} />)}</div>;
}

export function FilmsSection() {
  return (
    <section className="section" id="films">
      <div className="container">
        <SectionHead label="Cinematography" title="Stories in Motion." />
        <VideoGrid limit={3} />
        <p className="more"><Link to="/films" className="btn btn-ghost">See all films</Link></p>
      </div>
    </section>
  );
}

export function TeamSection() {
  const { data, loading, error, reload } = useQuery(api.team, []);
  return (
    <section className="section section-alt" id="team">
      <div className="container">
        <SectionHead label="The Team" title="The people behind the camera." />
        {loading ? <Loading /> : error ? <ErrorState error={error} onRetry={reload} /> :
          !data.length ? <Empty title="Team coming soon" /> : (
            <div className="team-grid">
              {data.map((m) => (
                <figure key={m.id} className="member">
                  <div className="member-photo">
                    {m.image_url ? <img src={ik(m.image_url, { w: 700 })} alt={m.name} loading="lazy" decoding="async" />
                      : <span aria-hidden="true">{m.name.slice(0, 1)}</span>}
                  </div>
                  <figcaption>
                    <strong>{m.name}</strong>
                    {m.role && <span>{m.role}</span>}
                    {m.description && <p>{m.description}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
      </div>
    </section>
  );
}

const EMPTY_FORM = { customer_name: '', email: '', phone: '', service_type: '', event_date: '', message: '', website: '' };

function validate(f) {
  const e = {};
  if (!f.customer_name.trim()) e.customer_name = 'Enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email address.';
  if (f.phone && !/^\+?[\d\s()-]{7,20}$/.test(f.phone.trim())) e.phone = 'Enter a valid phone number.';
  if (!f.service_type) e.service_type = 'Choose a service.';
  if (f.message.trim().length < 10) e.message = 'Tell us a little more (at least 10 characters).';
  return e;
}

function ContactForm() {
  const { data: cats } = useQuery(() => api.categories().catch(() => []), []);
  const [f, setF] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', msg: '' });
  const services = [...(cats || []).map((c) => c.name), 'Videography / Film', 'Something else'];
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (f.website) return; // honeypot
    const errs = validate(f);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus({ state: 'sending', msg: '' });
    try {
      await api.submitInquiry({
        customer_name: f.customer_name.trim(), email: f.email.trim(), phone: f.phone.trim() || null,
        service_type: f.service_type, event_date: f.event_date || null, message: f.message.trim(),
      });
      setF(EMPTY_FORM);
      setStatus({ state: 'done', msg: 'Thank you. Your inquiry has been sent and we will reply soon.' });
    } catch (err) {
      setStatus({ state: 'error', msg: 'Your inquiry could not be sent. Please try again, or contact us on WhatsApp.' });
    }
  }

  const field = (id, label, input, hint) => (
    <div className={`field ${errors[id] ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {input}
      {errors[id] && <span className="field-error" id={`${id}-err`}>{errors[id]}</span>}
      {hint}
    </div>
  );
  const aria = (id) => ({ id, 'aria-invalid': !!errors[id], 'aria-describedby': errors[id] ? `${id}-err` : undefined });

  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      {field('customer_name', 'Your name', <input {...aria('customer_name')} value={f.customer_name} onChange={set('customer_name')} autoComplete="name" maxLength={120} />)}
      <div className="field-row">
        {field('email', 'Email', <input {...aria('email')} type="email" value={f.email} onChange={set('email')} autoComplete="email" />)}
        {field('phone', 'Phone (optional)', <input {...aria('phone')} type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" />)}
      </div>
      <div className="field-row">
        {field('service_type', 'Service',
          <select {...aria('service_type')} value={f.service_type} onChange={set('service_type')}>
            <option value="">Select a service</option>
            {services.map((s) => <option key={s}>{s}</option>)}
          </select>)}
        {field('event_date', 'Event date (optional)', <input {...aria('event_date')} type="date" value={f.event_date} onChange={set('event_date')} />)}
      </div>
      {field('message', 'Message', <textarea {...aria('message')} rows={5} value={f.message} onChange={set('message')} maxLength={5000} />)}
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={set('website')} />
      <button className="btn btn-primary" disabled={status.state === 'sending'}>
        {status.state === 'sending' ? 'Sending' : 'Send inquiry'}
      </button>
      {status.msg && <p className={`form-msg ${status.state}`} role="status">{status.msg}</p>}
    </form>
  );
}

export function ContactSection() {
  const s = useSettings();
  const wa = (s.whatsapp || '').replace(/\D/g, '');
  const links = [
    wa && { href: `https://wa.me/${wa}`, label: 'WhatsApp', Icon: MessageCircle },
    s.email && { href: `mailto:${s.email}`, label: s.email, Icon: Mail },
    s.phone && { href: `tel:${s.phone.replace(/\s/g, '')}`, label: s.phone, Icon: Phone },
    s.instagram_url && { href: s.instagram_url, label: 'Instagram', Icon: Instagram },
    s.facebook_url && { href: s.facebook_url, label: 'Facebook', Icon: Facebook },
    s.youtube_url && { href: s.youtube_url, label: 'YouTube', Icon: Youtube },
  ].filter(Boolean);
  return (
    <section className="section" id="contact">
      <div className="container contact-grid">
        <div>
          <span className="label">Contact</span>
          <h2 className="h2">Your Story Starts Here.</h2>
          <ul className="contact-links">
            {links.map(({ href, label, Icon }) => (
              <li key={label}>
                <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                  <Icon size={18} aria-hidden="true" /> {label}
                </a>
              </li>
            ))}
            <li className="loc"><MapPin size={18} aria-hidden="true" /> {s.location}</li>
          </ul>
          {wa && <a className="btn btn-primary" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>}
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
