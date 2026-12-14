import { createContext, useContext, useMemo, useState } from 'react';
import { useStore } from '../../store.jsx';
import Shell from '../../components/Shell.jsx';
import { BRANCHES, GM_COMMISSION_RATE, LIVE_UNIT, synthMonth, synthRep, ymKey } from '../../company.js';

/** Which branch / unit the general manager is looking at. Shared by every page of the portal. */
const ScopeCtx = createContext(null);

export function GeneralLayout() {
  const [scope, setScope] = useState({ branch: 'all', unit: 'all' });
  return <ScopeCtx.Provider value={{ scope, setScope }}><Shell role="general" /></ScopeCtx.Provider>;
}

export function useScope() {
  return useContext(ScopeCtx);
}

/** A period to look at: one month ({ kind: 'month', y, m }) or one year ({ kind: 'year', y }). */
export function periodMonths(period, todayIso) {
  const [ty, tm] = todayIso.split('-').map(Number);
  if (period.kind === 'month') return [[period.y, period.m]];
  const last = period.y === ty ? tm : 12;
  return Array.from({ length: last }, (_, i) => [period.y, i + 1]);
}
const inPeriod = (date, period) => (period.kind === 'year' ? date.startsWith(`${period.y}-`) : date.startsWith(ymKey(period.y, period.m)));

/**
 * Company figures for the current scope.
 * The Cardiology Unit uses the live demo data (reports, recorded PO values, tasks, this month's visits);
 * everything else, and earlier months, use steady sample figures.
 */
export function useCompany() {
  const { data, L, rep, hosp, repStats, todayIso, since30 } = useStore();
  const { scope } = useScope();
  const gm = data.gm;
  const [ty, tm] = todayIso.split('-').map(Number);

  const all = useMemo(() => {
    const people = (unitId, role) => gm.users.filter((x) => x.unit === unitId && x.role === role);
    const liveComments = data.gmComments || {};
    return gm.units.map((u) => {
      const live = u.id === LIVE_UNIT;
      const manager = people(u.id, 'manager')[0] || null;
      const coordinator = people(u.id, 'coordinator')[0] || null;
      const reps = people(u.id, 'rep').map((p) => {
        const isLive = live && data.reps.some((r) => r.id === p.id);
        const syn = synthRep(p, u, todayIso, { posBefore: isLive ? since30 : null, managerName: manager?.name, coordName: coordinator?.name });
        const base = { id: p.id, unitId: u.id, unitName: u.name, branch: u.branch, live: isLive, monthlyTarget: syn.monthlyTarget };
        if (isLive) {
          const s = repStats(p.id);
          const livePos = data.proposals.filter((x) => x.rep === p.id && x.status === 'po' && x.poDate).map((x) => ({
            id: x.id, poNumber: x.poNumber, rep: x.rep, unit: u.id, branch: u.branch, hospital: hosp(x.hospital).name,
            title: x.title, value: x.poValue || 0, awaiting: !x.poValue, date: x.poDate, file: x.poFile, live: true,
          }));
          const reports = data.reports.filter((x) => x.rep === p.id).map((x) => ({
            ...x, unit: u.id, branch: u.branch, hospital: hosp(x.hospital).name, hospitalId: x.hospital, live: true,
          }));
          return {
            ...base, name: rep(p.id).name, initials: rep(p.id).initials, monthlyTarget: s.monthlyTarget,
            pos: [...livePos, ...syn.pos], reports,
            month: (y, m) => (y === ty && m === tm ? { visits: s.visitsMonth, qualified: s.qualified, lost: s.lost } : synthMonth(u.id, p.id, y, m)),
            weekly: s.weekly, pending: s.pending, visitsWeek: s.visitsWeek,
          };
        }
        const reports = syn.reports.map((x) => ({ ...x, comments: [...x.comments, ...(liveComments[x.id] || [])] }));
        return {
          ...base, name: p.name, initials: initialsOf(p.name), pos: syn.pos, reports,
          month: (y, m) => synthMonth(u.id, p.id, y, m), weekly: syn.weekly, pending: syn.pending, visitsWeek: syn.weekly[3],
        };
      });
      return { ...u, live, manager, coordinator, reps };
    });
  }, [gm, data.reps, data.reports, data.proposals, data.tasks, data.evalDelta, data.gmComments, todayIso]); // eslint-disable-line react-hooks/exhaustive-deps

  /** One rep's figures for a period (default: this month / last 30 days of POs). */
  const repFigures = (r, period) => {
    const months = period ? periodMonths(period, todayIso) : [[ty, tm]];
    const v = months.reduce((a, [y, m]) => { const x = r.month(y, m); return { visits: a.visits + x.visits, qualified: a.qualified + x.qualified, lost: a.lost + x.lost }; }, { visits: 0, qualified: 0, lost: 0 });
    const pos = r.pos.filter((p) => (period ? inPeriod(p.date, period) : p.date >= since30));
    const sales = pos.reduce((a, p) => a + (p.value || 0), 0);
    const target = r.monthlyTarget * months.length;
    return {
      visitsMonth: v.visits, visitsWeek: r.visitsWeek, qualified: v.qualified, lost: v.lost,
      success: v.visits ? Math.round((v.qualified / (v.qualified + v.lost)) * 100) : 0,
      sales, monthlyTarget: target, target: target ? Math.round((sales / target) * 100) : 0,
      pos: pos.filter((p) => !p.awaiting).length, posList: pos, pending: r.pending, weekly: r.weekly,
    };
  };
  const unitFigures = (u, period) => {
    const reps = u.reps.map((r) => ({ ...r, stats: repFigures(r, period) }));
    const sum = (k) => reps.reduce((a, x) => a + x.stats[k], 0);
    const sales = sum('sales'); const target = sum('monthlyTarget'); const qualified = sum('qualified'); const lost = sum('lost');
    return {
      ...u, reps, sales, target, achieved: target ? Math.round((sales / target) * 100) : 0,
      visitsMonth: sum('visitsMonth'), qualified, lost, success: qualified + lost ? Math.round((qualified / (qualified + lost)) * 100) : 0,
      pos: reps.flatMap((x) => x.stats.posList), reports: u.reps.flatMap((x) => x.reports),
      weekly: [0, 1, 2, 3].map((i) => reps.reduce((a, x) => a + (x.weekly?.[i] || 0), 0)),
      pending: sum('pending'),
    };
  };

  const inScope = (u) => (scope.branch === 'all' || u.branch === scope.branch) && (scope.unit === 'all' || u.id === scope.unit);
  const units = all.filter(inScope).map((u) => unitFigures(u));
  const total = (k) => units.reduce((a, u) => a + u[k], 0);
  const sales = total('sales'); const target = total('target'); const qualified = total('qualified'); const lost = total('lost');
  const reps = units.flatMap((u) => u.reps);
  const pos = units.flatMap((u) => u.pos).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const reports = units.flatMap((u) => u.reports).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  const branchFigures = (period) => BRANCHES.map((br) => {
    const us = all.filter((u) => u.branch === br.id).map((u) => unitFigures(u, period));
    const s = us.reduce((a, u) => a + u.sales, 0);
    const tg = us.reduce((a, u) => a + u.target, 0);
    return { ...br, units: us, sales: s, target: tg, achieved: tg ? Math.round((s / tg) * 100) : 0, reps: us.reduce((a, u) => a + u.reps.length, 0), visits: us.reduce((a, u) => a + u.visitsMonth, 0), posCount: us.reduce((a, u) => a + u.pos.filter((p) => !p.awaiting).length, 0) };
  });
  const branches = branchFigures();
  const companySales = branches.reduce((a, br) => a + br.sales, 0);
  const everyRep = all.flatMap((u) => u.reps);
  const repName = (id) => { const r = everyRep.find((x) => x.id === id); return r ? L(r.name) : ''; };

  return {
    all, units, reps, pos, reports, branches, scope, repName, repFigures, unitFigures, branchFigures, inScope,
    allPos: all.filter(inScope).flatMap((u) => u.reps.flatMap((r) => r.pos)).sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    sales, target, achieved: target ? Math.round((sales / target) * 100) : 0,
    visitsMonth: total('visitsMonth'), qualified, lost,
    success: qualified + lost ? Math.round((qualified / (qualified + lost)) * 100) : 0,
    weekly: [0, 1, 2, 3].map((i) => units.reduce((a, u) => a + u.weekly[i], 0)),
    poCount: pos.filter((p) => !p.awaiting).length,
    awaiting: pos.filter((p) => p.awaiting).length,
    companySales,
    commission: companySales * GM_COMMISSION_RATE,
  };
}

