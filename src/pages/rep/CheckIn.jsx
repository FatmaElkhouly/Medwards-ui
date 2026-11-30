import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Building2, CheckCircle2, Crosshair, MapPin } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Field, Notice, Page } from '../../components/ui.jsx';

export default function CheckIn() {
  const { t, L, data, hosp, area, fmtTime, relDay, actions } = useStore();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const mine = data.hospitals.filter((h) => h.rep === 'r1');
  const [hid, setHid] = useState(params.get('h') || mine[0]?.id);
  const [sim, setSim] = useState('at');
  const [state, setState] = useState('idle'); // idle | locating | verified | far
  const [fix, setFix] = useState(null);
  const h = hosp(hid);

  useEffect(() => { setState('idle'); setFix(null); }, [hid, sim]);

  const locate = () => {
    setState('locating');
    setTimeout(() => {
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      if (sim === 'at') {
        setFix({ time, meters: 20 + Math.floor(Math.random() * 90) });
        setState('verified');
      } else {
        setFix({ time, meters: 2100 + Math.floor(Math.random() * 900) });
        setState('far');
      }
    }, 1600);
  };

  const start = () => {
    actions.setCheckin({ hospital: hid, time: fix.time, meters: fix.meters });
    nav('/rep/report/new');
  };

  const lastReport = data.reports.filter((r) => r.hospital === hid).sort((a, b) => b.date.localeCompare(a.date))[0];
  const planned = Object.values(data.plans.r1 || {}).flatMap((p) => p.visits).find((v) => v.hospital === hid && v.purpose);

  return (
    <Page title={t('gpsCheckIn')} back="/rep">
      <div className="cols">
        <div className="stack">
          <Field label={t('hospitalFromArea')}>
            <select className="select" value={hid} onChange={(e) => setHid(e.target.value)}>
              {mine.map((x) => <option key={x.id} value={x.id}>{L(x.name)} · {L(area(x.area).name)}</option>)}
            </select>
          </Field>

          <div className="gps-stage" aria-hidden="true">
            <div className="gps-zone" />
            <div className="gps-hosp"><Building2 size={16} /></div>
            {state === 'locating' && <div className="pulse" />}
            {(state === 'verified' || state === 'far') && <div className={`gps-pin ${state === 'far' ? 'far' : ''}`}><MapPin size={34} fill="currentColor" stroke="#fff" /></div>}
            <span className="badge" style={{ position: 'absolute', bottom: 12, insetInlineStart: 12, background: '#fff' }}>{t('hospitalZone')}</span>
          </div>

          {state === 'verified' && (
            <Notice tone="green" icon={CheckCircle2}>
              <strong>{t('locationVerified')}</strong><br />
              {t('youAreAt', { name: L(h.name) })}<br />
              <span className="small muted">{fmtTime(fix.time)} · {t('metersFromEntrance', { m: fix.meters })}</span>
            </Notice>
          )}
          {state === 'far' && (
            <Notice tone="orange" icon={AlertTriangle}>
              <strong>{t('notAtLocation')}</strong><br />
              {t('notAtLocationBody', { km: (fix.meters / 1000).toFixed(1) })}
            </Notice>
          )}

          {state === 'verified' ? (
            <button className="btn lg block" onClick={start}>{t('startVisitReport')}</button>
          ) : (
            <button className="btn lg block" onClick={locate} disabled={state === 'locating'}>
              <Crosshair size={20} />{state === 'locating' ? t('locating') : state === 'far' ? t('tryAgain') : t('checkMyLocation')}
            </button>
          )}
          <p className="small muted">{t('checkInLocked')}</p>
        </div>

        <div className="stack">
          <div className="card stack sm">
            <h2>{L(h.name)}</h2>
            <span className="muted">{L(h.address)}</span>
            <hr className="divider" />
            <div className="row between"><span className="muted">{t('plannedPurpose')}</span><strong>{L(planned?.purpose) || '—'}</strong></div>
            <div className="row between"><span className="muted">{t('lastVisit')}</span><strong>{lastReport ? relDay(lastReport.date) : '—'}</strong></div>
            <div className="row between"><span className="muted">{t('contacts')}</span><strong>{h.contacts.length}</strong></div>
          </div>
          <div className="card stack sm">
            <span className="eyebrow">{t('demoControls')}</span>
            <p className="small muted">{t('demoControlsHint')}</p>
            <div className="segmented block">
              <button className={sim === 'at' ? 'on' : ''} onClick={() => setSim('at')}>{t('simAt')}</button>
              <button className={sim === 'far' ? 'on' : ''} onClick={() => setSim('far')}>{t('simFar')}</button>
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}
