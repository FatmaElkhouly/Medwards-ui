import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { governorates, areas } from '../../data.js';
import { Badge, Empty, Field, FilterBar, Modal, Page, ReportStatus, SearchInput } from '../../components/ui.jsx';
import { ReportCard, useReportFilter } from '../rep/Reports.jsx';

export function CommentBox({ report, by = 'coord' }) {
  const { t, L, rep, actions, notify } = useStore();
  const [text, setText] = useState('');
  useEffect(() => setText(''), [report.id]);
  return (
    <div className="stack sm" onClick={(e) => e.stopPropagation()}>
      <Field label={t('addYourComment')}>
        <textarea className="textarea" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('commentPh', { name: L(rep(report.rep).name).split(' ')[0] })} />
      </Field>
      <button className="btn" disabled={!text.trim()} onClick={() => { actions.addComment(report.id, text.trim(), by); setText(''); notify(t('toastComment')); }}><Send size={16} />{t('addComment')}</button>
      <span className="small muted">{t('repNotified')}</span>
    </div>
  );
}

export default function CoordReports() {
  const { t, L, data, hosp, area, fmtDate } = useStore();
  const [params] = useSearchParams();
  const [repId, setRepId] = useState(params.get('r') || 'all');
  const [gov, setGov] = useState('all');
  const [ar, setAr] = useState('all');
  const [noComment, setNoComment] = useState(params.get('nocomment') === '1');
  const all = useMemo(() => data.reports
    .filter((r) => (repId === 'all' || r.rep === repId))
    .filter((r) => { const a = area(hosp(r.hospital).area); return (gov === 'all' || a.gov === gov) && (ar === 'all' || a.id === ar); })
    .filter((r) => !noComment || !r.comments.length)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)), [data.reports, repId, gov, ar, noComment, area, hosp]);
  const f = useReportFilter(all);
  const [selId, setSelId] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const sel = f.filtered.find((r) => r.id === selId) || f.filtered[0];
  const without = data.reports.filter((r) => !r.comments.length).length;
  const areaOpts = areas.filter((a) => gov === 'all' || a.gov === gov);
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches;

  return (
    <Page title={t('reportsHistory')}>
      <FilterBar active={[repId !== 'all', gov !== 'all', ar !== 'all', f.q, f.from, f.to].filter(Boolean).length}>
        <Field label={t('salesRep')}>
          <select className="select" value={repId} onChange={(e) => setRepId(e.target.value)}>
            <option value="all">{t('allSalesReps')}</option>
            {data.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
          </select>
        </Field>
        <Field label={t('governorate')}>
          <select className="select" value={gov} onChange={(e) => { setGov(e.target.value); setAr('all'); }}>
            <option value="all">{t('allGovernorates')}</option>
            {governorates.map((g) => <option key={g.id} value={g.id}>{L(g.name)}</option>)}
          </select>
        </Field>
        <Field label={t('area')}>
          <select className="select" value={ar} onChange={(e) => setAr(e.target.value)}>
            <option value="all">{t('allAreas')}</option>
            {areaOpts.map((a) => <option key={a.id} value={a.id}>{L(a.name)}</option>)}
          </select>
        </Field>
        <Field label={t('search')} className="wide"><SearchInput value={f.q} onChange={f.setQ} placeholder={t('searchReportsPh')} /></Field>
        <Field label={t('from')}><input type="date" className="input" value={f.from} onChange={(e) => f.setFrom(e.target.value)} /></Field>
        <Field label={t('to')}><input type="date" className="input" value={f.to} onChange={(e) => f.setTo(e.target.value)} /></Field>
      </FilterBar>

      <div className="row between wrap">
        <strong>{t('nReports', { n: f.filtered.length })}</strong>
        <button className={`chip ${noComment ? 'on' : ''}`} onClick={() => setNoComment(!noComment)}>{t('withoutComment')} ({without})</button>
      </div>

      <div className="cols side-wide">
        <div className="card flush">
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th style={{ paddingInlineStart: 16 }}>{t('date')}</th><th>{t('salesRep')}</th><th>{t('hospital')}</th><th>{t('evaluation')}</th><th>{t('comments')}</th></tr></thead>
              <tbody>
                {f.filtered.map((r) => (
                  <tr key={r.id} className={`click ${sel && sel.id === r.id && !isMobile ? 'sel' : ''}`} onClick={() => { setSelId(r.id); if (isMobile) setMobileOpen(true); }}>
                    <td className="num" data-hide-sm style={{ paddingInlineStart: 16 }}>{fmtDate(r.date)}</td>
                    <td data-hide-sm>{L(data.reps.find((x) => x.id === r.rep).name)}</td>
                    <td><strong>{L(hosp(r.hospital).name)}</strong><div className="xs muted only-mobile">{L(data.reps.find((x) => x.id === r.rep).name)}</div></td>
                    <td><ReportStatus status={r.status} /></td>
                    <td className="num" data-hide-sm>{r.comments.length || <Badge tone="orange">0</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {f.filtered.length === 0 && <div style={{ padding: 16 }}><Empty>{t('noResults')}</Empty></div>}
        </div>
        <div className="hide-mobile" style={{ position: 'sticky', top: 120 }}>
          {sel ? <ReportCard r={sel} showRep><hr className="divider" /><CommentBox report={sel} /></ReportCard> : <Empty>{t('selectReport')}</Empty>}
        </div>
      </div>
      {mobileOpen && sel && (
        <Modal title={t('reportDetails')} onClose={() => setMobileOpen(false)}>
          <ReportCard r={sel} showRep><hr className="divider" /><CommentBox report={sel} /></ReportCard>
        </Modal>
      )}
    </Page>
  );
}

