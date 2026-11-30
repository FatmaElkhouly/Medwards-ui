import { useState } from 'react';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { weekStart } from '../../data.js';
import { Avatar, Page } from '../../components/ui.jsx';
import { PlanStatus, WeekDays } from '../rep/WeeklyPlan.jsx';

export default function Plans() {
  const { t, L, lang, data, fmtDate, addDays, todayIso } = useStore();
  const thisWeek = weekStart(todayIso);
  const [ws, setWs] = useState(addDays(thisWeek, 7));
  const [sel, setSel] = useState('r1');
  const Prev = lang === 'ar' ? ChevronRight : ChevronLeft;
  const Next = lang === 'ar' ? ChevronLeft : ChevronRight;
  const plan = data.plans[sel]?.[ws];
  const rep = data.reps.find((r) => r.id === sel);
  const canPrev = ws > thisWeek;
  const canNext = ws < addDays(thisWeek, 7);

  return (
    <Page title={t('weeklyPlans')}>
      <div className="row between wrap">
        <div className="row card tight" style={{ padding: '4px 6px', gap: 6 }}>
          <button className="icon-btn plain" disabled={!canPrev} onClick={() => setWs(addDays(ws, -7))} aria-label={t('previousWeek')}><Prev size={18} /></button>
          <strong className="small">{fmtDate(ws)} – {fmtDate(addDays(ws, 4))}</strong>
          <button className="icon-btn plain" disabled={!canNext} onClick={() => setWs(addDays(ws, 7))} aria-label={t('nextWeek')}><Next size={18} /></button>
        </div>
        <span className="row small muted" style={{ gap: 6 }}><Info size={16} />{t('plansApprovedByManager')}</span>
      </div>
      <div className="cols left">
        <div className="card flush"><div className="list">
          {data.reps.map((r) => {
            const p = data.plans[r.id]?.[ws];
            return (
              <button key={r.id} className="list-row" onClick={() => setSel(r.id)}
                style={{ width: '100%', border: 0, background: sel === r.id ? 'var(--brand-soft)' : 'none', padding: '12px 16px', textAlign: 'start' }}>
                <Avatar text={L(r.initials)} />
                <div className="grow"><div className="strong">{L(r.name)}</div><div className="small muted">{p ? t('nVisitsPlanned', { n: p.visits.length }) : t('noPlanYet')}</div></div>
                <PlanStatus plan={p} />
              </button>
            );
          })}
        </div></div>
        <div className="card stack">
          <div className="row between wrap">
            <div className="stack xs">
              <h2>{L(rep.name)}</h2>
              <span className="small muted">
                {plan?.status === 'pending' && t('sentForApprovalOn', { d: fmtDate(plan.sentOn) })}
                {plan?.status === 'approved' && t('approvedOn', { d: fmtDate(plan.approvedOn) })}
                {plan?.status === 'draft' && t('draftInProgress')}
                {!plan && t('noPlanYet')}
              </span>
            </div>
            <PlanStatus plan={plan} />
          </div>
          <WeekDays ws={ws} plan={plan} editable={false} compact />
        </div>
      </div>
    </Page>
  );
}
