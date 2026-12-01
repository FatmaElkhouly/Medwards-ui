import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Navigation, Plus, Star } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { areas, governorates } from '../../data.js';
import { Badge, Empty, Field, FilterBar, HospitalPhoto, Modal, Notice, Page, SearchInput } from '../../components/ui.jsx';
import LocationEditor, { LocationFields } from '../../components/LocationEditor.jsx';
import { parseLocation } from '../../geo.js';

function AddHospital({ onClose }) {
  const { t, L, actions, notify } = useStore();
  const [f, setF] = useState({ en: '', address: '', gov: 'cai', area: 'maadi', priority: false });
  const [tried, setTried] = useState(false);
  const [geoText, setGeoText] = useState('');
  const [radius, setRadius] = useState(150);
  const geo = parseLocation(geoText);
  const geoBad = geoText.trim() && geo.error;
  const ok = f.en.trim() && f.address.trim() && !geoBad;
  const save = () => {
    setTried(true);
    if (!ok) return;
    actions.addHospital({ name: { en: f.en.trim(), ar: f.en.trim() }, address: { en: f.address.trim(), ar: f.address.trim() }, area: f.area, priority: f.priority, geo: geo.error ? null : { lat: geo.lat, lng: geo.lng, radius } });
    notify(t('toastHospitalAdded'));
    onClose();
  };
  return (
    <Modal title={t('addHospital')} onClose={onClose}>
      <Field label={t('hospitalName')} required error={tried && !f.en.trim() && t('required')}><input className="input" value={f.en} onChange={(e) => setF({ ...f, en: e.target.value })} autoFocus /></Field>
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Field label={t('governorate')}>
          <select className="select" value={f.gov} onChange={(e) => setF({ ...f, gov: e.target.value, area: areas.find((a) => a.gov === e.target.value).id })}>
            {governorates.map((g) => <option key={g.id} value={g.id}>{L(g.name)}</option>)}
          </select>
        </Field>
        <Field label={t('area')}>
          <select className="select" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })}>
            {areas.filter((a) => a.gov === f.gov).map((a) => <option key={a.id} value={a.id}>{L(a.name)}</option>)}
          </select>
        </Field>
      </div>
      <Field label={t('address')} required error={tried && !f.address.trim() && t('required')}><input className="input" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
      <label className="row" style={{ cursor: 'pointer' }}><input type="checkbox" checked={f.priority} onChange={(e) => setF({ ...f, priority: e.target.checked })} /> {t('markPriority')}</label>
      <hr className="divider" />
      <h3>{t('gpsLocation')} <span className="muted small">({t('optional')})</span></h3>
      <LocationFields text={geoText} setText={setGeoText} radius={radius} setRadius={setRadius} searchQuery={`${f.en} ${f.address}`.trim() || 'hospital Cairo'} />
      <button className="btn lg" onClick={save}>{t('addHospital')}</button>
    </Modal>
  );
}

