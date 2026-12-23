import { useEffect } from 'react';
import PageShell, { PageHero } from './PageShell.jsx';
import { CtaBand } from './Sections2.jsx';
import { Reveal } from '../hooks.jsx';
import { Magnetic } from './fx.jsx';
import { PEOPLE } from './peopleData.js';
import { officeBySlug } from './officeData.js';
import ContactForm from './ContactForm.jsx';
import NotFoundPage from './NotFoundPage.jsx';

/** /offices/<city> — address, phone, e-mail, directions and a map for one DSK Legal office. */
export default function OfficePage() {
  const slug = window.location.pathname.replace(/\/$/, '').split('/').pop();
  const o = officeBySlug(slug);
  if (!o) return <NotFoundPage />;
  return (
    <PageShell title={o.title}>
      {() => <Office o={o} />}
    </PageShell>
  );
}

const Row = ({ k, children }) => <div className="x-of-row"><dt>{k}</dt><dd>{children}</dd></div>;

function Office({ o }) {
  const pc = o.peopleCity ?? o.city;
  const team = pc ? PEOPLE.filter((p) => p.office === pc && p.level !== 'Firm Management').length : 0;
  const dir = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.mapQuery)}`;
  // structured data so search engines can show the office address and phone
  useEffect(() => {
    const s = document.createElement('script'); s.type = 'application/ld+json';
    s.text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'LegalService', name: `DSK Legal — ${o.title}`, url: window.location.href, telephone: o.phone, email: o.email, address: { '@type': 'PostalAddress', streetAddress: o.address.slice(0, -1).join(' '), addressLocality: o.city, postalCode: (o.address.at(-1).match(/\d{6}/) || [''])[0], addressCountry: o.country || 'IN' } });
    document.head.appendChild(s);
    return () => s.remove();
  }, [o]);
  return (
    <>
      <PageHero crumbs={[['Our offices']]} parts={[{ text: o.title.replace(/ Office$/, '') }, { text: /Office$/.test(o.title) ? 'Office' : '', as: 'em' }].filter((x) => x.text)} lede={`How to find and contact DSK Legal’s ${o.title}.`} />
      <section className="x-sec x-of">
        <div className="container x-of-in">
          <Reveal className="x-of-card">
            <p className="x-kicker">Address</p>
            <h2>{o.title}</h2>
            <p className="x-of-firm">DSK Legal</p>
            <address>{o.address.map((l) => <span key={l}>{l}</span>)}</address>
            <dl>
              <Row k="Phone"><a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>{o.phone}</a></Row>
              <Row k="Email"><a href={`mailto:${o.email}`}>{o.email}</a></Row>
              <Row k="Website"><a href={`https://${o.website}`}>{o.website}</a></Row>
            </dl>
            <div className="x-of-act">
              <Magnetic><a className="x-btn x-btn-red" href={dir} target="_blank" rel="noopener noreferrer">Get directions <b>→</b></a></Magnetic>
              <Magnetic><a className="x-btn x-btn-dark" href="#write">Write to us <b>→</b></a></Magnetic>
            </div>
          </Reveal>
          <Reveal delay={120} className="x-of-map">
            <iframe title={`Map of the ${o.title}`} src={`https://maps.google.com/maps?q=${encodeURIComponent(o.mapQuery)}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </Reveal>
        </div>
      </section>
      <section className="x-sec x-of-form" id="write">
        <div className="container x-of-formin">
          <Reveal className="x-head">
            <p className="x-kicker">Write to us</p>
            <h2 className="x-of-fh">Send a message to our {o.title}</h2>
            <p className="x-p">Share a few details and a member of our team will get back to you.</p>
          </Reveal>
          <Reveal delay={120}><ContactForm topic={o.title} prefill={false} columns={2} /></Reveal>
        </div>
      </section>
      {team > 0 && (
        <section className="x-sec x-of-team">
          <div className="container x-of-teamin">
            <Reveal>
              <p className="x-kicker">People</p>
              <p className="x-of-lead">{team} partners are based in our {o.city} office.</p>
            </Reveal>
            <Magnetic><a className="x-btn x-btn-dark" href={`/people?office=${encodeURIComponent(pc)}`}>Meet the {o.city} team <b>→</b></a></Magnetic>
          </div>
        </section>
      )}
      <CtaBand />
    </>
  );
}
