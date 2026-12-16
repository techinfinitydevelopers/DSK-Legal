import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { siteEmail } from '../seo.js';
import { CountUp, Reveal } from '../hooks.jsx';
import { Spotlight, Magnetic } from '../v2/fx.jsx';
import { Typewriter } from '../v2/Typewriter.jsx';
import { CATS, PRACTICE } from '../v2/practiceMeta.js';
import { Mark, ScrollMark } from '../v2/Mark.jsx';
import { PRACTICE_PAGES } from '../v2/practiceData.js';

/** Photos for the first practice areas in the home list (1200px wide, ~1.1:1 like the panel); the others use the slider photos. */
const PRACTICE_IMG = [
  '/img/practice-1.jpg', '/img/practice-2.jpg', '/img/practice-3.jpg', '/img/practice-4.jpg', '/img/practice-5.jpg', '/img/practice-6.jpg', '/img/practice-7.jpg', '/img/practice-8.jpg', '/img/practice-9.jpg', '/img/practice-10.jpg', '/img/practice-11.jpg', '/img/practice-12.jpg', '/img/practice-13.jpg', '/img/practice-14.jpg',
]; // by practice-list order (index+1 = practice-N.jpg)
export const SLIDES = [
  '/img/hero-office-1.webp', '/img/hero-office-2.webp', '/img/hero-office-3.webp', '/img/hero-office-4.webp', '/img/hero-office-5.webp', '/img/hero-office-6.webp', '/img/hero-office-7.webp', '/img/hero-office-8.webp', '/img/hero-office-9.webp', '/img/hero-office-10.webp', // office photos, 1920x700
];
const DWELL = 6500;
const CITIES = ['Mumbai', 'New Delhi', 'Bengaluru', 'Pune', 'Chennai', 'Dubai'];

export function Hero2({ data }) {
  const [s, setS] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = SLIDES.length;
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setS((x) => (x + 1) % n), DWELL);
    return () => clearTimeout(t);
  }, [s, paused, n]);

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const st = e.currentTarget.style;
    st.setProperty('--mx', `${e.clientX - r.left}px`);
    st.setProperty('--my', `${e.clientY - r.top}px`);
    st.setProperty('--px', x.toFixed(3));
    st.setProperty('--py', y.toFixed(3));
  };

  return (
    <section className="x-hero" onMouseMove={move} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="x-slides" aria-hidden="true">
        {SLIDES.map((src, i) => (
          <div key={src} className={`x-slide${i === s ? ' on' : ''}`} style={{ backgroundImage: `url(${src})` }} />
        ))}
      </div>
      <div className="x-hero-shade" />
      <div className="x-hero-glow" />

      <div className="container x-hero-in">
        <div className="x-hero-copy">
          <p className="x-eyebrow x-fade"><i /> {data.eyebrow}</p>
          <Typewriter as="h1" delay={0.5} threshold={0.2} parts={[{ text: data.title }, { text: data.accent, className: 'x-accent' }, { text: data.titleTail }]} />
          <p className="x-lead x-fade" style={{ animationDelay: '900ms' }}>{data.body}</p>
          <div className="x-cta x-fade" style={{ animationDelay: '1050ms' }}>
            <Magnetic><a className="x-btn x-btn-red" href="#practice">Explore Practice Areas <b>→</b></a></Magnetic>
            <Magnetic><a className="x-btn x-btn-line" href="#offices">Office</a></Magnetic>
          </div>
        </div>

        <aside className="x-stat-card x-fade" style={{ animationDelay: '1200ms' }}>
          <p className="x-stat-title">DSK Legal at a glance</p>
          <dl>
            {data.stats.map((st) => (
              <div key={st.label}>
                <dt><CountUp value={st.value} /></dt>
                <dd>{st.label}</dd>
              </div>
            ))}
          </dl>
          <p className="x-cities">{CITIES.join(' · ')}</p>
        </aside>
      </div>

      <div className="container x-rail x-fade" style={{ animationDelay: '1350ms' }}>
        <div className="x-count">
          <b key={s}>{String(s + 1).padStart(2, '0')}</b>
          <span>/ {String(n).padStart(2, '0')}</span>
        </div>
        <div className="x-thumbs" role="tablist">
          {SLIDES.map((src, i) => (
            <button key={src} role="tab" aria-selected={i === s} aria-label={`Slide ${i + 1}`} className={i === s ? 'on' : ''} onClick={() => setS(i)}>
              <img src={src} alt="" loading="lazy" />
              {i === s && <i key={`${s}-${paused}`} style={{ animationDuration: `${DWELL}ms`, animationPlayState: paused ? 'paused' : 'running' }} />}
            </button>
          ))}
        </div>
        <div className="x-nav">
          <button aria-label="Previous" onClick={() => setS((s - 1 + n) % n)}>←</button>
          <button aria-label="Next" onClick={() => setS((s + 1) % n)}>→</button>
        </div>
      </div>
    </section>
  );
}

