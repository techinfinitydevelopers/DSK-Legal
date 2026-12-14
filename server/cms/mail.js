// Outgoing email via SMTP (built for Microsoft 365 / Exchange Online: smtp.office365.com, port 587, STARTTLS).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { readJson, writeJson, PRIVATE_DIR, submissions, saveSubmissions } from './store.js';

const DEFAULT = { enabled: false, host: 'smtp.office365.com', port: 587, user: '', pass: '', from: '', fromName: 'DSK Legal Website', notifyTo: [], autoReply: false, autoReplySubject: 'We have received your message', autoReplyBody: 'Dear {name},\n\nThank you for contacting DSK Legal. We have received your message and will get back to you shortly.\n\nRegards,\nDSK Legal' };
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
const key = () => crypto.createHash('sha256').update(String(readJson('_secret', {}).key || '')).digest();
const enc = (t) => { const iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', key(), iv); const d = Buffer.concat([c.update(t, 'utf8'), c.final()]); return [iv, c.getAuthTag(), d].map((b) => b.toString('base64')).join('.'); };
const dec = (t) => { try { const [iv, tag, d] = t.split('.').map((x) => Buffer.from(x, 'base64')); const c = crypto.createDecipheriv('aes-256-gcm', key(), iv); c.setAuthTag(tag); return Buffer.concat([c.update(d), c.final()]).toString('utf8'); } catch { return ''; } };

const load = () => ({ ...DEFAULT, ...readJson('mail', {}) });
export function publicMail() { const { pass, ...c } = load(); return { ...c, hasPassword: !!pass, graph: graphOn() }; }
export function saveMail(b = {}) {
  const cur = load();
  const user = String(b.user ?? '').trim().slice(0, 160);
  const from = String(b.from ?? '').trim().slice(0, 160) || user;
  if (user && !EMAIL.test(user)) throw new Error('Mailbox (username) must be an email address.');
  if (from && !EMAIL.test(from)) throw new Error('From address is not valid.');
  const notifyTo = (Array.isArray(b.notifyTo) ? b.notifyTo : String(b.notifyTo || '').split(/[\s,;]+/)).map((x) => String(x).trim()).filter(Boolean);
  if (notifyTo.some((x) => !EMAIL.test(x))) throw new Error('One of the notification addresses is not valid.');
  const port = Number(b.port) || 587;
  const next = {
    enabled: b.enabled === true, host: String(b.host || DEFAULT.host).trim().slice(0, 120), port: port > 0 && port < 65536 ? port : 587, user, from,
    fromName: String(b.fromName ?? '').replace(/[\r\n"<>]/g, '').slice(0, 80) || DEFAULT.fromName, notifyTo: notifyTo.slice(0, 10),
    autoReply: b.autoReply === true, autoReplySubject: String(b.autoReplySubject || DEFAULT.autoReplySubject).replace(/[\r\n]/g, ' ').slice(0, 150), autoReplyBody: String(b.autoReplyBody || DEFAULT.autoReplyBody).slice(0, 3000),
    pass: b.clearPassword ? '' : b.password ? enc(String(b.password)) : cur.pass,
  };
  writeJson('mail', next);
  return publicMail();
}

// Microsoft Graph sender (HTTPS, port 443) — used when GRAPH_TENANT_ID / GRAPH_CLIENT_ID / GRAPH_CLIENT_SECRET are set.
// Needed on hosts that block outbound SMTP (e.g. Railway Hobby). Azure app needs the Microsoft Graph "Mail.Send" APPLICATION permission (admin consent).
const graphOn = () => !!(process.env.GRAPH_TENANT_ID && process.env.GRAPH_CLIENT_ID && process.env.GRAPH_CLIENT_SECRET);
let tok = { v: '', exp: 0 };
async function graphToken() {
  if (tok.v && Date.now() < tok.exp - 60e3) return tok.v;
  const r = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(process.env.GRAPH_TENANT_ID)}/oauth2/v2.0/token`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: AbortSignal.timeout(15000),
    body: new URLSearchParams({ client_id: process.env.GRAPH_CLIENT_ID, client_secret: process.env.GRAPH_CLIENT_SECRET, scope: 'https://graph.microsoft.com/.default', grant_type: 'client_credentials' }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(`Microsoft sign-in failed: ${String(j.error_description || j.error || r.status).split('\n')[0].slice(0, 160)}`);
  tok = { v: j.access_token, exp: Date.now() + (j.expires_in || 3000) * 1000 };
  return tok.v;
}
const graphTransport = (sender) => nodemailer.createTransport({
  name: 'graph', version: '1',
  send(mail, done) {
    mail.message.build(async (err, buf) => {
      if (err) return done(err);
      try {
        const r = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(sender)}/sendMail`, {
          method: 'POST', headers: { Authorization: `Bearer ${await graphToken()}`, 'Content-Type': 'text/plain' }, body: buf.toString('base64'), signal: AbortSignal.timeout(60000),
        });
        if (r.status === 202) return done(null, { messageId: '', accepted: [], rejected: [] });
        const j = await r.json().catch(() => ({}));
        done(new Error(`Microsoft Graph ${r.status}: ${String(j.error?.message || j.error?.code || 'send failed').slice(0, 160)}`));
      } catch (e) { done(e); }
    });
  },
});
function transport(c) {
  if (graphOn()) return graphTransport(c.from || c.user);
  return nodemailer.createTransport({ host: c.host, port: c.port, secure: c.port === 465, requireTLS: c.port !== 465, auth: { user: c.user, pass: dec(c.pass) }, connectionTimeout: 12000, greetingTimeout: 12000, socketTimeout: 20000 });
}
const ready = (c) => c.enabled && (graphOn() ? c.user || c.from : c.host && c.user && c.pass);
const fromOf = (c) => ({ name: c.fromName, address: c.from || c.user });

