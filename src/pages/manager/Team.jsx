import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ClipboardList, FileText, ShieldCheck } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Avatar, Badge, Bars, Kpi, Page, ReportStatus, SearchInput } from '../../components/ui.jsx';
import { weekLabels } from '../rep/Performance.jsx';
import { DueBadge } from '../rep/Tasks.jsx';
import { AssignTaskModal } from './shared.jsx';

export default function MgrTeam() {
  const { t, L, lang, data, repStats, area, gov, hosp, fmtDate, fmtMoney, addDays, todayIso, photoOf } = useStore();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [assign, setAssign] = useState(false);
  const ranked = data.reps.map((r) => ({ r, s: repStats(r.id) })).sort((a, b) => b.s.target - a.s.target);
  const id = params.get('r') || ranked[0].r.id;
  const sel = ranked.find((x) => x.r.id === id) || ranked[0];
  const { r, s } = sel;
  const rank = ranked.indexOf(sel) + 1;
  const list = ranked.filter(({ r: x }) => !q.trim() || L(x.name).toLowerCase().includes(q.toLowerCase()) || x.name.en.toLowerCase().includes(q.toLowerCase()));
  const nHosp = data.hospitals.filter((h) => h.rep === r.id).length;
  const govs = [...new Set(r.areas.map((a) => area(a).gov))].map((g) => L(gov(g).name)).join(lang === 'ar' ? '، ' : ', ');
  const sep = lang === 'ar' ? '، ' : ', ';
  const tasks = data.tasks.filter((x) => x.rep === r.id && !x.done).sort((a, b) => a.due.localeCompare(b.due));
  const visits = data.reports.filter((x) => x.rep === r.id).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 5);

  return (
    <Page title={t('teamPerformance')}>
      <div className="cols left">
        <div className="card stack sm">
          <h2>{t('salesTeam')}</h2>
          <SearchInput value={q} onChange={setQ} placeholder={t('searchSalesRep')} />
          <div className="list">
            {list.map(({ r: x, s: xs }) => (
              <button key={x.id} className="list-row" onClick={() => setParams({ r: x.id })}
                style={{ width: '100%', border: 0, background: x.id === r.id ? 'var(--brand-soft)' : 'none', borderRadius: 10, padding: '10px 10px', textAlign: 'start' }}>
                <strong className="num" style={{ width: 16 }}>{ranked.findIndex((y) => y.r.id === x.id) + 1}</strong>
                <Avatar text={L(x.initials)} photo={photoOf(x.id)} />
                <div className="grow"><div className="strong">{L(x.name)}</div><div className="small muted">{t('pctTargetVisits', { p: xs.target, v: xs.visitsMonth })}</div></div>
              </button>
            ))}
          </div>
        </div>

        <div className="stack">
          <div className="card row between wrap">
            <div className="row">
              <Avatar text={L(r.initials)} photo={photoOf(r.id)} size="lg" />
              <div className="stack xs">
                <h2 style={{ fontSize: 20 }}>{L(r.name)}</h2>
                <span className="small muted">{t('rankOf', { n: rank, m: ranked.length })} · {govs} · {r.areas.map((a) => L(area(a).name)).join(sep)} · {t('nHospitals', { n: nHosp })}</span>
              </div>
            </div>
            <div className="row wrap">
              <Link to={`/manager/reports?r=${r.id}`} className="btn secondary sm"><FileText size={16} />{t('viewReports')}</Link>
              <button className="btn sm" onClick={() => setAssign(true)}><ClipboardList size={16} />{t('assignTask')}</button>
            </div>
          </div>

          <div className="kpis">
            <Kpi label={t('visitSuccess')} value={`${s.success}%`} sub={t('qualifiedLost', { q: s.qualified, l: s.lost })} meter={s.success} />
            <Kpi label={t('visitsThisWeek')} value={s.visitsWeek} sub={t('ofPlanned', { n: s.plannedWeek })} />
            <Kpi label={t('visitsThisMonth')} value={s.visitsMonth} sub={t('nHospitals', { n: s.hospitals })} />
            <Kpi label={t('targetAchieved')} value={`${s.target}%`} sub={t('salesOfTarget', { a: fmtMoney(s.sales), b: fmtMoney(s.monthlyTarget) })} meter={s.target} tone="brand" />
          </div>

          <div className="cols even">
            <div className="card"><div className="card-head"><h2>{t('visitsPerWeek')}</h2></div><Bars values={s.weekly} labels={weekLabels(fmtDate, addDays, todayIso, t)} nowIndex={3} /></div>
            <div className="card">
              <div className="card-head"><h2>{t('navTasks')}</h2><span className="small muted">{t('nPending', { n: s.pending })} · {t('nDoneMonth', { n: s.done })}</span></div>
              <div className="list">
                {tasks.slice(0, 4).map((x) => (
                  <div key={x.id} className="list-row"><div className="grow"><div className="strong small">{L(x.title)}</div><div className="xs muted">{x.hospital ? L(hosp(x.hospital).name) : ''}</div></div><DueBadge task={x} /></div>
                ))}
                {tasks.length === 0 && <p className="muted small">{t('noPendingTasks')}</p>}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h2>{t('recentVisits')}</h2><Link to={`/manager/reports?r=${r.id}`} className="btn ghost sm">{t('allReports')}</Link></div>
            <div className="table-wrap">
              <table className="table responsive">
                <thead><tr><th>{t('date')}</th><th>{t('hospital')}</th><th>GPS</th><th>{t('evaluation')}</th></tr></thead>
                <tbody>
                  {visits.map((x) => (
                    <tr key={x.id}>
                      <td className="num" data-hide-sm>{fmtDate(x.date)}</td>
                      <td><strong>{L(hosp(x.hospital).name)}</strong><div className="xs muted only-mobile">{fmtDate(x.date)}</div></td>
                      <td data-hide-sm>{x.gps ? <Badge tone="green" icon={ShieldCheck}>{t('verified')}</Badge> : <Badge tone="red">{t('notVerified')}</Badge>}</td>
                      <td><ReportStatus status={x.status} manager /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {assign && <AssignTaskModal initial={{ rep: r.id }} onClose={() => setAssign(false)} />}
    </Page>
  );
}