function initialsOf(name) {
  const f = (s) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('');
  return { en: f(name.en).toUpperCase(), ar: f(name.ar) };
}

/** Branch and unit pickers, shown at the top of every page. */
export function ScopePicker() {
  const { t, L, data } = useStore();
  const { scope, setScope } = useScope();
  const units = data.gm.units.filter((u) => scope.branch === 'all' || u.branch === scope.branch);
  return (
    <div className="card scope-bar">
      <div className="chips" role="group" aria-label={t('branch')}>
        {[{ id: 'all', name: null }, ...BRANCHES].map((br) => (
          <button key={br.id} className={`chip ${scope.branch === br.id ? 'on' : ''}`} aria-pressed={scope.branch === br.id}
            onClick={() => setScope({ branch: br.id, unit: 'all' })}>
            {br.name ? L(br.name) : t('allBranches')}
          </button>
        ))}
      </div>
      <select className="select" value={scope.unit} onChange={(e) => setScope({ ...scope, unit: e.target.value })} aria-label={t('unit')}>
        <option value="all">{scope.branch === 'all' ? t('allUnits') : t('allUnitsInBranch')}</option>
        {units.map((u) => <option key={u.id} value={u.id}>{L(u.name)}</option>)}
      </select>
    </div>
  );
}

/** A one-line description of the current scope, e.g. "Cairo · all units". */
export function useScopeLabel() {
  const { t, L, data } = useStore();
  const { scope } = useScope();
  if (scope.unit !== 'all') return L(data.gm.units.find((u) => u.id === scope.unit)?.name || { en: '', ar: '' });
  if (scope.branch !== 'all') return `${L(BRANCHES.find((x) => x.id === scope.branch).name)} · ${t('allUnits')}`;
  return t('wholeCompany');
}
