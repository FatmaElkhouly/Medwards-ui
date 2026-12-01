import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPinned, ShieldCheck } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { PURPOSES } from '../../data.js';
import { Badge, Field, Notice, Page } from '../../components/ui.jsx';

export default function NewReport() {
  const { t, L, data, hosp, area, fmtTime, fmtDate, todayIso, actions, notify } = useStore();
  const nav = useNavigate();
  const ci = data.checkin;
  const mine = data.hospitals.filter((h) => h.rep === 'r1');
  const [hid, setHid] = useState(ci?.hospital || mine[0]?.id);
  const [purpose, setPurpose] = useState('demo');
  const h = hosp(hid);
  const [contactId, setContactId] = useState(h?.contacts[0]?.id || 'new');
  const [nc, setNc] = useState({ name: '', title: '', phone: '' });
  const [notes, setNotes] = useState('');
  const [next, setNext] = useState('');
  const [tried, setTried] = useState(false);

  const isNew = contactId === 'new' || !h.contacts.length;
  const errs = {
    name: isNew && !nc.name.trim() ? t('required') : null,
    title: isNew && !nc.title.trim() ? t('required') : null,
    phone: isNew && !/^[0-9 +]{8,}$/.test(nc.phone.trim()) ? t('phoneInvalid') : null,
    notes: notes.trim().length < 10 ? t('notesTooShort') : null,
    next: !next.trim() ? t('required') : null,
  };
  const valid = !Object.values(errs).some(Boolean);

  const submit = () => {
    setTried(true);
    if (!valid) return;
    const ct = isNew ? { name: nc.name.trim(), phone: nc.phone.trim(), title: nc.title.trim() } : h.contacts.find((c) => c.id === contactId);
    if (isNew) actions.addContact(hid, ct);
    const now = new Date();
    actions.addReport({
      rep: 'r1', hospital: hid, date: todayIso,
      time: ci?.time || `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      contact: ct.name, phone: ct.phone, purpose, gps: Boolean(ci && ci.hospital === hid), meters: ci && ci.hospital === hid ? ci.meters : null, notes: notes.trim(), next: next.trim(),
    });
    notify(t('toastReportSent'));
    nav('/rep/reports');
  };

  return (
    <Page title={t('dailyReport')} back={ci ? '/rep/check-in' : '/rep/reports'}>
      <div className="cols">
        <div className="card stack">
          {ci ? (
            <Notice tone="green" icon={ShieldCheck}>
              <strong>{t('gpsVerifiedAt', { name: L(hosp(ci.hospital).name) })}</strong><br />
              <span className="small">{t('checkedInAt', { time: fmtTime(ci.time) })} · {t('metersFromPin', { m: ci.meters })}</span>
            </Notice>
          ) : (
            <Notice tone="orange" icon={MapPinned}>
              {t('noCheckInWarning')} <button className="btn ghost sm" onClick={() => nav('/rep/check-in')}>{t('checkInFirst')}</button>
            </Notice>
          )}

          <Field label={t('hospital')} hint={t('onlyAssigned')}>
            <select className="select" value={hid} disabled={Boolean(ci)} onChange={(e) => { setHid(e.target.value); setContactId(hosp(e.target.value).contacts[0]?.id || 'new'); }}>
              {mine.map((x) => <option key={x.id} value={x.id}>{L(x.name)} · {L(area(x.area).name)}</option>)}
            </select>
          </Field>

          <Field label={t('visitDate')}>
            <input className="input" value={fmtDate(todayIso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} readOnly />
          </Field>

          <Field label={t('purposeOfVisit')} required>
            <div className="chips">
              {Object.entries(PURPOSES).map(([k, v]) => (
                <button key={k} type="button" className={`chip ${purpose === k ? 'on' : ''}`} onClick={() => setPurpose(k)}>{L(v)}</button>
              ))}
            </div>
          </Field>

          <Field label={t('contactMet')} required>
            <select className="select" value={isNew ? 'new' : contactId} onChange={(e) => setContactId(e.target.value)}>
              {h.contacts.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.title}</option>)}
              <option value="new">{t('addNewContact')}</option>
            </select>
          </Field>
          {isNew && (
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
              <Field label={t('contactName')} required error={tried && errs.name}>
                <input className={`input ${tried && errs.name ? 'invalid' : ''}`} value={nc.name} onChange={(e) => setNc({ ...nc, name: e.target.value })} placeholder="Dr. …" />
              </Field>
              <Field label={t('jobTitle')} required error={tried && errs.title}>
                <input className={`input ${tried && errs.title ? 'invalid' : ''}`} value={nc.title} onChange={(e) => setNc({ ...nc, title: e.target.value })} placeholder={t('jobTitlePh')} />
              </Field>
              <Field label={t('contactNumber')} required error={tried && errs.phone}>
                <input className={`input ${tried && errs.phone ? 'invalid' : ''}`} inputMode="tel" value={nc.phone} onChange={(e) => setNc({ ...nc, phone: e.target.value })} placeholder="01x xxx xxxx" />
              </Field>
            </div>
          )}

          <Field label={t('whatHappened')} required error={tried && errs.notes}>
            <textarea className={`textarea ${tried && errs.notes ? 'invalid' : ''}`} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('whatHappenedPh')} />
          </Field>
          <Field label={t('nextStep')} required error={tried && errs.next}>
            <input className={`input ${tried && errs.next ? 'invalid' : ''}`} value={next} onChange={(e) => setNext(e.target.value)} placeholder={t('nextStepPh')} />
          </Field>

          <div className="row wrap">
            <button className="btn lg" onClick={submit}>{t('submitReport')}</button>
            <button className="btn secondary lg" onClick={() => notify(t('toastDraft'))}>{t('saveDraft')}</button>
          </div>
          <p className="small muted">{t('reportLocked')}</p>
        </div>

        <div className="card stack sm">
          <h2>{L(h.name)}</h2>
          <span className="muted">{L(h.address)}</span>
          {h.priority && <Badge tone="orange">{t('priority')}</Badge>}
          <hr className="divider" />
          <span className="eyebrow">{t('contacts')}</span>
          {h.contacts.length === 0 && <p className="small muted">{t('noContactsYet')}</p>}
          {h.contacts.map((c) => (
            <div key={c.id} className="stack xs"><strong>{c.name}</strong><span className="small muted">{c.title} · {c.phone}</span></div>
          ))}
        </div>
      </div>
    </Page>
  );
}
