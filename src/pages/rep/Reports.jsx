import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShieldCheck } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { PURPOSES } from '../../data.js';
import { Badge, Empty, Field, FilterBar, Page, ReportStatus, SearchInput } from '../../components/ui.jsx';

export function ReportCard({ r, showRep, onClick, selected, children, manager }) {
  const { t, L, hosp, rep, relDay, fmtTime, personName } = useStore();
  const h = hosp(r.hospital);
  return (
    <div className={`card stack sm ${onClick ? 'clickable' : ''}`} onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : undefined, borderColor: selected ? 'var(--brand)' : undefined }}>
      <div className="row between top">
        <div className="stack xs grow">
          <strong style={{ fontSize: 15 }}>{L(h.name)}</strong>
          <span className="small muted">{showRep ? `${L(rep(r.rep).name)} · ` : ''}{r.contact} · {r.phone}</span>
        </div>
        <ReportStatus status={r.status} manager={manager} />
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        <Badge tone="blue">{L(PURPOSES[r.purpose])}</Badge>
        {r.gps ? <Badge tone="green" icon={ShieldCheck}>{t('gpsVerified')}{r.meters != null ? ` · ${t('metersShortN', { m: r.meters })}` : ''}</Badge> : <Badge tone="red">{t('notVerified')}</Badge>}
      </div>
      <p>{L(r.notes)}</p>
      {r.next && L(r.next) && <p className="small"><span className="muted">{t('nextStep')}:</span> {L(r.next)}</p>}
      {r.comments.map((c) => (
        <div key={c.id} className={`comment ${c.by === 'coord' ? 'mine' : ''}`}>
          <span className="who">{L(c.name) || personName(c.by)} · {c.by === 'coord' ? t('coordinatorLabel') : c.by === 'general' ? t('generalManager') : t('managerLabel')} · {relDay(c.at)}</span>
          <span>{L(c.text)}</span>
        </div>
      ))}
      <span className="small muted">{t('submittedOn', { d: relDay(r.date), time: fmtTime(r.time) })}{r.comments.length ? ` · ${t('nComments', { n: r.comments.length })}` : ''}</span>
      {children}
    </div>
  );
}

export function useReportFilter(list) {
  const { L, hosp } = useStore();
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return list.filter((r) => {
      if (from && r.date < from) return false;
      if (to && r.date > to) return false;
      if (!s) return true;
      const h = hosp(r.hospital);
      return [L(h.name), h.name.en, r.contact, r.phone.replace(/\s/g, '')].some((x) => x.toLowerCase().includes(s.replace(/\s/g, '') ) || x.toLowerCase().includes(s));
    });
  }, [list, q, from, to, L, hosp]);
  return { q, setQ, from, setFrom, to, setTo, filtered };
}

export default function RepReports() {
  const { t, data } = useStore();
  const mine = data.reports.filter((r) => r.rep === 'r1').sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const f = useReportFilter(mine);
  return (
    <Page title={t('myReports')} actions={<Link to="/rep/check-in" className="btn sm"><Plus size={16} /><span className="hide-mobile">{t('newReport')}</span></Link>}>
      <FilterBar active={[f.q, f.from, f.to].filter(Boolean).length}>
        <Field label={t('search')} className="wide"><SearchInput value={f.q} onChange={f.setQ} placeholder={t('searchReportsPh')} /></Field>
        <Field label={t('from')}><input type="date" className="input" value={f.from} onChange={(e) => f.setFrom(e.target.value)} /></Field>
        <Field label={t('to')}><input type="date" className="input" value={f.to} onChange={(e) => f.setTo(e.target.value)} /></Field>
      </FilterBar>
      <strong>{t('nReports', { n: f.filtered.length })}</strong>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 420px), 1fr))' }}>
        {f.filtered.map((r) => <ReportCard key={r.id} r={r} />)}
      </div>
      {f.filtered.length === 0 && <Empty>{t('noResults')}</Empty>}
    </Page>
  );
}
