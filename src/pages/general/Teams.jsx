import { useState } from 'react';
import { useStore } from '../../store.jsx';
import { Avatar, Badge, Meter, Page } from '../../components/ui.jsx';
import { branchName, yearsFor } from '../../company.js';
import { ScopePicker, useCompany, useScope, useScopeLabel } from './shared.jsx';

export default function GeneralTeams() {
  const { t, L, lang, fmtMoney, photoOf, todayIso } = useStore();
  const c = useCompany();
  const { scope, setScope } = useScope();
  const label = useScopeLabel();
  const [ty, tm] = todayIso.split('-').map(Number);
  const years = yearsFor(todayIso);
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(ty, tm - 1 - i, 15); return { y: d.getFullYear(), m: d.getMonth() + 1 }; });
  const [period, setPeriod] = useState({ kind: 'month', y: ty, m: tm });
  const monthLabel = (y, m) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { month: 'long', year: 'numeric' }).format(new Date(y, m - 1, 15));
  const periodLabel = period.kind === 'month' ? monthLabel(period.y, period.m) : `${period.y}${period.y === ty ? ` · ${t('yearToDate')}` : ''}`;
  const units = c.all.filter(c.inScope).map((u) => c.unitFigures(u, period));
  const one = scope.unit !== 'all' ? units[0] : null;

  return (
    <Page title={t('teamsPerformance')}>
      <ScopePicker />
      <div className="card scope-bar">
        <div className="segmented" role="group" aria-label={t('period')}>
          <button className={period.kind === 'month' ? 'on' : ''} aria-pressed={period.kind === 'month'} onClick={() => setPeriod({ kind: 'month', y: ty, m: tm })}>{t('perMonth')}</button>
          <button className={period.kind === 'year' ? 'on' : ''} aria-pressed={period.kind === 'year'} onClick={() => setPeriod({ kind: 'year', y: ty })}>{t('perYear')}</button>
        </div>
        {period.kind === 'month' ? (
          <select className="select" value={`${period.y}-${period.m}`} onChange={(e) => { const [y, m] = e.target.value.split('-').map(Number); setPeriod({ kind: 'month', y, m }); }} aria-label={t('month')}>
            {months.map(({ y, m }) => <option key={`${y}-${m}`} value={`${y}-${m}`}>{monthLabel(y, m)}</option>)}
          </select>
        ) : (
          <select className="select" value={period.y} onChange={(e) => setPeriod({ kind: 'year', y: Number(e.target.value) })} aria-label={t('year')}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        )}
      </div>
      <span className="muted">{label} · {periodLabel}</span>

      {!one && (
        <div className="card">
          <div className="card-head"><div className="stack xs"><h2>{t('unitsWord')}</h2><span className="small muted">{t('clickUnitForReps')}</span></div></div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('unit')}</th><th>{t('directManager')}</th><th>{t('coordinatorWord')}</th><th>{t('salesReps')}</th><th>{t('visitsWord')}</th><th>{t('successShort')}</th><th>{t('totalSales')}</th><th style={{ width: 150 }}>{t('targetAchieved')}</th></tr></thead>
              <tbody>
                {units.map((u) => (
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
                <thead><tr><th>{t('salesRep')}</th><th>{t('visitsWord')}</th><th>{t('successShort')}</th><th>{t('purchaseOrders')}</th><th>{t('totalSales')}</th><th style={{ width: 150 }}>{t('targetAchieved')}</th></tr></thead>
                <tbody>
                  {[...one.reps].sort((a, b) => b.stats.target - a.stats.target).map((r) => (
                    <tr key={r.id}>
                      <td><div className="row" style={{ gap: 10 }}><Avatar text={L(r.initials)} photo={r.live ? photoOf(r.id) : null} size="sm" /><strong>{L(r.name)}</strong></div></td>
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
