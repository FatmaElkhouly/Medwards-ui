import { useState } from 'react';
import { useStore } from '../../store.jsx';
import { Avatar, Bars, Kpi, Meter, Page } from '../../components/ui.jsx';

export function weekLabels(fmtDate, addDays, todayIso, t) {
  return [-21, -14, -7].map((n) => fmtDate(addDays(todayIso, n))).concat(t('thisWeek'));
}

export function SuccessSplit({ q, l }) {
  const { t } = useStore();
  return (
    <div className="stack sm">
      <div className="split"><i style={{ background: 'var(--blue)', width: `${(q / (q + l)) * 100}%` }} /><i style={{ background: 'var(--brand)', flex: 1 }} /></div>
      <div className="legend"><span><i style={{ background: 'var(--blue)' }} />{t('qualifiedN', { n: q })}</span><span><i style={{ background: 'var(--brand)' }} />{t('lostN', { n: l })}</span></div>
    </div>
  );
}

export default function Performance() {
  const { t, L, data, repStats, fmtDate, addDays, todayIso } = useStore();
  const [period, setPeriod] = useState('month');
  const s = repStats('r1');
  const board = data.reps.map((r) => ({ r, s: repStats(r.id) })).sort((a, b) => b.s.target - a.s.target);
  return (
    <Page title={t('myPerformance')} back="/rep/more">
      <div className="segmented" style={{ alignSelf: 'flex-start' }}>
        <button className={period === 'week' ? 'on' : ''} onClick={() => setPeriod('week')}>{t('thisWeek')}</button>
        <button className={period === 'month' ? 'on' : ''} onClick={() => setPeriod('month')}>{t('thisMonth')}</button>
      </div>
      <div className="cols">
        <div className="stack">
          <div className="card stack sm">
            <span className="muted">{t('targetAchieved')} · {fmtDate(todayIso, { month: 'long' })}</span>
            <span style={{ fontFamily: 'Poppins', fontWeight: 700, fontSize: 40 }}>{s.target}%</span>
            <Meter value={s.target} tone="brand" />
            <span className="small muted">{t('nPosClosed', { n: s.pos })} · {t('targetNote')}</span>
          </div>
          <div className="kpis">
            {period === 'week'
              ? <Kpi label={t('visitsThisWeek')} value={s.visitsWeek} sub={t('ofPlanned', { n: s.plannedWeek })} />
              : <Kpi label={t('visitsThisMonth')} value={s.visitsMonth} sub={t('nHospitals', { n: s.hospitals })} />}
            <Kpi label={t('pendingTasks')} value={s.pending} />
            <Kpi label={t('doneTasks')} value={s.done} />
          </div>
          <div className="card">
            <div className="card-head"><h2>{t('visitsPerWeek')}</h2></div>
            <Bars values={s.weekly} labels={weekLabels(fmtDate, addDays, todayIso, t)} nowIndex={3} />
          </div>
        </div>
        <div className="stack">
          <div className="card stack">
            <div className="row between"><h2>{t('visitSuccess')}</h2><strong style={{ fontFamily: 'Poppins', fontSize: 22 }}>{s.success}%</strong></div>
            <SuccessSplit q={s.qualified} l={s.lost} />
            <span className="small muted">{t('evaluatedByManager')}</span>
          </div>
          <div className="card">
            <div className="card-head"><h2>{t('topPerformers')}</h2><span className="small muted">{t('byTarget')}</span></div>
            <div className="list">
              {board.map(({ r, s: rs }, i) => (
                <div key={r.id} className="list-row" style={r.id === 'r1' ? { background: 'var(--brand-soft)', margin: '0 -8px', padding: '12px 8px', borderRadius: 10 } : undefined}>
                  <strong className="num" style={{ width: 18 }}>{i + 1}</strong>
                  <Avatar text={L(r.initials)} size="sm" />
                  <span className="grow strong">{r.id === 'r1' ? t('you') : L(r.name)}</span>
                  <strong className="num">{rs.target}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}
