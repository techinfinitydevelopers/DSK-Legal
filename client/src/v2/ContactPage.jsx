import { siteEmail } from '../seo.js';
import PageShell, { PageHero } from './PageShell.jsx';
import { Reveal } from '../hooks.jsx';
import ContactForm from './ContactForm.jsx';

/**
 * /contact — "Get in touch" form (name, phone, email, message) from dsklegal.com/contact, plus office numbers.
 * There is no mail backend, so submitting opens the visitor's email client with the message prefilled to the firm's address.
 */


export default function ContactPage() {
  return (
    <PageShell title="Contact Us">
      {(data) => <Contact cities={data.offices.cities} />}
    </PageShell>
  );
}

function Contact({ cities }) {
  const topic = new URLSearchParams(window.location.search).get('topic') || '';
  return (
    <>
      <PageHero
        crumbs={[['Contact us']]}
        parts={[{ text: 'Contact' }, { text: 'Us', as: 'em' }]}
        lede="Send us your question, and we will get back to you as soon as possible."
      />
      <section className="x-sec">
        <div className="container x-ct-in">
          <Reveal>
            <p className="x-kicker">Get in touch</p>
            <ContactForm topic={topic} />
          </Reveal>
          <Reveal delay={150}>
            <p className="x-kicker">Our offices</p>
            <ul className="x-ct-offices">
              {cities.map((c) => (
                <li key={c.city}><b>{c.city}</b>{/\d/.test(c.note) ? <a href={`tel:${c.note.replace(/[^\d+]/g, '')}`}>{c.note}</a> : <span>{c.note}</span>}</li>
              ))}
            </ul>
            <p className="x-ct-mail"><small>Email</small><a href={`mailto:${siteEmail()}`}>{siteEmail()}</a></p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
