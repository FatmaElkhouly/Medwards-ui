import { useEffect, useState } from 'react';
import { MapPinned, MessageSquare, Send, ShieldCheck } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { PURPOSES } from '../../data.js';
import { Badge, Empty, Field, Modal, Page, SearchInput } from '../../components/ui.jsx';
import { branchName } from '../../company.js';
import { ScopePicker, useCompany, useScopeLabel } from './shared.jsx';

const TONE = { qualified: 'green', lost: 'red', awaiting: 'orange' };
const LABEL = { qualified: 'qualifiedWord', lost: 'lostWord', awaiting: 'awaitingEval' };
const ROLE_LABEL = { coord: 'coordinatorLabel', manager: 'managerLabel', general: 'generalManager' };

/** The whole report, as the other portals show it, with the comments and a box to add one. */
function ReportView({ r, repName, unitName }) {
  const { t, L, relDay, fmtTime, fmtDate, actions, notify } = useStore();
  const [text, setText] = useState('');
  useEffect(() => setText(''), [r.id]);
  const send = () => {
    if (!text.trim()) return;
    if (r.live) actions.addComment(r.id, text.trim(), 'general');
    else actions.gmComment(r.id, text.trim());
    setText('');
    notify(t('toastComment'));
  };
  return (
    <div className="stack">
      <div className="stack xs">
        <span className="small muted">{repName} · {unitName} · {r.contact}{r.phone ? ` · ${r.phone}` : ''}</span>
        <span className="small muted">{t('submittedOn', { d: fmtDate(r.date), time: fmtTime(r.time) })}</span>
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        <Badge tone={TONE[r.status]}>{t(LABEL[r.status])}</Badge>
        {r.purpose && <Badge tone="blue">{L(PURPOSES[r.purpose])}</Badge>}
        {r.gps ? <Badge tone="green" icon={ShieldCheck}>{t('gpsVerified')}</Badge> : <Badge tone="red">{t('notVerified')}</Badge>}
      </div>
      <p style={{ margin: 0 }}>{L(r.notes)}</p>
      {r.next && L(r.next) && <p className="small" style={{ margin: 0 }}><span className="muted">{t('nextStep')}:</span> <strong>{L(r.next)}</strong></p>}
      <div className="stack sm">
        <span className="eyebrow">{t('commentsN', { n: r.comments.length })}</span>
        {r.comments.length === 0 && <span className="small muted">{t('noCommentsYet')}</span>}
        {r.comments.map((c) => (
          <div key={c.id} className={`comment ${c.by === 'general' ? 'mine' : ''}`}>
            <span className="who">{L(c.name)} · {t(ROLE_LABEL[c.by] || 'managerLabel')} · {relDay(c.at)}</span>
            <span>{L(c.text)}</span>
          </div>
        ))}
      </div>
      <Field label={t('addYourComment')}>
        <textarea className="textarea" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('gmCommentPh')} />
      </Field>
      <button className="btn" disabled={!text.trim()} onClick={send}><Send size={16} />{t('addComment')}</button>
      <span className="small muted">{r.live ? t('repNotified') : t('gmCommentSampleNote')}</span>
    </div>
  );
}

