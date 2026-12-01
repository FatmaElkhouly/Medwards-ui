import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Avatar, Empty, Field, FilterBar, Modal, Page, ReportStatus, SearchInput } from '../../components/ui.jsx';
import { ReportCard, useReportFilter } from '../rep/Reports.jsx';
import { CommentBox } from '../coord/Reports.jsx';
import { AssignTaskModal } from './shared.jsx';

function EvaluateBox({ report }) {
  const { t, actions, notify } = useStore();
  const set = (s) => { actions.evaluate(report.id, s); notify(s === 'qualified' ? t('toastQualified') : t('toastLost')); };
  return (
    <div className="stack sm" onClick={(e) => e.stopPropagation()}>
      <div className="stack xs"><h3>{t('evaluateVisit')}</h3><span className="small muted">{t('evaluateHint')}</span></div>
      <div className="row">
        <button className={`btn ${report.status === 'qualified' ? '' : 'secondary'}`} style={{ flex: 1, ...(report.status === 'qualified' ? { background: 'var(--green)', color: '#fff' } : {}) }} onClick={() => set('qualified')}><ThumbsUp size={16} />{t('statusQualified')}</button>
        <button className={`btn ${report.status === 'lost' ? '' : 'secondary'}`} style={{ flex: 1, ...(report.status === 'lost' ? { background: 'var(--brand-deep)', color: '#fff' } : {}) }} onClick={() => set('lost')}><ThumbsDown size={16} />{t('statusLost')}</button>
      </div>
    </div>
  );
}

function Detail({ report, onAssign }) {
  return (
    <ReportCard r={report} showRep manager>
      <hr className="divider" />
      <EvaluateBox report={report} />
      <hr className="divider" />
      <CommentBox report={report} by="manager" />
      <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={onAssign}><ClipboardList size={16} />{useStore().t('assignFromReport')}</button>
    </ReportCard>
  );
}

export default function MgrReports() {
  const { t, L, data, hosp, rep, fmtDate, fmtTime, photoOf } = useStore();
  const [params] = useSearchParams();
  const [repId, setRepId] = useState(params.get('r') || 'all');
  const [status, setStatus] = useState(params.get('status') || 'all');
  const base = useMemo(() => data.reports.filter((r) => repId === 'all' || r.rep === repId)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)), [data.reports, repId]);
  const f = useReportFilter(base);
  const list = f.filtered.filter((r) => status === 'all' || r.status === status);
  const n = (s) => f.filtered.filter((r) => s === 'all' || r.status === s).length;
  const [selId, setSelId] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [assign, setAssign] = useState(null);
  const sel = list.find((r) => r.id === selId) || list[0];
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;
  const chips = [['all', 'all'], ['awaiting', 'statusToEvaluate'], ['qualified', 'statusQualified'], ['lost', 'statusLost']];
  const openAssign = (r) => setAssign({ rep: r.rep, hospital: r.hospital });

  return (
    <Page title={t('teamReports')}>
      <FilterBar active={[repId !== 'all', f.q, f.from, f.to].filter(Boolean).length}>
        <Field label={t('search')} className="wide"><SearchInput value={f.q} onChange={f.setQ} placeholder={t('searchHospitalContact')} /></Field>
        <Field label={t('salesRep')}>
          <select className="select" value={repId} onChange={(e) => setRepId(e.target.value)}>
            <option value="all">{t('allSalesReps')}</option>
            {data.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
          </select>
        </Field>
        <Field label={t('from')}><input type="date" className="input" value={f.from} onChange={(e) => f.setFrom(e.target.value)} /></Field>
        <Field label={t('to')}><input type="date" className="input" value={f.to} onChange={(e) => f.setTo(e.target.value)} /></Field>
      </FilterBar>
      <div className="chips">
        {chips.map(([s, k]) => <button key={s} className={`chip ${status === s ? 'on' : ''}`} onClick={() => setStatus(s)}>{t(k)} ({n(s)})</button>)}
      </div>
      <div className="cols side-wide">
        <div className="card flush">
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th style={{ paddingInlineStart: 16 }}>{t('submitted')}</th><th>{t('salesRep')}</th><th>{t('hospital')}</th><th>GPS</th><th>{t('evaluation')}</th></tr></thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id} className={`click ${sel && sel.id === r.id && !isMobile ? 'sel' : ''}`} onClick={() => { setSelId(r.id); if (isMobile) setMobileOpen(true); }}>
                    <td className="num" data-hide-sm style={{ paddingInlineStart: 16 }}>{fmtDate(r.date)} · {fmtTime(r.time)}</td>
                    <td data-hide-sm><div className="row" style={{ gap: 8 }}><Avatar text={L(rep(r.rep).initials)} photo={photoOf(r.rep)} size="sm" />{L(rep(r.rep).name)}</div></td>
                    <td><strong>{L(hosp(r.hospital).name)}</strong><div className="xs muted only-mobile">{L(rep(r.rep).name)} · {fmtDate(r.date)}</div></td>
                    <td data-hide-sm>{r.gps ? <span className="badge green">{t('verified')}</span> : <span className="badge red">{t('notVerified')}</span>}</td>
                    <td><ReportStatus status={r.status} manager /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {list.length === 0 && <div style={{ padding: 16 }}><Empty>{t('noResults')}</Empty></div>}
        </div>
        <div className="hide-mobile" style={{ position: 'sticky', top: 120 }}>
          {sel ? <Detail report={sel} onAssign={() => openAssign(sel)} /> : <Empty>{t('selectReport')}</Empty>}
        </div>
      </div>
      {mobileOpen && sel && <Modal title={t('reportDetails')} onClose={() => setMobileOpen(false)}><Detail report={sel} onAssign={() => { setMobileOpen(false); openAssign(sel); }} /></Modal>}
      {assign && <AssignTaskModal initial={assign} onClose={() => setAssign(null)} />}
    </Page>
  );
}