export async function sendTest(to) {
  const c = load();
  if (graphOn() ? !(c.user || c.from) : !c.host || !c.user || !c.pass) throw new Error(graphOn() ? 'Save the mailbox first.' : 'Save the mailbox and password first.');
  if (!EMAIL.test(to)) throw new Error('Enter a valid recipient address.');
  await transport(c).sendMail({ from: fromOf(c), to, subject: 'DSK Legal website — test email', text: 'This is a test message from the DSK Legal admin dashboard. If you can read it, outgoing email is configured correctly.' });
}

const emailOf = (fields) => Object.entries(fields).map(([k, v]) => (/e-?mail/i.test(k) && EMAIL.test(String(v).trim()) ? String(v).trim() : '')).find(Boolean) || '';
const nameOf = (f) => f.name || f['Full name'] || f['Name'] || Object.entries(f).find(([k]) => /name/i.test(k))?.[1] || '';
const TITLES = { contact: 'contact enquiry', internship: 'internship application', job: 'job application' };

/** Fire-and-forget after a form is stored; records the outcome on the submission so the inbox can show it. */
export async function notifySubmission(sub) {
  const c = load();
  if (!ready(c)) return;
  let status = '';
  try {
    const t = transport(c); const who = String(nameOf(sub.data)).slice(0, 80) || 'unknown';
    const attachments = sub.cv ? [{ filename: sub.cvName || sub.cv, path: path.join(PRIVATE_DIR, path.basename(sub.cv)) }].filter((a) => fs.existsSync(a.path)) : [];
    if (c.notifyTo.length) {
      const text = Object.entries(sub.data).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
      const reply = emailOf(sub.data);
      await t.sendMail({ from: fromOf(c), to: c.notifyTo, replyTo: reply || undefined, subject: `[Website] New ${TITLES[sub.type] || sub.type} — ${who}`.replace(/[\r\n]/g, ' '), text: `${text}\n\n— Received ${sub.at}${sub.cv ? '\n(CV attached)' : ''}`, attachments });
      status = 'notified';
    }
    const to = emailOf(sub.data);
    if (c.autoReply && to) {
      await t.sendMail({ from: fromOf(c), to, subject: c.autoReplySubject, text: c.autoReplyBody.replace(/\{name\}/g, who) });
      status += (status ? ' + ' : '') + 'auto-reply sent';
    }
  } catch (e) { status = `failed: ${String(e.message || e).slice(0, 160)}`; console.warn('[cms] mail failed:', status); }
  if (status) saveSubmissions(submissions().map((s) => (s.id === sub.id ? { ...s, mail: status } : s)));
}
