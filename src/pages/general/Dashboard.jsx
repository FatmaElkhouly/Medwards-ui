import { Link } from 'react-router-dom';
import { useStore } from '../../store.jsx';
import { Avatar, Badge, Bars, Kpi, Meter, Page } from '../../components/ui.jsx';
import { weekLabels } from '../rep/Performance.jsx';
import { branchName } from '../../company.js';
import { ScopePicker, useCompany, useScope, useScopeLabel } from './shared.jsx';

export default function GeneralDashboard() {
  const { t, L, fmtMoney, fmtDate, addDays, todayIso, photoOf } = useStore();
  const c = useCompany();
  const { scope, setScope } = useScope();
  const label = useScopeLabel();
  const topReps = [...c.reps].sort((a, b) => b.stats.target - a.stats.target).slice(0, 6);
  const maxSales = Math.max(1, ...c.units.map((u) => u.sales));

  return (
    <Page title={t('companyDashboard')}>
      <ScopePicker />
      <span className="muted">{label} · {t('last30Days')}</span>
      <div className="kpis">
        <Kpi label={t('companySales')} value={fmtMoney(c.sales)} sub={t('salesOfTarget', { a: fmtMoney(c.sales), b: fmtMoney(c.target) })} meter={c.achieved} tone="brand" to="/general/purchase-orders" />
        <Kpi label={t('targetAchieved')} value={`${c.achieved}%`} sub={t('nUnitsNReps', { u: c.units.length, r: c.reps.length })} meter={c.achieved} />
        <Kpi label={t('visitsThisMonth')} value={c.visitsMonth} sub={t('qualifiedLost', { q: c.qualified, l: c.lost })} to="/general/reports" />
        <Kpi label={t('visitSuccess')} value={`${c.success}%`} meter={c.success} sub={t('verifiedByGps')} />
        <Kpi label={t('purchaseOrders')} value={c.poCount} sub={c.awaiting ? t('nAwaitingValue', { n: c.awaiting }) : t('allValuesRecorded')} to="/general/purchase-orders" />
      </div>

      {scope.branch === 'all' && scope.unit === 'all' && (
        <div className="branch-grid">
          {c.branches.map((br) => (
            <button key={br.id} className="card branch-card click" onClick={() => setScope({ branch: br.id, unit: 'all' })}>
              <div className="row between"><h2>{L(br.name)}</h2><Badge tone={br.achieved >= 70 ? 'green' : 'orange'}>{br.achieved}%</Badge></div>
              <span className="small muted">{t('nUnitsNReps', { u: br.units.length, r: br.reps })}</span>
              <strong className="num" style={{ fontFamily: 'Poppins', fontSize: 20 }}>{fmtMoney(br.sales)}</strong>
              <Meter value={br.achieved} tone={br.achieved >= 70 ? 'brand' : ''} sm />
              <span className="small muted">{t('ofTargetX', { x: fmtMoney(br.target) })} · {t('nVisits', { n: br.visits })}</span>
            </button>
          ))}
        </div>
      )}

      <div className="cols">
        <div className="card">
          <div className="card-head">
            <div className="stack xs"><h2>{t('salesByUnit')}</h2><span className="small muted">{t('clickUnitToFocus')}</span></div>
            <Link to="/general/teams" className="btn ghost sm">{t('viewTeams')}</Link>
          </div>
          <div className="stack">
            {[...c.units].sort((a, b) => b.sales - a.sales).map((u) => (
              <button key={u.id} className="unit-bar click" onClick={() => setScope({ branch: u.branch, unit: u.id })}>
                <div className="row between small">
                  <span><strong>{L(u.name)}</strong> <span className="muted">· {L(branchName(u.branch))}</span></span>
                  <span className="num"><strong>{fmtMoney(u.sales)}</strong> <span className="muted">· {u.achieved}%</span></span>
                </div>
                <div className="unit-bar-track"><i style={{ width: `${Math.round((u.sales / maxSales) * 100)}%` }} /></div>
              </button>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('visitsPerWeek')}</h2></div>
          <Bars values={c.weekly} labels={weekLabels(fmtDate, addDays, todayIso, t)} nowIndex={3} />
        </div>
      </div>

      <div className="cols">
        <div className="card">
          <div className="card-head"><div className="stack xs"><h2>{t('topReps')}</h2><span className="small muted">{t('rankedByTarget')}</span></div></div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('salesRep')}</th><th>{t('unit')}</th><th>{t('month')}</th><th>{t('totalSales')}</th><th style={{ width: 150 }}>{t('targetAchieved')}</th></tr></thead>
              <tbody>
                {topReps.map((r) => (
                  <tr key={r.id}>
                    <td><div className="row" style={{ gap: 10 }}><Avatar text={L(r.initials)} photo={r.live ? photoOf(r.id) : null} size="sm" /><strong>{L(r.name)}</strong></div><div className="small muted only-mobile">{L(r.unitName)}</div></td>
                    <td data-hide-sm>{L(r.unitName)}</td>
                    <td className="num" data-hide-sm>{r.stats.visitsMonth}</td>
                    <td className="num" data-hide-sm>{fmtMoney(r.stats.sales)}</td>
                    <td><div className="row" style={{ gap: 10 }}><strong className="num" style={{ width: 40 }}>{r.stats.target}%</strong><div style={{ width: 90 }} className="hide-mobile"><Meter value={r.stats.target} tone={r.stats.target >= 70 ? 'brand' : ''} sm /></div></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('latestPos')}</h2><Link to="/general/purchase-orders" className="btn ghost sm">{t('viewAll')}</Link></div>
          <div className="list">
            {c.pos.slice(0, 6).map((p) => (
              <div key={p.id} className="list-row">
                <div className="grow">
                  <div className="strong">{L(p.hospital)}</div>
                  <div className="small muted">{c.repName(p.rep)} · {fmtDate(p.date)}</div>
                </div>
                {p.awaiting ? <Badge tone="orange">{t('awaitingValue')}</Badge> : <strong className="num">{fmtMoney(p.value)}</strong>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}
