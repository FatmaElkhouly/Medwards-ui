import { Link, useNavigate } from 'react-router-dom';
import { Clock, ImageOff, MapPinOff, MessageSquare, Receipt, Upload } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Avatar, Badge, Bars, Kpi, Meter, Page } from '../../components/ui.jsx';
import { weekLabels } from '../rep/Performance.jsx';

export function useUnitStats() {
  const { data, repStats, todayIso, salesOf, unitTarget } = useStore();
  const rows = data.reps.map((r) => ({ r, s: repStats(r.id) }));
  const sum = (k) => rows.reduce((a, x) => a + x.s[k], 0);
  const q = sum('qualified'); const l = sum('lost');
  const overdue = data.tasks.filter((x) => !x.done && x.due < todayIso).length;
  return {
    rows,
    visitsMonth: sum('visitsMonth'),
    planned: 240,
    qualified: q, lost: l,
    success: Math.round((q / (q + l)) * 100),
    target: Math.round((salesOf(null) / unitTarget) * 100),
    pending: data.tasks.filter((x) => !x.done).length,
    done: data.tasks.filter((x) => x.done).length + 24,
    weekly: [0, 1, 2, 3].map((i) => rows.reduce((a, x) => a + x.s.weekly[i], 0)),
    overdue,
  };
}

export default function Dashboard() {
  const { t, L, data, fmtDate, addDays, todayIso } = useStore();
  const nav = useNavigate();
  const u = useUnitStats();
  const noComment = data.reports.filter((r) => !r.comments.length).length;
  const noPhoto = data.hospitals.filter((h) => !h.photo).length;
  const noGeo = data.hospitals.filter((h) => !h.geo).length;
  const noPoValue = data.proposals.filter((p) => p.status === 'po' && !p.poValue).length;
  const follow = data.proposals.filter((p) => p.status === 'followup').length;
  const attention = [
    { n: noComment, icon: MessageSquare, text: t('attReports', { n: noComment }), sub: t('navReports'), to: '/coordinator/reports?nocomment=1' },
    { n: noPoValue, icon: Receipt, text: t('attPoValues', { n: noPoValue }), sub: t('proposals'), to: '/coordinator/proposals?status=po' },
    { n: noGeo, icon: MapPinOff, text: t('attGeo', { n: noGeo }), sub: t('hospitalsDatabase'), to: '/coordinator/hospitals?nogeo=1' },
    { n: noPhoto, icon: ImageOff, text: t('attPhotos', { n: noPhoto }), sub: t('hospitalsDatabase'), to: '/coordinator/hospitals?nophoto=1' },
    { n: follow, icon: Upload, text: t('attProposals', { n: follow }), sub: t('proposals'), to: '/coordinator/proposals?status=followup' },
    { n: u.overdue, icon: Clock, text: t('attTasks', { n: u.overdue }), sub: t('navTasks'), to: '/coordinator/tasks' },
  ].filter((x) => x.n > 0);
  const recent = data.proposals.filter((p) => p.sent >= addDays(todayIso, -30));
  const pc = (s) => recent.filter((p) => p.status === s).length;

  return (
    <Page title={t('unitOverview')}>
      <div className="kpis">
        <Kpi label={t('visitsThisMonth')} value={u.visitsMonth} sub={t('ofPlanned', { n: u.planned })} />
        <Kpi label={t('visitSuccess')} value={`${u.success}%`} sub={t('qualifiedLost', { q: u.qualified, l: u.lost })} meter={u.success} />
        <Kpi label={t('unitTarget')} value={`${u.target}%`} sub={t('basedOnPo')} meter={u.target} tone="brand" />
        <Kpi label={t('pendingTasks')} value={u.pending} sub={t('nDoneMonth', { n: u.done })} to="/coordinator/tasks" />
      </div>

      <div className="cols">
        <div className="card">
          <div className="card-head"><h2>{t('repsPerformance')}</h2><Link to="/coordinator/reps" className="btn ghost sm">{t('viewAll')}</Link></div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('salesRep')}</th><th>{t('visits')}</th><th>{t('successRate')}</th><th style={{ width: 190 }}>{t('targetAchieved')}</th><th>{t('pendingTasks')}</th></tr></thead>
              <tbody>
                {u.rows.sort((a, b) => b.s.target - a.s.target).map(({ r, s }) => (
                  <tr key={r.id} className="click" onClick={() => nav(`/coordinator/reps?r=${r.id}`)}>
                    <td><div className="row" style={{ gap: 10 }}><Avatar text={L(r.initials)} /><strong>{L(r.name)}</strong></div></td>
                    <td className="num" data-hide-sm>{s.visitsMonth}</td>
                    <td className="num" data-hide-sm>{s.success}%</td>
                    <td><div className="row" style={{ gap: 10 }}><strong className="num" style={{ width: 40 }}>{s.target}%</strong><div style={{ width: 110 }} className="hide-mobile"><Meter value={s.target} tone={s.target >= 70 ? 'brand' : ''} sm /></div></div></td>
                    <td data-hide-sm><Badge tone={s.pending > 2 ? 'orange' : ''}>{s.pending}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('needsAttention')}</h2></div>
          <div className="list">
            {attention.map((a) => (
              <Link key={a.to} to={a.to} className="list-row click">
                <span className="tile-icon"><a.icon size={18} /></span>
                <div className="grow"><div className="strong">{a.text}</div><div className="small muted">{a.sub}</div></div>
              </Link>
            ))}
            {attention.length === 0 && <p className="muted">{t('allClear')}</p>}
          </div>
        </div>
      </div>

      <div className="cols">
        <div className="card">
          <div className="card-head"><h2>{t('unitVisitsPerWeek')}</h2></div>
          <Bars values={u.weekly} labels={weekLabels(fmtDate, addDays, todayIso, t)} nowIndex={3} />
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('proposalsLast30')}</h2><Link to="/coordinator/proposals" className="btn ghost sm">{t('viewAll')}</Link></div>
          <div className="stack">
            {[['followup', 'orange', 'pFollowup'], ['po', 'green', 'pPOReceived'], ['closed', '', 'pClosed']].map(([s, tone, k]) => (
              <div key={s} className="row between"><Badge tone={tone}>{t(k)}</Badge><strong style={{ fontFamily: 'Poppins', fontSize: 22 }}>{pc(s)}</strong></div>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}
