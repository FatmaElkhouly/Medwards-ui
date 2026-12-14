// Vercel serverless function: receives the quotation request form and forwards it to Telegram.
// Needs two environment variables set in Vercel (Project → Settings → Environment Variables):
//   TELEGRAM_BOT_TOKEN — the token BotFather gives you
//   TELEGRAM_CHAT_ID   — your chat id (or a group's id) where requests should arrive
// The token stays on the server; the browser never sees it.

const FIELDS = {
  name: { label: 'Name', required: true, max: 120 },
  company: { label: 'Company', required: true, max: 160 },
  title: { label: 'Job title', max: 120 },
  phone: { label: 'Phone / WhatsApp', required: true, max: 40 },
  email: { label: 'Email', max: 160 },
  reps: { label: 'Sales reps', max: 20 },
  city: { label: 'City', max: 80 },
  message: { label: 'Message', max: 1000 },
};

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body && typeof body === 'object' ? body : {};

  // Hidden "website" field: people never fill it, spam bots usually do. Pretend success.
  if (clean(body.website, 200)) return res.status(200).json({ ok: true });

  const data = {};
  for (const [key, f] of Object.entries(FIELDS)) {
    data[key] = clean(body[key], f.max);
    if (f.required && !data[key]) return res.status(400).json({ ok: false, error: 'missing', field: key });
  }
  if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) return res.status(400).json({ ok: false, error: 'email' });
  if (!/\d{6,}/.test(data.phone.replace(/\D/g, ''))) return res.status(400).json({ ok: false, error: 'phone' });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return res.status(500).json({ ok: false, error: 'not_configured' });

  const when = new Date().toLocaleString('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'medium', timeStyle: 'short' });
  const lines = ['New MedWards quotation request', ''];
  for (const [key, f] of Object.entries(FIELDS)) if (data[key]) lines.push(`${f.label}: ${data[key]}`);
  const source = body.source === 'home' ? 'Home page' : 'Demo page';
  lines.push('', `Sent from: ${source}`, `Language: ${body.lang === 'ar' ? 'Arabic' : 'English'}`, `Received: ${when} (Cairo)`);

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Plain text (no parse_mode), so nothing a visitor types can change the formatting.
      body: JSON.stringify({ chat_id: chatId, text: lines.join('\n'), disable_web_page_preview: true }),
    });
    const out = await tg.json().catch(() => ({}));
    if (!tg.ok || !out.ok) return res.status(502).json({ ok: false, error: 'telegram' });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false, error: 'telegram' });
  }
}
