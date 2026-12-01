import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck, Clock, FileText, Receipt } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { weekStart } from '../../data.js';
import { Avatar, Badge, Bars, Kpi, Meter, Page } from '../../components/ui.jsx';
import { weekLabels } from '../rep/Performance.jsx';
import { useManagerStats } from './shared.jsx';

export default function MgrDashboard() {
  const { t, L, data, fmtDate, fmtMoney, addDays, todayIso, photoOf } = useStore();
  const nav = useNavigate();
  const u = useManagerStats();
  const next = addDays(weekStart(todayIso), 7);
  const pendingPlans = data.reps.filter((r) => data.plans[r.id]?.[next]?.status === 'pending');
  const overdueReps = [...new Set(data.tasks.filter((x) => !x.done && x.due < todayIso).map((x) => x.rep))].map((id) => L(data.reps.find((r) => r.id === id).name));
  const waiting = [
    { n: u.toEvaluate, icon: FileText, text: t('mgrReportsToEvaluate', { n: u.toEvaluate }), sub: t('markQualifiedLost'), to: '/manager/reports?status=awaiting' },
    { n: pendingPlans.length, icon: CalendarCheck, text: t('mgrPlansToApprove', { n: pendingPlans.length }), sub: `${fmtDate(next)} – ${fmtDate(addDays(next, 4))}`, to: '/manager/plans' },
    { n: u.overdue, icon: Clock, text: t('attTasks', { n: u.overdue }), sub: overdueReps.join(' · '), to: '/manager/tasks?filter=overdue' },
    { n: u.awaitingValue, icon: Receipt, text: t('mgrPosAwaiting', { n: u.awaitingValue }), sub: t('withCoordinator'), to: '/manager/purchase-orders' },
  ].filter((x) => x.n > 0);
  const recent = data.proposals.filter((p) => p.sent >= addDays(todayIso, -30));
  const pc = (s) => recent.filter((p) => p.status === s).length;

  return (
    <Page title={t('unitOverview')}>
      <span className="muted">{t('cardiologyUnit')} · {t('last30Days')}</span>
      <div className="kpis">
        <Kpi label={t('visitsThisMonth')} value={u.visitsMonth} sub={t('ofPlanned', { n: u.planned })} />
        <Kpi label={t('visitSuccess')} value={`${u.success}%`} sub={t('qualifiedLost', { q: u.qualified, l: u.lost })} meter={u.success} />
        <Kpi label={t('unitTarget')} value={`${u.target}%`} sub={t('salesOfTarget', { a: fmtMoney(u.sales), b: fmtMoney(u.unitTarget) })} meter={u.target} tone="brand" to="/manager/purchase-orders" />
        <Kpi label={t('pendingTasks')} value={u.pending} sub={t('nDoneMonth', { n: u.done })} to="/manager/tasks" />
        <Kpi label={t('myCommissionShort')} value={fmtMoney(u.commission)} sub={t('pctOfUnitSales', { r: 1 })} to="/manager/commissions" />
      </div>

      <div className="cols">
        <div className="card">
          <div className="card-head">
            <div className="stack xs"><h2>{t('topReps')}</h2><span className="small muted">{t('rankedByTarget')}</span></div>
            <Link to="/manager/team" className="btn ghost sm">{t('viewTeam')}</Link>
          </div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>#</th><th>{t('salesRep')}</th><th>{t('thisWeek')}</th><th>{t('month')}</th><th>{t('successShort')}</th><th style={{ width: 170 }}>{t('targetAchieved')}</th><th>{t('navTasks')}</th></tr></thead>
              <tbody>
                {u.rows.map(({ r, s }, i) => (
                  <tr key={r.id} className="click" onClick={() => nav(`/manager/team?r=${r.id}`)}>
                    <td data-hide-sm><strong className="num">{i + 1}</strong></td>
                    <td><div className="row" style={{ gap: 10 }}><Avatar text={L(r.initials)} photo={photoOf(r.id)} /><strong>{L(r.name)}</strong></div></td>
                    <td className="num" data-hide-sm>{s.visitsWeek}</td>
                    <td className="num" data-hide-sm>{s.visitsMonth}</td>
                    <td className="num" data-hide-sm>{s.success}%</td>
                    <td><div className="row" style={{ gap: 10 }}><strong className="num" style={{ width: 40 }}>{s.target}%</strong><div style={{ width: 100 }} className="hide-mobile"><Meter value={s.target} tone={s.target >= 70 ? 'brand' : ''} sm /></div></div></td>
                    <td data-hide-sm><Badge tone={s.pending > 2 ? 'orange' : ''}>{s.pending}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('waitingForYou')}</h2></div>
          <div className="list">
            {waiting.map((a) => (
              <Link key={a.to} to={a.to} className="list-row click">
                <span className="tile-icon"><a.icon size={18} /></span>
                <div className="grow"><div className="strong">{a.text}</div><div className="small muted">{a.sub}</div></div>
              </Link>
            ))}
            {waiting.length === 0 && <p className="muted">{t('allClear')}</p>}
          </div>
        </div>
      </div>

      <div className="cols">
        <div className="card">
          <div className="card-head"><h2>{t('unitVisitsPerWeek')}</h2></div>
          <Bars values={u.weekly} labels={weekLabels(fmtDate, addDays, todayIso, t)} nowIndex={3} />
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('proposalsLast30')}</h2><Link to="/manager/proposals" className="btn ghost sm">{t('viewAll')}</Link></div>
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