export default function Hospitals() {
  const { t, L, data, rep, hospPlace, actions, notify } = useStore();
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const [gov, setGov] = useState('all');
  const [ar, setAr] = useState('all');
  const [noPhoto, setNoPhoto] = useState(params.get('nophoto') === '1');
  const [noGeo, setNoGeo] = useState(params.get('nogeo') === '1');
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const s = q.trim().toLowerCase();
  const list = data.hospitals.filter((h) => {
    const a = areas.find((x) => x.id === h.area);
    if (gov !== 'all' && a.gov !== gov) return false;
    if (ar !== 'all' && h.area !== ar) return false;
    if (noPhoto && h.photo) return false;
    if (noGeo && h.geo) return false;
    if (!s) return true;
    return [L(h.name), h.name.en, ...h.contacts.map((c) => c.name)].some((x) => x.toLowerCase().includes(s));
  });
  const missing = data.hospitals.filter((h) => !h.photo).length;
  const missingGeo = data.hospitals.filter((h) => !h.geo).length;
  const nAreas = new Set(data.hospitals.map((h) => h.area)).size;

  return (
    <Page title={t('hospitalsDatabase')} actions={<button className="btn sm" onClick={() => setAdding(true)}><Plus size={16} /><span className="hide-mobile">{t('addHospital')}</span></button>}>
      <FilterBar active={[q, gov !== 'all', ar !== 'all'].filter(Boolean).length}>
        <Field label={t('search')} className="wide"><SearchInput value={q} onChange={setQ} placeholder={t('searchHospitalPh')} /></Field>
        <Field label={`1 · ${t('governorate')}`}>
          <select className="select" value={gov} onChange={(e) => { setGov(e.target.value); setAr('all'); }}>
            <option value="all">{t('allGovernorates')}</option>
            {governorates.map((g) => <option key={g.id} value={g.id}>{L(g.name)}</option>)}
          </select>
        </Field>
        <Field label={`2 · ${t('area')}`}>
          <select className="select" value={ar} onChange={(e) => setAr(e.target.value)}>
            <option value="all">{t('allAreas')}</option>
            {areas.filter((a) => gov === 'all' || a.gov === gov).map((a) => <option key={a.id} value={a.id}>{L(a.name)}</option>)}
          </select>
        </Field>
      </FilterBar>
      <div className="row between wrap">
        <span><strong>{t('nHospitalsFacilities', { n: list.length })}</strong> <span className="muted">· {t('govAreasCount', { g: governorates.length, a: nAreas })}</span></span>
        <div className="chips">
          {missingGeo > 0 && <button className={`chip ${noGeo ? 'on' : ''}`} onClick={() => setNoGeo(!noGeo)}><MapPin size={14} />{t('nWithoutGeo', { n: missingGeo })}</button>}
          {missing > 0 && <button className={`chip ${noPhoto ? 'on' : ''}`} onClick={() => setNoPhoto(!noPhoto)}>{t('nWithoutPicture', { n: missing })}</button>}
        </div>
      </div>
      <Notice icon={Navigation}>{t('geoPageNotice')}</Notice>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', alignItems: 'start' }}>
        {list.map((h) => {
          const r = h.rep && rep(h.rep);
          return (
            <div key={h.id} className="card flush">
              <HospitalPhoto has={h.photo} height={130} onUpload={() => { actions.setPhoto(h.id); notify(t('toastPhoto')); }} />
              <div className="stack xs" style={{ padding: 16 }}>
                <span className="small" style={{ color: 'var(--blue)', fontWeight: 600 }}>{hospPlace(h)}</span>
                <div className="row between top">
                  <strong style={{ fontSize: 15 }}>{L(h.name)}</strong>
                  <button className="icon-btn plain" style={{ width: 32, height: 32 }} onClick={() => actions.togglePriority(h.id)} aria-label={t('markPriority')} title={t('markPriority')}>
                    <Star size={18} fill={h.priority ? 'var(--brand)' : 'none'} color={h.priority ? 'var(--brand)' : 'var(--muted)'} />
                  </button>
                </div>
                <span className="small muted">{L(h.address)}</span>
                <span className="small">{t('nContacts', { n: h.contacts.length })} · {r ? L(r.name) : <span style={{ color: 'var(--brand-deep)' }}>{t('notAssigned')}</span>}</span>
                {h.priority && <span><Badge tone="orange">{t('priority')}</Badge></span>}
                <div className="geo-row">
                  {h.geo ? <Badge tone="green" icon={MapPin}>{t('geoSet', { m: h.geo.radius })}</Badge> : <Badge tone="red" icon={MapPin}>{t('geoMissing')}</Badge>}
                  <button className={`btn sm ${h.geo ? 'ghost' : ''}`} onClick={() => setEditing(h.id)}>{h.geo ? t('editLocation') : t('setLocation')}</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {list.length === 0 && <Empty>{t('noResults')}</Empty>}
      {adding && <AddHospital onClose={() => setAdding(false)} />}
      {editing && <LocationEditor hospital={data.hospitals.find((h) => h.id === editing)} onClose={() => setEditing(null)} />}
    </Page>
  );
}
