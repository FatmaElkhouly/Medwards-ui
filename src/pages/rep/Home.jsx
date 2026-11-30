import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronRight, ChevronLeft, MapPinned, MessageSquare } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { weekStart, dowOf } from '../../data.js';
import { Badge, Kpi, Page } from '../../components/ui.jsx';

export function useTodayPlan() {
  const { data, todayIso } = useStore();
  const ws = weekStart(todayIso);
  const dow = dowOf(todayIso);
  const dayIdx = dow <= 4 ? dow : 0;
  const plan = data.plans.r1?.[ws];
  const visits = (plan?.visits || []).filter((v) => v.day === dayIdx);
  const reportedToday = new Set(data.reports.filter((r) => r.rep === 'r1' && r.date === todayIso).map((r) => r.hospital));
  const next = visits.find((v) => !reportedToday.has(v.hospital));
  return { visits, reportedToday, next, ws };
}

export default function RepHome() {
  const { t, L, lang, data, rep, hosp, repStats, fmtDate, relDay, todayIso, personName } = useStore();
  const nav = useNavigate();
  const me = rep('r1');
  const s = repStats('r1');
  const { visits, reportedToday, next } = useTodayPlan();
  const Chev = lang === 'ar' ? ChevronLeft : ChevronRight;
  const hour = new Date().getHours();
  const greet = hour < 12 ? t('goodMorning') : hour < 17 ? t('goodAfternoon') : t('goodEvening');
  const first = L(me.name).split(' ')[0];
  const tasks = data.tasks.filter((x) => x.rep === 'r1' && !x.done).sort((a, b) => a.due.localeCompare(b.due));
  const lastComment = data.reports.filter((r) => r.rep === 'r1' && r.comments.length)
    .flatMap((r) => r.comments.map((c) => ({ ...c, report: r }))).sort((a, b) => b.at.localeCompare(a.at))[0];
  const nextH = next && hosp(next.hospital);

  return (
    <Page title={t('navHome')}>
      <div className="stack xs">
        <h1 style={{ fontSize: 24 }}>{greet}, {first}</h1>
        <span className="muted">{fmtDate(todayIso, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      </div>

      <div className="cols">
        <div className="stack">
          {nextH ? (
            <div className="hero">
              <div className="row between top">
                <div className="stack xs">
                  <span className="eyebrow" style={{ color: '#b8c3d6' }}>{t('nextVisit')}</span>
                  <h2 style={{ fontSize: 20 }}>{L(nextH.name)}</h2>
                  <span className="muted">{L(next.purpose) || t('purposeMissing')}</span>
                </div>
                {nextH.priority && <Badge>{t('priority')}</Badge>}
              </div>
              <button className="btn lg" onClick={() => nav(`/rep/check-in?h=${nextH.id}`)}><MapPinned size={20} />{t('checkInGps')}</button>
              <span className="small muted">{t('checkInHint')}</span>
            </div>
          ) : (
            <div className="hero">
              <span className="eyebrow" style={{ color: '#b8c3d6' }}>{t('nextVisit')}</span>
              <h2>{visits.length ? t('allVisitsDone') : t('noVisitsToday')}</h2>
              <button className="btn lg" onClick={() => nav('/rep/check-in')}><MapPinned size={20} />{t('checkInGps')}</button>
            </div>
          )}

          <div className="kpis">
            <Kpi label={t('visitsThisWeek')} value={s.visitsWeek} sub={t('ofPlanned', { n: s.plannedWeek })} to="/rep/performance" />
            <Kpi label={t('visitsThisMonth')} value={s.visitsMonth} sub={t('nHospitals', { n: s.hospitals })} to="/rep/performance" />
            <Kpi label={t('targetAchieved')} value={`${s.target}%`} meter={s.target} tone="brand" to="/rep/performance" />
            <Kpi label={t('visitSuccess')} value={`${s.success}%`} meter={s.success} to="/rep/performance" />
          </div>

          <div className="card">
            <div className="card-head">
              <h2>{t('todaysPlan')}</h2>
              <Link to="/rep/plan" className="btn ghost sm"><CalendarDays size={16} />{t('navPlan')}</Link>
            </div>
            {visits.length === 0 ? <p className="muted">{t('noVisitsToday')}</p> : (
              <div className="list">
                {visits.map((v) => {
                  const h = hosp(v.hospital);
                  const done = reportedToday.has(v.hospital);
                  const isNext = next && next.id === v.id;
                  return (
                    <div key={v.id} className="list-row">
                      <span className={`tile-icon ${done ? 'green' : isNext ? '' : 'blue'}`}><MapPinned size={18} /></span>
                      <div className="grow">
                        <div className="strong">{L(h.name)}</div>
                        <div className="small muted">{L(v.purpose) || t('purposeMissing')}</div>
                      </div>
                      {done ? <Badge tone="green">{t('verified')}</Badge> : isNext ? <Badge tone="orange">{t('next')}</Badge> : <Badge>{t('planned')}</Badge>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <div className="card-head">
              <h2>{t('tasksDueSoon')}</h2>
              <Link to="/rep/tasks" className="btn ghost sm">{t('allTasksN', { n: tasks.length })}</Link>
            </div>
            <div className="list">
              {tasks.slice(0, 3).map((x) => (
                <Link key={x.id} to="/rep/tasks" className="list-row">
                  <div className="grow">
                    <div className="strong">{L(x.title)}</div>
                    <div className="small muted">{t('dueOn', { d: relDay(x.due) })} · {t('assignedBy', { name: personName(x.by) })}</div>
                  </div>
                  <Chev size={18} className="muted" />
                </Link>
              ))}
              {tasks.length === 0 && <p className="muted">{t('noPendingTasks')}</p>}
            </div>
          </div>

          {lastComment && (
            <Link to="/rep/reports" className="card stack sm" style={{ display: 'flex' }}>
              <div className="row"><span className="tile-icon blue"><MessageSquare size={18} /></span><h3>{t('newCommentFrom', { name: L(lastComment.name) || personName(lastComment.by) })}</h3></div>
              <p>“{L(lastComment.text)}”</p>
              <span className="small muted">{L(hosp(lastComment.report.hospital).name)} · {relDay(lastComment.at)}</span>
            </Link>
          )}

          <Link to="/rep/commissions" className="card row between" style={{ display: 'flex' }}>
            <div className="stack xs">
              <span className="muted small">{t('myCommission', { y: new Date().getFullYear() })}</span>
              <CommissionTotal />
            </div>
            <Chev size={20} className="muted" />
          </Link>
        </div>
      </div>
    </Page>
  );
}

export function CommissionTotal() {
  const { commissionFor, fmtMoney, COMMISSION_RATE } = useStore();
  const y = new Date().getFullYear();
  const total = commissionFor('r1', y).reduce((s, p) => s + p.poValue * COMMISSION_RATE, 0);
  return <strong style={{ fontFamily: 'Poppins', fontSize: 22 }} className="num">{fmtMoney(total)}</strong>;
}
