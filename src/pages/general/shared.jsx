import { createContext, useContext, useMemo, useState } from 'react';
import { useStore } from '../../store.jsx';
import Shell from '../../components/Shell.jsx';
import { BRANCHES, GM_COMMISSION_RATE, LIVE_UNIT, synthRep } from '../../company.js';

/** Which branch / unit the general manager is looking at. Shared by every page of the portal. */
const ScopeCtx = createContext(null);

export function GeneralLayout() {
  const [scope, setScope] = useState({ branch: 'all', unit: 'all' });
  return <ScopeCtx.Provider value={{ scope, setScope }}><Shell role="general" /></ScopeCtx.Provider>;
}

export function useScope() {
  return useContext(ScopeCtx);
}

/**
 * Company figures for the current scope.
 * The Cardiology Unit uses the live demo data (reports, recorded PO values, tasks);
 * the other units use steady sample figures.
 */
export function useCompany() {
  const { data, L, rep, hosp, repStats, recentPos, todayIso } = useStore();
  const { scope } = useScope();
  const gm = data.gm;

  const all = useMemo(() => {
    const people = (unitId, role) => gm.users.filter((x) => x.unit === unitId && x.role === role);
    return gm.units.map((u) => {
      const live = u.id === LIVE_UNIT;
      const reps = people(u.id, 'rep').map((p) => {
        const isLive = live && data.reps.some((r) => r.id === p.id);
        if (isLive) {
          const s = repStats(p.id);
          return { id: p.id, name: rep(p.id).name, initials: rep(p.id).initials, live: true, stats: s };
        }
        const syn = synthRep(p, u, todayIso);
        return { id: p.id, name: p.name, initials: initialsOf(p.name), live: false, stats: syn.stats, pos: syn.pos, reports: syn.reports };
      });
      let pos = reps.filter((x) => !x.live).flatMap((x) => x.pos);
      let reports = reps.filter((x) => !x.live).flatMap((x) => x.reports);
      if (live) {
        pos = pos.concat(recentPos(null).map((p) => ({
          id: p.id, poNumber: p.poNumber, rep: p.rep, unit: u.id, branch: u.branch, hospital: hosp(p.hospital).name,
          title: p.title, value: p.poValue || 0, awaiting: !p.poValue, date: p.poDate,
        })));
        reports = reports.concat(data.reports.map((x) => ({
          id: x.id, rep: x.rep, unit: u.id, branch: u.branch, hospital: hosp(x.hospital).name, date: x.date, time: x.time,
          status: x.status, gps: x.gps, notes: x.notes, live: true,
        })));
      }
      const sum = (k) => reps.reduce((a, x) => a + (x.stats[k] || 0), 0);
      const sales = pos.reduce((a, p) => a + (p.value || 0), 0);
      const target = sum('monthlyTarget');
      const qualified = sum('qualified');
      const lost = sum('lost');
      return {
        ...u, live,
        manager: people(u.id, 'manager')[0] || null,
        coordinator: people(u.id, 'coordinator')[0] || null,
        reps, pos, reports,
        visitsMonth: sum('visitsMonth'), qualified, lost,
        success: qualified + lost ? Math.round((qualified / (qualified + lost)) * 100) : 0,
        sales, target, achieved: target ? Math.round((sales / target) * 100) : 0,
        weekly: [0, 1, 2, 3].map((i) => reps.reduce((a, x) => a + (x.stats.weekly?.[i] || 0), 0)),
        pending: sum('pending'),
      };
    });
  }, [gm, data.reps, data.reports, data.proposals, data.tasks, data.evalDelta, todayIso]); // eslint-disable-line react-hooks/exhaustive-deps

  const units = all.filter((u) => (scope.branch === 'all' || u.branch === scope.branch) && (scope.unit === 'all' || u.id === scope.unit));
  const total = (k) => units.reduce((a, u) => a + u[k], 0);
  const sales = total('sales');
  const target = total('target');
  const qualified = total('qualified');
  const lost = total('lost');
  const reps = units.flatMap((u) => u.reps.map((r) => ({ ...r, unitId: u.id, unitName: u.name, branch: u.branch })));
  const pos = units.flatMap((u) => u.pos).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const reports = units.flatMap((u) => u.reports).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  const branches = BRANCHES.map((br) => {
    const us = all.filter((u) => u.branch === br.id);
    const s = us.reduce((a, u) => a + u.sales, 0);
    const tg = us.reduce((a, u) => a + u.target, 0);
    return { ...br, units: us, sales: s, target: tg, achieved: tg ? Math.round((s / tg) * 100) : 0, reps: us.reduce((a, u) => a + u.reps.length, 0), visits: us.reduce((a, u) => a + u.visitsMonth, 0) };
  });
  const companySales = all.reduce((a, u) => a + u.sales, 0);
  const repName = (id) => {
    const r = reps.find((x) => x.id === id) || all.flatMap((u) => u.reps).find((x) => x.id === id);
    return r ? L(r.name) : '';
  };

  return {
    all, units, reps, pos, reports, branches, scope, repName,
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
