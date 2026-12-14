import { useStore } from '../../store.jsx';
import { Avatar, Badge, Meter, Page } from '../../components/ui.jsx';
import { branchName } from '../../company.js';
import { ScopePicker, useCompany, useScope, useScopeLabel } from './shared.jsx';

export default function GeneralTeams() {
  const { t, L, fmtMoney, photoOf } = useStore();
  const c = useCompany();
  const { scope, setScope } = useScope();
  const label = useScopeLabel();
  const one = scope.unit !== 'all' ? c.units[0] : null;

  return (
    <Page title={t('teamsPerformance')}>
      <ScopePicker />
      <span className="muted">{label} · {t('last30Days')}</span>

      {!one && (
        <div className="card">
          <div className="card-head"><div className="stack xs"><h2>{t('unitsWord')}</h2><span className="small muted">{t('clickUnitForReps')}</span></div></div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('unit')}</th><th>{t('directManager')}</th><th>{t('coordinatorWord')}</th><th>{t('salesReps')}</th><th>{t('month')}</th><th>{t('successShort')}</th><th>{t('totalSales')}</th><th style={{ width: 150 }}>{t('targetAchieved')}</th></tr></thead>
              <tbody>
                {c.units.map((u) => (
                  <tr key={u.id} className="click" onClick={() => setScope({ branch: u.branch, unit: u.id })}>
                    <td><strong>{L(u.name)}</strong><div className="small muted">{u.code} · {L(branchName(u.branch))}</div></td>
                    <td data-hide-sm>{u.manager ? L(u.manager.name) : <Badge tone="orange">{t('notAssigned')}</Badge>}</td>
                    <td data-hide-sm>{u.coordinator ? L(u.coordinator.name) : <Badge tone="orange">{t('notAssigned')}</Badge>}</td>
                    <td className="num" data-hide-sm>{u.reps.length}</td>
                    <td className="num" data-hide-sm>{u.visitsMonth}</td>
                    <td className="num" data-hide-sm>{u.success}%</td>
                    <td className="num" data-hide-sm>{fmtMoney(u.sales)}</td>
                    <td><div className="row" style={{ gap: 10 }}><strong className="num" style={{ width: 40 }}>{u.achieved}%</strong><div style={{ width: 90 }} className="hide-mobile"><Meter value={u.achieved} tone={u.achieved >= 70 ? 'brand' : ''} sm /></div></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {one && (
        <>
          <div className="card row wrap" style={{ gap: 24 }}>
            <div className="stack xs grow">
              <span className="small muted">{one.code} · {L(branchName(one.branch))}</span>
              <h2>{L(one.name)}</h2>
              <span className="small">{t('directManager')}: <strong>{one.manager ? L(one.manager.name) : t('notAssigned')}</strong> · {t('coordinatorWord')}: <strong>{one.coordinator ? L(one.coordinator.name) : t('notAssigned')}</strong></span>
            </div>
            <div className="stack xs"><span className="small muted">{t('totalSales')}</span><strong className="num" style={{ fontFamily: 'Poppins', fontSize: 22 }}>{fmtMoney(one.sales)}</strong></div>
            <div className="stack xs" style={{ minWidth: 160 }}><span className="small muted">{t('targetAchieved')} · {one.achieved}%</span><Meter value={one.achieved} tone="brand" /></div>
            <button className="btn secondary sm" onClick={() => setScope({ branch: one.branch, unit: 'all' })}>{t('allUnitsInBranch')}</button>
          </div>
          <div className="card">
            <div className="card-head"><h2>{t('salesReps')}</h2></div>
            <div className="table-wrap">
              <table className="table responsive">
                <thead><tr><th>{t('salesRep')}</th><th>{t('thisWeek')}</th><th>{t('month')}</th><th>{t('successShort')}</th><th>{t('purchaseOrders')}</th><th>{t('totalSales')}</th><th style={{ width: 150 }}>{t('targetAchieved')}</th></tr></thead>
                <tbody>
                  {[...one.reps].sort((a, b) => b.stats.target - a.stats.target).map((r) => (
                    <tr key={r.id}>
                      <td><div className="row" style={{ gap: 10 }}><Avatar text={L(r.initials)} photo={r.live ? photoOf(r.id) : null} size="sm" /><strong>{L(r.name)}</strong></div></td>
                      <td className="num" data-hide-sm>{r.stats.visitsWeek}</td>
                      <td className="num" data-hide-sm>{r.stats.visitsMonth}</td>
                      <td className="num" data-hide-sm>{r.stats.success}%</td>
                      <td className="num" data-hide-sm>{r.stats.pos}</td>
                      <td className="num" data-hide-sm>{fmtMoney(r.stats.sales)}</td>
                      <td><div className="row" style={{ gap: 10 }}><strong className="num" style={{ width: 40 }}>{r.stats.target}%</strong><div style={{ width: 90 }} className="hide-mobile"><Meter value={r.stats.target} tone={r.stats.target >= 70 ? 'brand' : ''} sm /></div></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {one.reps.length === 0 && <p className="muted">{t('noRepsInUnit')}</p>}
          </div>
        </>
      )}
    </Page>
  );
}
