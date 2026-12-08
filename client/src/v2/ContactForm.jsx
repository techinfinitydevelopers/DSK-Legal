import { useState } from 'react';
import { siteEmail } from '../seo.js';
import { Magnetic } from './fx.jsx';
import { rule } from '../formRules.js';

/** Built-in form; the dashboard (Forms tab) can replace it, see server/cms/forms.js. */
const DEFAULT_FORM = {
  sections: [{ title: 'Get in touch', fields: [
    { id: 'name', label: 'Name', type: 'text', required: true },
    { id: 'phone', label: 'Phone number', type: 'tel', required: false, format: 'any' },
    { id: 'email', label: 'Email', type: 'email', required: true },
    { id: 'message', label: 'Message', type: 'textarea', required: true },
  ] }],
  submitLabel: 'Send',
  success: 'Thank you — your message has been received. We will get back to you shortly.',
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const visible = (f, v) => !f.showIf || (f.showIf.any ? !!v[f.showIf.id] : v[f.showIf.id] === f.showIf.eq);

/** The Contact form (fields come from Admin → Forms → Contact form). `topic` is sent with the message; `prefill` also writes it into the message box. */
export default function ContactForm({ topic = '', prefill = true, columns = 1 }) {
  const form = window.__FORMS?.contact || DEFAULT_FORM;
  const fields = form.sections.flatMap((s) => s.fields).filter((f) => f.type !== 'file');
  const [f, setF] = useState(() => Object.fromEntries(fields.map((x) => [x.id, x.id === 'message' && topic && prefill ? `I’d like to discuss: ${topic}\n\n` : ''])));
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState({});
  const set = (k) => (e) => { const x = fields.find((y) => y.id === k); setF((s) => ({ ...s, [k]: rule(x).clean(e.target.value).slice(0, rule(x).max) })); };
  const check = () => {
    const e = {};
    for (const x of fields) {
      if (!visible(x, f)) continue;
      const val = String(f[x.id] ?? '').trim();
      if (!val) { if (x.required) e[x.id] = 'Required'; continue; }
      if (x.type === 'text' && /name/i.test(x.id) && val.length < 2) e[x.id] = 'Enter at least 2 characters';
      if (x.type === 'email' && !EMAIL_RE.test(val)) e[x.id] = 'Enter a valid email address';
      if (x.type === 'tel' && (x.format === '10' ? !/^\d{10}$/.test(val) : !/^[+\d][\d\s()-]{4,24}$/.test(val))) e[x.id] = 'Enter a valid phone number';
      if (x.type === 'number' && (Number.isNaN(Number(val)) || (x.min != null && Number(val) < x.min) || (x.max != null && Number(val) > x.max))) e[x.id] = 'Enter a valid number';
    }
    return e;
  };
  const submit = async (e) => {
    e.preventDefault();
    const errors = check(); setErr(errors);
    if (Object.keys(errors).length) { document.getElementById(`ct-${Object.keys(errors)[0]}`)?.focus(); return; }
    // Preferred: deliver to the site's inbox (admin dashboard). If there is no backend, fall back to the visitor's mail app.
    try {
      const r = await fetch('/api/forms/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ values: f, topic, fields: { ...f, topic }, website: '' }) });
      if (r.ok) { setSent('stored'); setF(Object.fromEntries(fields.map((x) => [x.id, '']))); return; }
      const j = await r.json().catch(() => ({}));
      if (r.status === 400 && j.error) { setSent('error:' + j.error); return; }
    } catch { /* fall through to mailto */ }
    const body = fields.filter((x) => visible(x, f) && String(f[x.id] || '').trim()).map((x) => `${x.label}: ${f[x.id]}`).join('\n');
    window.location.href = `mailto:${siteEmail()}?subject=${encodeURIComponent('Enquiry from dsklegal website' + (topic ? ` — ${topic}` : ''))}&body=${encodeURIComponent(body)}`;
    setSent('mail');
  };
  const control = (x) => {
    const r = rule(x);
    const c = { id: `ct-${x.id}`, value: f[x.id] ?? '', onChange: set(x.id), 'aria-invalid': !!err[x.id], placeholder: x.placeholder, maxLength: r.max, inputMode: r.inputMode };
    if (x.type === 'textarea') return <textarea {...c} rows={6} />;
    if (x.type === 'select') return <select {...c}><option value="">Select…</option>{(x.options || []).map((o) => <option key={o} value={o}>{o}</option>)}</select>;
    return <input {...c} type={x.type} min={x.min} max={x.max} autoComplete={x.type === 'email' ? 'email' : x.type === 'tel' ? 'tel' : x.id === 'name' ? 'name' : undefined} />;
  };
  return (
    <form className={`x-ct-form${columns === 2 ? ' two' : ''}`} onSubmit={submit} noValidate>
      {(() => { const shown = fields.filter((x) => visible(x, f)); const short = shown.filter((x) => x.type !== 'textarea'); const lone = columns === 2 && short.length % 2 === 1 ? short[short.length - 1].id : null; return shown.map((x) => (
        <label key={x.id} htmlFor={`ct-${x.id}`} className={x.type === 'textarea' || x.id === lone ? 'full' : undefined}>{x.label}{x.required && ' *'}{control(x)}{err[x.id] && <small className="x-ct-err" role="alert">{err[x.id]}</small>}</label>
      )); })()}
      <Magnetic><button className="x-btn x-btn-red" type="submit">{form.submitLabel || 'Send'} <b>→</b></button></Magnetic>
      {sent === 'stored' && <p className="x-ct-note" role="status">{form.success || DEFAULT_FORM.success}</p>}
      {String(sent).startsWith('error:') && <p className="x-ct-note" role="alert">{String(sent).slice(6)}</p>}
      {sent === 'mail' && <p className="x-ct-note" role="status">Your email app should have opened with this message. If it didn’t, write to <a href={`mailto:${siteEmail()}`}>{siteEmail()}</a>.</p>}
    </form>
  );
}