export default function GeneralReports() {
  const { t, L, fmtDate, addDays, todayIso } = useStore();
  const c = useCompany();
  const label = useScopeLabel();
  const [status, setStatus] = useState('all');
  const [repId, setRepId] = useState('all');
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [openId, setOpenId] = useState(null);
  const unitName = (id) => L(c.all.find((u) => u.id === id)?.name || { en: '', ar: '' });
  const base = c.reports.filter((r) => (repId === 'all' || r.rep === repId)
    && (!from || r.date >= from) && (!to || r.date <= to)
    && (!q || `${r.hospital.en} ${r.hospital.ar} ${r.contact || ''}`.toLowerCase().includes(q.toLowerCase())));
  const list = base.filter((r) => status === 'all' || r.status === status);
  const count = (s) => base.filter((r) => r.status === s).length;
  const open = c.reports.find((r) => r.id === openId);
  const presets = [[7, 'last7Days'], [30, 'last30Days'], [90, 'last90Days']];
  const preset = presets.find(([d]) => from === addDays(todayIso, -d) && !to)?.[0];

  return (
    <Page title={t('navReports')}>
      <ScopePicker />
      <div className="card stack sm">
        <div className="row wrap" style={{ gap: 12, alignItems: 'flex-end' }}>
          <Field label={t('fromDate')}><input type="date" className="input" value={from} max={to || todayIso} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label={t('toDate')}><input type="date" className="input" value={to} min={from || undefined} max={todayIso} onChange={(e) => setTo(e.target.value)} /></Field>
          <div className="chips" role="group" aria-label={t('datePresets')}>
            {presets.map(([d, k]) => <button key={d} className={`chip ${preset === d ? 'on' : ''}`} onClick={() => { setFrom(addDays(todayIso, -d)); setTo(''); }}>{t(k)}</button>)}
            <button className={`chip ${!from && !to ? 'on' : ''}`} onClick={() => { setFrom(''); setTo(''); }}>{t('allDates')}</button>
          </div>
        </div>
      </div>
      <span className="muted">{label}{from || to ? ` · ${from ? fmtDate(from) : '…'} – ${to ? fmtDate(to) : t('today')}` : ''}</span>
      <div className="cols">
        <div className="card">
          <div className="card-head">
            <div className="chips">
              {['all', 'qualified', 'lost', 'awaiting'].map((s) => (
                <button key={s} className={`chip ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>
                  {s === 'all' ? t('all') : t(LABEL[s])} ({s === 'all' ? base.length : count(s)})
                </button>
              ))}
            </div>
            <div className="row wrap">
              <SearchInput value={q} onChange={setQ} placeholder={t('searchHospital')} />
              <select className="select" style={{ width: 200 }} value={repId} onChange={(e) => setRepId(e.target.value)} aria-label={t('salesRep')}>
                <option value="all">{t('allSalesReps')}</option>
                {c.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
              </select>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('hospital')}</th><th>{t('salesRep')}</th><th>{t('nextStep')}</th><th>{t('date')}</th><th>{t('status')}</th></tr></thead>
              <tbody>
                {list.slice(0, 80).map((r) => (
                  <tr key={r.id} className="click" onClick={() => setOpenId(r.id)}>
                    <td>
                      <strong>{L(r.hospital)}</strong>
                      <div className="small muted row" style={{ gap: 8 }}>
                        {r.gps && <span className="row" style={{ gap: 3 }}><MapPinned size={13} />{t('gpsVerified')}</span>}
                        {r.comments.length > 0 && <span className="row" style={{ gap: 3 }}><MessageSquare size={13} />{r.comments.length}</span>}
                      </div>
                      <div className="small muted only-mobile">{c.repName(r.rep)} · {fmtDate(r.date)}</div>
                    </td>
                    <td data-hide-sm>{c.repName(r.rep)}<div className="small muted">{unitName(r.unit)}</div></td>
                    <td data-hide-sm className="small" style={{ whiteSpace: 'normal', maxWidth: 260 }}>{r.next ? L(r.next) : '—'}</td>
                    <td data-hide-sm>{fmtDate(r.date)} · {r.time}</td>
                    <td><Badge tone={TONE[r.status]}>{t(LABEL[r.status])}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {list.length === 0 && <Empty>{t('noResults')}</Empty>}
          {list.length > 80 && <p className="small muted">{t('showingFirstN', { n: 80, total: list.length })}</p>}
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('resultsByUnit')}</h2></div>
          <div className="stack">
            {c.units.map((u) => {
              const rs = base.filter((r) => r.unit === u.id);
              const qn = rs.filter((r) => r.status === 'qualified').length; const ln = rs.filter((r) => r.status === 'lost').length;
              return (
                <div key={u.id} className="stack xs">
                  <div className="row between small"><strong>{L(u.name)}</strong><span className="muted">{L(branchName(u.branch))}</span></div>
                  <div className="split-bar" role="img" aria-label={`${t('qualifiedWord')} ${qn}, ${t('lostWord')} ${ln}`}>
                    <i className="q" style={{ flex: qn || 0.001 }} /><i className="l" style={{ flex: ln || 0.001 }} />
                  </div>
                  <span className="small muted">{t('qualifiedLost', { q: qn, l: ln })} · {t('nReports', { n: rs.length })}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {open && (
        <Modal title={L(open.hospital)} onClose={() => setOpenId(null)}>
          <ReportView r={open} repName={c.repName(open.rep)} unitName={unitName(open.unit)} />
        </Modal>
      )}
    </Page>
  );
}
