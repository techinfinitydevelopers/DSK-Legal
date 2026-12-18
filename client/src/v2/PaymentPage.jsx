import { useState } from 'react';
import { siteEmail } from '../seo.js';
import PageShell, { PageHero } from './PageShell.jsx';
import { Reveal } from '../hooks.jsx';
import { Magnetic } from './fx.jsx';

/** /client-portal — online legal fee payment. Posts to /api/payments/checkout, which returns the gateway URL to redirect to. */
const QUICK = [10000, 25000, 50000, 100000];
const MIN = 1, MAX = 10000000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inr = (n) => new Intl.NumberFormat('en-IN').format(n);

export default function PaymentPage() {
  return (
    <PageShell title="Client Portal">
      {() => <Pay />}
    </PageShell>
  );
}

function Pay() {
  const [f, setF] = useState({ amount: '', name: '', email: '', ref: '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const set = (k, clean = (v) => v) => (e) => setF((s) => ({ ...s, [k]: clean(e.target.value) }));
  const amt = Number(f.amount);

  const submit = async (e) => {
    e.preventDefault();
    const x = {};
    if (!f.amount || !(amt >= MIN)) x.amount = 'Enter the amount in INR';
    else if (amt > MAX) x.amount = `Maximum ₹${inr(MAX)} per payment`;
    if (f.name.trim() && f.name.trim().length < 2) x.name = 'Enter at least 2 characters';
    if (f.email.trim() && !EMAIL_RE.test(f.email.trim())) x.email = 'Enter a valid email address';
    setErr(x); setNote('');
    if (Object.keys(x).length) { document.getElementById(`pay-${Object.keys(x)[0]}`)?.focus(); return; }
    setBusy(true);
    try {
      const r = await fetch('/api/payments/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: amt, name: f.name.trim(), email: f.email.trim(), ref: f.ref.trim() }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.url) { window.location.href = j.url; return; }
      setNote(j.error || 'Online payment is not available right now.');
    } catch { setNote('We could not reach the payment service. Please try again in a moment.'); }
    setBusy(false);
  };

  return (
    <>
      <PageHero
        crumbs={[['Client Portal']]}
        parts={[{ text: 'Client' }, { text: 'Portal', as: 'em' }]}
        lede="Pay your legal fees securely online. Enter the amount below in INR (Indian Rupee)."
      />
      <section className="x-sec">
        <div className="container x-pay">
          <Reveal>
            <form className="x-pay-card" onSubmit={submit} noValidate>
              <p className="x-kicker">Fee payment</p>
              <label htmlFor="pay-amount" className="x-pay-amt">
                <span>Amount (INR) *</span>
                <div><i>₹</i><input id="pay-amount" inputMode="numeric" autoComplete="off" placeholder="0" value={f.amount ? inr(f.amount) : ''} onChange={(e) => setF((s) => ({ ...s, amount: e.target.value.replace(/\D/g, '').slice(0, 8) }))} aria-invalid={!!err.amount} /></div>
                {err.amount && <small className="x-ct-err" role="alert">{err.amount}</small>}
              </label>
              <div className="x-pay-quick" role="group" aria-label="Quick amounts">
                {QUICK.map((q) => <button type="button" key={q} className={amt === q ? 'on' : ''} onClick={() => setF((s) => ({ ...s, amount: String(q) }))}>₹{inr(q)}</button>)}
              </div>
              <div className="x-pay-two">
                <label htmlFor="pay-name">Name <small>(optional)</small><input id="pay-name" autoComplete="name" maxLength={80} value={f.name} onChange={set('name', (v) => v.replace(/[^\p{L}\s.'-]/gu, ''))} aria-invalid={!!err.name} />{err.name && <small className="x-ct-err" role="alert">{err.name}</small>}</label>
                <label htmlFor="pay-email">Email <small>(for receipt)</small><input id="pay-email" type="email" autoComplete="email" maxLength={120} value={f.email} onChange={set('email')} aria-invalid={!!err.email} />{err.email && <small className="x-ct-err" role="alert">{err.email}</small>}</label>
              </div>
              <label htmlFor="pay-ref">Invoice / matter no. <small>(optional)</small><input id="pay-ref" maxLength={40} value={f.ref} onChange={set('ref', (v) => v.replace(/[^\w\s/.-]/g, ''))} /></label>
              <Magnetic><button className="x-btn x-btn-red x-pay-go" type="submit" disabled={busy}>{busy ? 'Redirecting…' : <>Proceed to payment{amt >= MIN ? ` · ₹${inr(amt)}` : ''} <b>→</b></>}</button></Magnetic>
              {note && <p className="x-ct-note" role="alert">{note} For help, write to <a href={`mailto:${siteEmail()}`}>{siteEmail()}</a>.</p>}
            </form>
          </Reveal>
          <Reveal delay={150}>
            <aside className="x-pay-side">
              <p className="x-kicker">Why pay here</p>
              <ul>
                <li><b>Secure checkout</b><span>Payment is processed on the gateway’s encrypted page. DSK Legal never sees or stores your card details.</span></li>
                <li><b>All major methods</b><span>UPI, net banking, debit and credit cards, subject to the gateway.</span></li>
                <li><b>Receipt by email</b><span>Add your email to receive confirmation of the payment.</span></li>
              </ul>
              <p className="x-pay-help">Questions about an invoice? Write to <a href={`mailto:${siteEmail()}`}>{siteEmail()}</a>.</p>
            </aside>
          </Reveal>
        </div>
      </section>
    </>
  );
}
