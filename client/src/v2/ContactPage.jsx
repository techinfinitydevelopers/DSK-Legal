import { siteEmail } from '../seo.js';
import PageShell, { PageHero } from './PageShell.jsx';
import { Reveal } from '../hooks.jsx';
import ContactForm from './ContactForm.jsx';
import { OFFICES } from './officeData.js';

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
              {cities.map((c) => {
                // the office page holds the confirmed number; the first match for a city is its main office
                const office = OFFICES.find((o) => o.city === c.city);
                const phone = office?.phone || c.note;
                return (
                  <li key={c.city}>
                    <b>{office ? <a href={`/offices/${office.slug}`}>{c.city}</a> : c.city}</b>
                    {/\d/.test(phone) ? <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a> : <span>{phone}</span>}
                  </li>
                );
              })}
            </ul>
            <p className="x-ct-mail"><small>Email</small><a href={`mailto:${siteEmail()}`}>{siteEmail()}</a></p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
