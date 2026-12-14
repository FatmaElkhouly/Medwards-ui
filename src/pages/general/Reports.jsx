import { useState } from 'react';
import { MapPinned } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Badge, Empty, Modal, Page, SearchInput } from '../../components/ui.jsx';
import { branchName } from '../../company.js';
import { ScopePicker, useCompany, useScopeLabel } from './shared.jsx';

const TONE = { qualified: 'green', lost: '', awaiting: 'orange' };
const LABEL = { qualified: 'qualifiedWord', lost: 'lostWord', awaiting: 'awaitingEval' };

export default function GeneralReports() {
  const { t, L, fmtDate } = useStore();
  const c = useCompany();
  const label = useScopeLabel();
  const [status, setStatus] = useState('all');
  const [repId, setRepId] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const unitName = (id) => L(c.all.find((u) => u.id === id)?.name || { en: '', ar: '' });
  const base = c.reports.filter((r) => (repId === 'all' || r.rep === repId) && (!q || `${r.hospital.en} ${r.hospital.ar}`.toLowerCase().includes(q.toLowerCase())));
  const list = base.filter((r) => status === 'all' || r.status === status);
  const count = (s) => base.filter((r) => r.status === s).length;

  return (
    <Page title={t('navReports')}>
      <ScopePicker />
      <span className="muted">{label}</span>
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
              <thead><tr><th>{t('hospital')}</th><th>{t('salesRep')}</th><th>{t('unit')}</th><th>{t('date')}</th><th>{t('status')}</th></tr></thead>
              <tbody>
                {list.slice(0, 60).map((r) => (
                  <tr key={r.id} className="click" onClick={() => setOpen(r)}>
                    <td><strong>{L(r.hospital)}</strong>{r.gps && <div className="small muted row" style={{ gap: 4 }}><MapPinned size={13} />{t('gpsVerified')}</div>}<div className="small muted only-mobile">{c.repName(r.rep)} · {fmtDate(r.date)}</div></td>
                    <td data-hide-sm>{c.repName(r.rep)}</td>
                    <td data-hide-sm>{unitName(r.unit)}</td>
                    <td data-hide-sm>{fmtDate(r.date)} · {r.time}</td>
                    <td><Badge tone={TONE[r.status]}>{t(LABEL[r.status])}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {list.length === 0 && <Empty>{t('noResults')}</Empty>}
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('resultsByUnit')}</h2></div>
          <div className="stack">
            {c.units.map((u) => (
              <div key={u.id} className="stack xs">
                <div className="row between small"><strong>{L(u.name)}</strong><span className="muted">{L(branchName(u.branch))}</span></div>
                <div className="split-bar" role="img" aria-label={`${t('qualifiedWord')} ${u.qualified}, ${t('lostWord')} ${u.lost}`}>
                  <i className="q" style={{ flex: u.qualified }} /><i className="l" style={{ flex: Math.max(u.lost, 0.001) }} />
                </div>
                <span className="small muted">{t('qualifiedLost', { q: u.qualified, l: u.lost })} · {u.success}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {open && (
        <Modal title={L(open.hospital)} onClose={() => setOpen(null)}>
          <div className="stack">
            <div className="row wrap" style={{ gap: 8 }}><Badge tone={TONE[open.status]}>{t(LABEL[open.status])}</Badge>{open.gps && <Badge tone="blue" icon={MapPinned}>{t('gpsVerified')}</Badge>}</div>
            <span className="small muted">{c.repName(open.rep)} · {unitName(open.unit)} · {fmtDate(open.date)} · {open.time}</span>
            <p style={{ margin: 0 }}>{L(open.notes)}</p>
            <span className="small muted">{t('viewOnlyReportNote')}</span>
          </div>
        </Modal>
      )}
    </Page>
  );
}
