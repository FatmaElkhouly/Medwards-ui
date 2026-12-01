import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Building2, CheckCircle2, Crosshair, MapPin, MapPinOff, Navigation } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { directionsLink, distanceMeters } from '../../geo.js';
import { Field, Notice, Page } from '../../components/ui.jsx';
import { MapPreview } from '../../components/LocationEditor.jsx';

const nowHHMM = () => { const n = new Date(); return `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`; };

export default function CheckIn() {
  const { t, L, data, hosp, area, fmtTime, relDay, actions } = useStore();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const mine = data.hospitals.filter((h) => h.rep === 'r1');
  const [hid, setHid] = useState(params.get('h') || mine[0]?.id);
  const [sim, setSim] = useState('at'); // at | far | real
  const [state, setState] = useState('idle'); // idle | locating | verified | far | error
  const [fix, setFix] = useState(null);
  const [err, setErr] = useState('');
  const h = hosp(hid);
  const geo = h?.geo;

  useEffect(() => { setState('idle'); setFix(null); setErr(''); }, [hid, sim]);

  const finish = (meters, accuracy) => {
    const fixNow = { time: nowHHMM(), meters, accuracy };
    setFix(fixNow);
    setState(meters <= geo.radius ? 'verified' : 'far');
  };

  const locate = () => {
    setState('locating');
    setErr('');
    if (sim === 'real') {
      if (!navigator.geolocation) { setErr(t('geoUnsupported')); setState('error'); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => finish(distanceMeters(geo, { lat: pos.coords.latitude, lng: pos.coords.longitude }), Math.round(pos.coords.accuracy)),
        (e) => { setErr(e.code === 1 ? t('geoDenied') : t('geoFailed')); setState('error'); },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
      );
      return;
    }
    setTimeout(() => finish(sim === 'at' ? 20 + Math.floor(Math.random() * Math.max(10, geo.radius - 50)) : 2100 + Math.floor(Math.random() * 900)), 1600);
  };

  const start = () => {
    actions.setCheckin({ hospital: hid, time: fix.time, meters: fix.meters });
    nav('/rep/report/new');
  };

  const lastReport = data.reports.filter((r) => r.hospital === hid).sort((a, b) => b.date.localeCompare(a.date))[0];
  const planned = Object.values(data.plans.r1 || {}).flatMap((p) => p.visits).find((v) => v.hospital === hid && v.purpose);
  const dist = (m) => (m >= 1000 ? t('kmAway', { km: (m / 1000).toFixed(1) }) : t('mAway', { m }));

  return (
    <Page title={t('gpsCheckIn')} back="/rep">
      <div className="cols">
        <div className="stack">
          <Field label={t('hospitalFromArea')}>
            <select className="select" value={hid} onChange={(e) => setHid(e.target.value)}>
              {mine.map((x) => <option key={x.id} value={x.id}>{L(x.name)} · {L(area(x.area).name)}{x.geo ? '' : ` · ${t('geoMissingShort')}`}</option>)}
            </select>
          </Field>

          {!geo ? (
            <Notice tone="orange" icon={MapPinOff}>
              <strong>{t('geoNotSetTitle')}</strong><br />
              {t('geoNotSetBody')}
            </Notice>
          ) : (
            <>
              <div className="gps-stage" aria-hidden="true">
                <div className="gps-zone" />
                <div className="gps-hosp"><Building2 size={16} /></div>
                {state === 'locating' && <div className="pulse" />}
                {(state === 'verified' || state === 'far') && <div className={`gps-pin ${state === 'far' ? 'far' : ''}`}><MapPin size={34} fill="currentColor" stroke="#fff" /></div>}
                <span className="badge" style={{ position: 'absolute', bottom: 12, insetInlineStart: 12, background: '#fff' }}>{t('hospitalZoneR', { m: geo.radius })}</span>
              </div>

              {state === 'verified' && (
                <Notice tone="green" icon={CheckCircle2}>
                  <strong>{t('locationVerified')}</strong><br />
                  {t('youAreAt', { name: L(h.name) })}<br />
                  <span className="small muted">{fmtTime(fix.time)} · {t('metersFromPin', { m: fix.meters })}{fix.accuracy ? ` · ${t('gpsAccuracy', { m: fix.accuracy })}` : ''}</span>
                </Notice>
              )}
              {state === 'far' && (
                <Notice tone="orange" icon={AlertTriangle}>
                  <strong>{t('notAtLocation')}</strong><br />
                  {t('notAtLocationBody2', { d: dist(fix.meters), r: geo.radius })}
                </Notice>
              )}
              {state === 'error' && <Notice tone="orange" icon={AlertTriangle}>{err}</Notice>}

              {state === 'verified' ? (
                <button className="btn lg block" onClick={start}>{t('startVisitReport')}</button>
              ) : (
                <button className="btn lg block" onClick={locate} disabled={state === 'locating'}>
                  <Crosshair size={20} />{state === 'locating' ? t('locating') : state === 'far' || state === 'error' ? t('tryAgain') : t('checkMyLocation')}
                </button>
              )}
              <p className="small muted">{t('checkInLocked')}</p>
            </>
          )}
        </div>

        <div className="stack">
          <div className="card stack sm">
            <h2>{L(h.name)}</h2>
            <span className="muted">{L(h.address)}</span>
            {geo && <MapPreview geo={geo} height={170} />}
            {geo && <a className="btn secondary sm" href={directionsLink(geo)} target="_blank" rel="noreferrer"><Navigation size={16} />{t('directions')}</a>}
            <hr className="divider" />
            <div className="row between"><span className="muted">{t('plannedPurpose')}</span><strong>{L(planned?.purpose) || '—'}</strong></div>
            <div className="row between"><span className="muted">{t('lastVisit')}</span><strong>{lastReport ? relDay(lastReport.date) : '—'}</strong></div>
            <div className="row between"><span className="muted">{t('contacts')}</span><strong>{h.contacts.length}</strong></div>
          </div>
          {geo && (
            <div className="card stack sm">
              <span className="eyebrow">{t('demoControls')}</span>
              <p className="small muted">{t('demoControlsHint2')}</p>
              <div className="segmented block">
                <button className={sim === 'at' ? 'on' : ''} onClick={() => setSim('at')}>{t('simAt')}</button>
                <button className={sim === 'far' ? 'on' : ''} onClick={() => setSim('far')}>{t('simFar')}</button>
                <button className={sim === 'real' ? 'on' : ''} onClick={() => setSim('real')}>{t('simReal')}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