export function Values2({ items }) {
  return (
    <section className="x-sec x-values" id="about">
      <ScrollMark className="x-values-mk" />
      <div className="container">
        <Reveal className="x-head">
          <p className="x-kicker">Foundational Tenets</p>
          <Typewriter text="Our Values" />
        </Reveal>
        <div className="x-grid3">
          {items.map((v, i) => (
            <Reveal key={v.n} delay={i * 120}>
              <Spotlight className="x-card">
                <span className="x-num">{v.n}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Profile2({ data }) {
  return (
    <section className="x-sec x-profile">
      <div className="container x-profile-in">
        <Reveal className="x-pimg">
          <img src="/img/profile-solution.jpg" alt="Two professionals reviewing and signing a legal document beside a statue of Lady Justice and a gavel" width="1200" height="1200" loading="lazy" />
          <span className="x-badge"><b>2001</b> Est.</span>
        </Reveal>
        <Reveal delay={150}>
          <p className="x-kicker">{data.eyebrow}</p>
          <Typewriter parts={[{ text: data.title }, { text: data.accent, as: 'em' }, { text: data.titleTail }]} />
          {data.paras.map((p) => <p key={p.slice(0, 18)} className="x-p">{p}</p>)}
          <a className="x-link" href="/about">{data.link} <b>→</b></a>
        </Reveal>
      </div>
    </section>
  );
}

/** Opens a practice page and remembers the home section, so Back returns to it with a smooth scroll (see App4). */
function openPractice(slug) {
  try { sessionStorage.setItem('dsk_home_back', 'practice'); } catch { /* private mode */ }
  window.location.href = `/practice/${slug || ''}`;
}

export function Practice2({ data }) {
  const [cat, setCat] = useState('All');
  // sliding pill behind the active filter: measured from the active chip, re-measured on resize/font load
  const chipsRef = useRef(null);
  const [ind, setInd] = useState(null);
  useLayoutEffect(() => {
    const wrap = chipsRef.current;
    if (!wrap) return;
    const place = () => {
      const b = wrap.querySelector('button.on');
      if (b) setInd({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(wrap);
    document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [cat]);
  // preview text = first paragraph of the practice page intro, copied from dsklegal.com (practiceData.js); category chips come from practiceMeta.js
  const all = data.items.map((name, i) => { const m = PRACTICE[name] || { cat: 'Advisory', desc: '' }; return { name, i, ...m, desc: PRACTICE_PAGES[i]?.intro?.[0] || m.desc }; });
  const list = all.filter((x) => cat === 'All' || x.cat === cat);
  const [active, setActive] = useState(all[0].name);
  // Warm the browser cache with every practice photo so hovering never shows an empty (black) panel while a photo downloads.
  useEffect(() => { PRACTICE_IMG.forEach((u) => { if (u) { const im = new Image(); im.decoding = 'async'; im.src = u; } }); }, []);
  const cur = list.find((x) => x.name === active) || list[0];

  return (
    <section className="x-sec x-practice" id="practice">
      <div className="container">
        <Reveal className="x-head x-center">
          <p className="x-kicker">{data.eyebrow}</p>
          <Typewriter text={data.title} />
          <p className="x-sub">{data.sub}</p>
        </Reveal>

        <Reveal className="x-chips" role="tablist" aria-label="Filter practice areas">
          <div className="x-chips-in" ref={chipsRef}>
            <span
              className="x-chip-ind"
              aria-hidden="true"
              style={ind ? { transform: `translate(${ind.x}px, ${ind.y}px)`, width: ind.w, height: ind.h } : { opacity: 0 }}
            />
            {CATS.map((c) => (
              <button key={c} role="tab" aria-selected={c === cat} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>
                {c}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="x-pa">
          <ul className="x-palist">
            {list.map((x, n) => (
              <li key={x.name} style={{ animationDelay: `${n * 40}ms` }}>
                <button
                  className={x.name === cur.name ? 'on' : ''}
                  onMouseEnter={() => setActive(x.name)}
                  onFocus={() => setActive(x.name)}
                  onClick={() => openPractice(PRACTICE_PAGES[x.i]?.slug)}
                  title={`Open ${x.name}`}
                >
                  <span className="x-pn">{String(x.i + 1).padStart(2, '0')}</span>
                  <span className="x-pname">{x.name}</span>
                  <span className="x-parr">→</span>
                </button>
                {x.name === cur.name && (
                  <div className="x-pa-inline">
                    <p>{x.desc}</p>
                    <a className="x-link" href={`/practice/${PRACTICE_PAGES[cur.i]?.slug || ''}`} onClick={() => { try { sessionStorage.setItem('dsk_home_back', 'practice'); } catch { /* */ } }}>Explore Practice <b>→</b></a>
                  </div>
                )}
              </li>
            ))}
          </ul>

          <Spotlight as="aside" className="x-papanel x-papanel-link" role="link" tabIndex={0} aria-label={`Open ${cur.name}`} onClick={(e) => { if (!e.target.closest('a')) openPractice(PRACTICE_PAGES[cur.i]?.slug); }} onKeyDown={(e) => { if (e.key === 'Enter') openPractice(PRACTICE_PAGES[cur.i]?.slug); }}>
            <div key={`bg-${cur.name}`} className="x-pabg" style={{ backgroundImage: `url(${PRACTICE_IMG[cur.i] || SLIDES[cur.i % SLIDES.length]})` }} />
            <div className="x-pashade" />
            <span key={`n-${cur.name}`} className="x-pabig">{String(cur.i + 1).padStart(2, '0')}</span>
            <div key={cur.name} className="x-pabody">
              <h3>{cur.name}</h3>
              <Magnetic><a className="x-btn x-btn-red" href={`/practice/${PRACTICE_PAGES[cur.i]?.slug || ''}`} onClick={() => { try { sessionStorage.setItem('dsk_home_back', 'practice'); } catch { /* */ } }}>Explore Practice <b>→</b></a></Magnetic>
            </div>
          </Spotlight>
        </div>
      </div>
    </section>
  );
}

export function Testimonials2({ items }) {
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)];
  return (
    <section className="x-testi" id="testimonials">
      <div className="container x-head x-center">
        <p className="x-kicker light">Client Testimonials</p>
        <Typewriter text="What clients and guides say" />
      </div>
      {rows.map((list, r) => (
        <div key={r} className={`x-mrow${r ? ' rev' : ''}`}>
          <div className="x-mtrack" style={{ animationDuration: `${list.length * 9}s` }}>
            {[...list, ...list].map((t, i) => (
              <figure className="x-tcard" key={i} aria-hidden={i >= list.length}>
                <blockquote title={t.quote}>“{t.quote}”</blockquote>
                <figcaption><b>{t.who}</b><span>{t.role}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

/** Infinite logo strip: the set is rendered twice so the -50% loop is seamless. */
export function LogoMarquee({ logos }) {
  return (
    <div className="x-logos" aria-label="Awards and rankings">
      <div className="x-logos-track">
        {[...logos, ...logos].map((l, n) => (
          <div className="x-logo" key={n} aria-hidden={n >= logos.length}>
            <img src={`/img/${l}`} alt={n < logos.length ? `Award ${n + 1}` : ''} decoding="async" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Awards2({ data }) {
  return (
    <section className="x-sec x-awards" id="awards">
      <div className="container">
        <Reveal className="x-head x-center">
          <p className="x-kicker">{data.eyebrow}</p>
          <Typewriter text={data.title} />
        </Reveal>
      </div>
      <LogoMarquee logos={data.logos} />
      <Reveal className="x-rk-min">
        <Magnetic><a className="x-btn x-btn-dark" href="/awards">{data.cta} <b>→</b></a></Magnetic>
      </Reveal>
      <div className="x-ranks">
        <div className="x-rtrack">
          {[...data.ranks, ...data.ranks, ...data.ranks].map((r, i) => <span key={i}><Mark instant loop className="mk-sm" />{r}</span>)}
        </div>
      </div>
    </section>
  );
}

export function Offices2({ data }) {
  const [on, setOn] = useState(0);
  return (
    <section className="x-sec x-offices" id="offices">
      <div className="container">
        <Reveal className="x-head x-center">
          <p className="x-kicker">{data.eyebrow}</p>
          <Typewriter text={data.title} />
          <p className="x-sub">{data.sub}</p>
        </Reveal>
        <Reveal className="x-acc">
          {data.cities.map((c, n) => (
            <button
              key={c.city}
              className={`x-off${n === on ? ' on' : ''}`}
              onMouseEnter={() => setOn(n)}
              onFocus={() => setOn(n)}
              onClick={() => setOn(n)}
            >
              <img className="x-oimg-f" src={`/img/${c.img}`} alt={`${c.city} office`} loading="lazy" />
              {/* closed strip: a narrow crop with the "DSK" lettering at the same size and height in every photo */}
              <img className="x-oimg-s" src={`/img/${c.img.replace(/\.jpg$/, '-s.jpg')}`} alt="" aria-hidden="true" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <span className="x-olabel"><b>{c.city}</b><i>{c.note}</i></span>
            </button>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

const KNOW_IMG = ['/img/knowledge-1.jpg', '/img/knowledge-2.jpg'];
const KNOW_PILLS = ['Monthly digest', 'Practice-wise briefings', 'Free to subscribe'];

export function Knowledge2({ data }) {
  return (
    <section className="x-sec x-know" id="knowledge">
      <div className="container x-know-in">
        <Reveal className="x-know-intro">
          <p className="x-kicker">{data.eyebrow}</p>
          <Typewriter text={data.title} />
          <p className="x-sub left">{data.sub}</p>
          <ul className="x-pills">
            {KNOW_PILLS.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </Reveal>

        <div className="x-know-cards">
          {data.cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 130}>
              <Spotlight as="a" href="#knowledge" className="x-kcard2">
                <div className="x-kbg" style={{ backgroundImage: `url(${KNOW_IMG[i % KNOW_IMG.length]})` }} />
                <span className="x-kidx">{String(i + 1).padStart(2, '0')}</span>
                <div className="x-kbody">
                  <span className="x-ktag">{c.tag}</span>
                  <h3>{c.title}</h3>
                  <p>{c.text}</p>
                  <span className="x-kcta">{c.cta}</span>
                </div>
                <span className="x-kgo" aria-hidden="true">↗</span>
              </Spotlight>
            </Reveal>
          ))}
        </div>

      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="x-band">
      <Mark className="x-band-mk" />
      <div className="container x-band-in">
        <Typewriter parts={[{ text: 'Have a complex mandate?' }, { text: 'Let’s talk.', as: 'em' }]} />
        <Magnetic><a className="x-btn x-btn-red" href={`mailto:${siteEmail()}`}>Contact Us <b>→</b></a></Magnetic>
      </div>
    </section>
  );
}
