import { useState } from 'react';
import { MapPinOff, Navigation, Phone, UserPlus } from 'lucide-react';
import { directionsLink } from '../../geo.js';
import { useStore } from '../../store.jsx';
import { Badge, Empty, Field, HospitalPhoto, Page, SearchInput } from '../../components/ui.jsx';

export function AddContactForm({ hospital, onDone }) {
  const { t, L, actions, notify } = useStore();
  const [f, setF] = useState({ name: '', phone: '', title: '' });
  const [tried, setTried] = useState(false);
  const errs = {
    name: !f.name.trim() ? t('required') : null,
    phone: !/^[0-9 +]{8,}$/.test(f.phone.trim()) ? t('phoneInvalid') : null,
    title: !f.title.trim() ? t('required') : null,
  };
  const save = () => {
    setTried(true);
    if (Object.values(errs).some(Boolean)) return;
    actions.addContact(hospital.id, { name: f.name.trim(), phone: f.phone.trim(), title: f.title.trim() });
    notify(t('toastContactAdded'));
    onDone();
  };
  return (
    <div className="stack sm" style={{ background: 'var(--bg)', borderRadius: 12, padding: 14 }}>
      <strong className="small">{t('newContactAt', { name: L(hospital.name) })}</strong>
      <Field label={t('name')} required error={tried && errs.name}><input className={`input ${tried && errs.name ? 'invalid' : ''}`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus /></Field>
      <Field label={t('phone')} required error={tried && errs.phone}><input className={`input ${tried && errs.phone ? 'invalid' : ''}`} inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="01x xxx xxxx" /></Field>
      <Field label={t('jobTitle')} required error={tried && errs.title}><input className={`input ${tried && errs.title ? 'invalid' : ''}`} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder={t('jobTitlePh')} /></Field>
      <div className="row"><button className="btn sm" onClick={save}>{t('saveContact')}</button><button className="btn secondary sm" onClick={onDone}>{t('cancel')}</button></div>
    </div>
  );
}

function HospitalCard({ h }) {
  const { t, L, data, relDay, addDays, todayIso } = useStore();
  const [adding, setAdding] = useState(false);
  const openProps = data.proposals.filter((p) => p.hospital === h.id && p.status === 'followup').length;
  const last = h.lastVisit == null ? null : addDays(todayIso, h.lastVisit);
  const stale = h.lastVisit != null && h.lastVisit <= -30;
  return (
    <div className="card flush">
      <HospitalPhoto has={h.photo} height={120} />
      <div className="stack sm" style={{ padding: 16 }}>
        <div className="row between top">
          <div className="stack xs"><strong style={{ fontSize: 15 }}>{L(h.name)}</strong><span className="small muted">{L(h.address)}</span></div>
          {h.priority && <Badge tone="orange">{t('priority')}</Badge>}
        </div>
        <div className="row wrap" style={{ gap: 6 }}>
          {stale ? <Badge tone="red">{t('notVisitedDays', { n: -h.lastVisit })}</Badge> : last && <Badge>{t('lastVisitOn', { d: relDay(last) })}</Badge>}
          {openProps > 0 && <Badge tone="blue">{t('nOpenProposals', { n: openProps })}</Badge>}
        </div>
        <hr className="divider" />
        {h.contacts.length === 0 && <span className="small muted">{t('noContactsYet')}</span>}
        {h.contacts.map((c) => (
          <div key={c.id} className="row">
            <div className="grow stack xs"><strong className="small">{c.name}</strong><span className="xs muted">{c.title}</span></div>
            <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="btn ghost sm"><Phone size={14} />{c.phone}</a>
          </div>
        ))}
        {adding ? <AddContactForm hospital={h} onDone={() => setAdding(false)} /> : (
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn secondary sm" onClick={() => setAdding(true)}><UserPlus size={16} />{t('addContact')}</button>
            {h.geo
              ? <a className="btn ghost sm" href={directionsLink(h.geo)} target="_blank" rel="noreferrer"><Navigation size={16} />{t('directions')}</a>
              : <span className="badge red"><MapPinOff size={13} />{t('geoMissing')}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Territory() {
  const { t, L, data, rep, area } = useStore();
  const me = rep('r1');
  const [a, setA] = useState('all');
  const [q, setQ] = useState('');
  const mine = data.hospitals.filter((h) => h.rep === 'r1');
  const list = mine.filter((h) => (a === 'all' || h.area === a) && (!q.trim() || L(h.name).toLowerCase().includes(q.trim().toLowerCase()) || h.name.en.toLowerCase().includes(q.trim().toLowerCase())));
  const prio = list.filter((h) => h.priority);
  const rest = list.filter((h) => !h.priority);
  const grid = { gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', alignItems: 'start' };
  return (
    <Page title={t('myTerritory')} back="/rep/more">
      <div className="stack sm">
        <SearchInput value={q} onChange={setQ} placeholder={t('searchHospitals')} />
        <div className="chips">
          <button className={`chip ${a === 'all' ? 'on' : ''}`} onClick={() => setA('all')}>{t('all')} ({mine.length})</button>
          {me.areas.map((id) => {
            const n = mine.filter((h) => h.area === id).length;
            return n > 0 && <button key={id} className={`chip ${a === id ? 'on' : ''}`} onClick={() => setA(id)}>{L(area(id).name)} ({n})</button>;
          })}
        </div>
      </div>
      {prio.length > 0 && <><h2>{t('priorityHospitals')}</h2><div className="grid" style={grid}>{prio.map((h) => <HospitalCard key={h.id} h={h} />)}</div></>}
      {rest.length > 0 && <><h2>{t('allHospitals')}</h2><div className="grid" style={grid}>{rest.map((h) => <HospitalCard key={h.id} h={h} />)}</div></>}
      {list.length === 0 && <Empty>{t('noResults')}</Empty>}
      <p className="small muted">{t('territoryHint')}</p>
    </Page>
  );
}
