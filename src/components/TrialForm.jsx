import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useStore } from '../store.jsx';

const EMPTY = { name: '', company: '', title: '', phone: '', email: '', reps: '', city: '', message: '', website: '' };

// Quotation request form. Sends to /api/trial, which forwards it to Telegram.
export default function TrialForm({ source = 'demo', titleId }) {
  const { t, lang } = useStore();
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent | failed
  const set = (k) => (e) => { setF((x) => ({ ...x, [k]: e.target.value })); setErr((x) => ({ ...x, [k]: false })); };

  const submit = async (e) => {
    e.preventDefault();
    const bad = {};
    if (!f.name.trim()) bad.name = true;
    if (!f.company.trim()) bad.company = true;
    if (f.phone.replace(/\D/g, '').length < 6) bad.phone = true;
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) bad.email = true;
    if (Object.keys(bad).length) {
      setErr(bad);
      document.getElementById(`tr-${Object.keys(bad)[0]}`)?.focus();
      return;
    }
    setState('sending');
    try {
      const r = await fetch('/api/trial', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, lang, source }) });
      const out = await r.json().catch(() => ({}));
      setState(r.ok && out.ok ? 'sent' : 'failed');
    } catch {
      setState('failed');
    }
  };

  if (state === 'sent') {
    return (
      <section id="trial" className="trial card" aria-live="polite">
        <CheckCircle2 size={40} className="trial-ok" aria-hidden="true" />
        <h2>{t('trialThanksTitle')}</h2>
        <p className="muted">{t('trialThanksBody')}</p>
        <button className="btn secondary" onClick={() => { setF(EMPTY); setState('idle'); }}>{t('trialAnother')}</button>
      </section>
    );
  }

  const field = (k, label, props = {}) => (
    <div className={`field ${props.wide ? 'span2' : ''}`}>
      <label htmlFor={`tr-${k}`}>{label}{props.required && <span className="req"> *</span>}</label>
      {props.select ? (
        <select id={`tr-${k}`} className="select" value={f[k]} onChange={set(k)}>{props.select}</select>
      ) : props.area ? (
        <textarea id={`tr-${k}`} className="input" rows={3} value={f[k]} onChange={set(k)} maxLength={1000} placeholder={props.placeholder} />
      ) : (
        <input id={`tr-${k}`} className={`input ${err[k] ? 'invalid' : ''}`} value={f[k]} onChange={set(k)} type={props.type || 'text'}
          dir={props.ltr ? 'ltr' : undefined} autoComplete={props.auto} maxLength={props.max || 160} placeholder={props.placeholder}
          aria-invalid={err[k] ? 'true' : undefined} aria-describedby={err[k] ? `tr-${k}-err` : undefined} />
      )}
      {err[k] && <span className="err" id={`tr-${k}-err`}>{props.errText}</span>}
    </div>
  );

  return (
    <section id="trial" className="trial card">
      <div className="trial-head">
        <h2 id={titleId}>{t('trialTitle')}</h2>
        <p className="muted">{t('trialLead')}</p>
      </div>
      <form className="trial-grid" onSubmit={submit} noValidate>
        {field('name', t('trialName'), { required: true, auto: 'name', errText: t('trialNameErr') })}
        {field('company', t('trialCompany'), { required: true, auto: 'organization', errText: t('trialCompanyErr') })}
        {field('phone', t('trialPhone'), { required: true, type: 'tel', ltr: true, auto: 'tel', max: 40, placeholder: '01x xxxx xxxx', errText: t('trialPhoneErr') })}
        {field('email', t('trialEmail'), { type: 'email', ltr: true, auto: 'email', placeholder: 'name@company.com', errText: t('trialEmailErr') })}
        {field('title', t('trialJob'), { auto: 'organization-title' })}
        {field('city', t('trialCity'), { auto: 'address-level2' })}
        {field('reps', t('trialReps'), {
          wide: true,
          select: [
            <option key="" value="">{t('trialRepsPick')}</option>,
            ...['1–10', '11–50', '51–200', '200+'].map((v) => <option key={v} value={v}>{v}</option>),
          ],
        })}
        {field('message', t('trialMessage'), { wide: true, area: true, placeholder: t('trialMessageHint') })}
        <div className="trial-hp" aria-hidden="true">
          <label htmlFor="tr-website">Website</label>
          <input id="tr-website" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
        </div>
        {state === 'failed' && <p className="err span2" role="alert">{t('trialFailed')}</p>}
        <div className="span2 trial-actions">
          <button className="btn" type="submit" disabled={state === 'sending'}>
            <Send size={16} aria-hidden="true" />{state === 'sending' ? t('trialSending') : t('trialSubmit')}
          </button>
        </div>
      </form>
    </section>
  );
}
