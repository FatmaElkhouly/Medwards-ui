import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../../store.jsx';
import { Avatar, Badge, Bars, Field, Kpi, Page, ReportStatus } from '../../components/ui.jsx';
import { SuccessSplit, weekLabels } from '../rep/Performance.jsx';

export default function RepPerformance() {
  const { t, L, lang, data, rep, repStats, area, hosp, fmtDate, addDays, todayIso } = useStore();
  const [params, setParams] = useSearchParams();
  const id = params.get('r') || 'r1';
  const r = rep(id);
  const s = repStats(id);
  const recent = data.reports.filter((x) => x.rep === id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const visitsBy = (aid) => data.hospitals.filter((h) => h.rep === id && h.area === aid).length;
  const totalH = data.hospitals.filter((h) => h.rep === id).length || 1;

  return (
    <Page title={t('repPerformance')} back="/coordinator">
      <div className="row between wrap">
        <div className="row">
          <Avatar text={L(r.initials)} size="lg" />
          <div className="stack xs"><h2 style={{ fontSize: 20 }}>{L(r.name)}</h2><span className="muted">{t('salesRep')} · {r.areas.map((a) => L(area(a).name)).join(lang === 'ar' ? '، ' : ', ')}</span></div>
        </div>
        <Field label={t('salesRep')} className="">
          <select className="select" style={{ minWidth: 220 }} value={id} onChange={(e) => setParams({ r: e.target.value })}>
            {data.reps.map((x) => <option key={x.id} value={x.id}>{L(x.name)}</option>)}
          </select>
        </Field>
      </div>

      <div className="kpis">
        <Kpi label={t('visitSuccess')} value={`${s.success}%`} sub={t('qualifiedLost', { q: s.qualified, l: s.lost })} meter={s.success} />
        <Kpi label={t('visitsThisWeek')} value={s.visitsWeek} sub={t('ofPlanned', { n: s.plannedWeek })} />
        <Kpi label={t('visitsThisMonth')} value={s.visitsMonth} sub={t('nHospitals', { n: s.hospitals })} />
        <Kpi label={t('targetAchieved')} value={`${s.target}%`} sub={t('nPosClosed', { n: s.pos })} meter={s.target} tone="brand" />
        <Kpi label={t('navTasks')} value={t('nPending', { n: s.pending })} sub={t('nDoneMonth', { n: s.done })} />
      </div>

      <div className="cols">
        <div className="card"><div className="card-head"><h2>{t('visitsPerWeek')}</h2></div><Bars values={s.weekly} labels={weekLabels(fmtDate, addDays, todayIso, t)} nowIndex={3} /></div>
        <div className="card stack"><h2>{t('qualifiedVsLost')}</h2><SuccessSplit q={s.qualified} l={s.lost} /><span className="small muted">{t('evaluatedByManager')}</span></div>
      </div>

      <div className="cols">
        <div className="card">
          <div className="card-head"><h2>{t('recentReports')}</h2><Link to={`/coordinator/reports?r=${id}`} className="btn ghost sm">{t('openReportsHistory')}</Link></div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('date')}</th><th>{t('hospital')}</th><th>{t('evaluation')}</th><th>{t('comments')}</th></tr></thead>
              <tbody>
                {recent.map((x) => (
                  <tr key={x.id}>
                    <td className="num" data-hide-sm>{fmtDate(x.date)}</td>
                    <td><strong>{L(hosp(x.hospital).name)}</strong><div className="xs muted only-mobile">{fmtDate(x.date)}</div></td>
                    <td><ReportStatus status={x.status} /></td>
                    <td className="num" data-hide-sm>{x.comments.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h2>{t('assignedAreas')}</h2><Link to={`/coordinator/territories?r=${id}`} className="btn ghost sm">{t('edit')}</Link></div>
          <div className="list">
            {r.areas.map((a) => (
              <div key={a} className="list-row">
                <div className="grow"><div className="strong">{L(area(a).name)}</div><div className="small muted">{t('nHospitals', { n: visitsBy(a) })}</div></div>
                <Badge tone="blue">{Math.round((visitsBy(a) / totalH) * 100)}%</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}
