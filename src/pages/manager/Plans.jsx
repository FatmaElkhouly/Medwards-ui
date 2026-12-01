import { useState } from 'react';
import { Check, MessageSquareWarning } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { weekStart } from '../../data.js';
import { Avatar, Field, Notice, Page } from '../../components/ui.jsx';
import { PlanStatus, WeekDays } from '../rep/WeeklyPlan.jsx';

export default function MgrPlans() {
  const { t, L, data, fmtDate, addDays, todayIso, actions, notify, photoOf } = useStore();
  const thisWeek = weekStart(todayIso);
  const [which, setWhich] = useState('next');
  const ws = which === 'next' ? addDays(thisWeek, 7) : thisWeek;
  const order = { pending: 0, changes: 1, draft: 2, approved: 3 };
  const reps = [...data.reps].sort((a, b) => (order[data.plans[a.id]?.[ws]?.status] ?? 4) - (order[data.plans[b.id]?.[ws]?.status] ?? 4));
  const [sel, setSel] = useState(reps[0].id);
  const [note, setNote] = useState('');
  const [noteErr, setNoteErr] = useState(false);
  const plan = data.plans[sel]?.[ws];
  const rep = data.reps.find((r) => r.id === sel);
  const visits = plan?.visits || [];
  const hospitals = new Set(visits.map((v) => v.hospital));
  const prio = data.hospitals.filter((h) => h.rep === sel && h.priority);
  const prioCovered = prio.filter((h) => hospitals.has(h.id)).length;
  const missing = visits.filter((v) => !L(v.purpose)).length;

  const approve = () => { actions.planApprove(sel, ws); notify(t('toastPlanApproved', { name: L(rep.name) })); setNote(''); };
  const changes = () => {
    if (!note.trim()) { setNoteErr(true); return; }
    actions.planRequestChanges(sel, ws, note.trim()); notify(t('toastChangesRequested')); setNote(''); setNoteErr(false);
  };

  return (
    <Page title={t('weeklyPlans')}>
      <div className="row between wrap">
        <div className="segmented">
          <button className={which === 'this' ? 'on' : ''} onClick={() => setWhich('this')}>{t('thisWeek')}</button>
          <button className={which === 'next' ? 'on' : ''} onClick={() => setWhich('next')}>{t('nextWeek')}</button>
        </div>
        <strong>{fmtDate(ws)} – {fmtDate(addDays(ws, 4))}</strong>
      </div>
      <div className="cols left">
        <div className="card flush"><div className="list">
          {reps.map((r) => {
            const p = data.plans[r.id]?.[ws];
            return (
              <button key={r.id} className="list-row" onClick={() => { setSel(r.id); setNote(''); setNoteErr(false); }}
                style={{ width: '100%', border: 0, background: sel === r.id ? 'var(--brand-soft)' : 'none', padding: '12px 16px', textAlign: 'start' }}>
                <Avatar text={L(r.initials)} photo={photoOf(r.id)} />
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
                {plan?.status === 'pending' && t('submittedSummary', { d: fmtDate(plan.sentOn), v: visits.length, h: hospitals.size })}
                {plan?.status === 'approved' && t('approvedOn', { d: fmtDate(plan.approvedOn) })}
                {plan?.status === 'draft' && t('draftInProgress')}
                {plan?.status === 'changes' && t('changesSent')}
                {!plan && t('noPlanYet')}
              </span>
            </div>
            <PlanStatus plan={plan} />
          </div>
          {plan && (
            <div className="kpis">
              <div className="kpi"><span className="label">{t('priorityCovered')}</span><span className="value">{prioCovered} / {prio.length}</span></div>
              <div className="kpi"><span className="label">{t('hospitalsInPlan')}</span><span className="value">{hospitals.size}</span></div>
              <div className="kpi"><span className="label">{t('visits')}</span><span className="value">{visits.length}</span></div>
            </div>
          )}
          {plan && (missing ? <Notice tone="orange">{t('nMissingPurpose', { n: missing })}</Notice> : <Notice tone="green" icon={Check}>{t('everyVisitHasPurpose')}</Notice>)}
          {plan?.note && <Notice tone="orange" icon={MessageSquareWarning}><strong>{t('yourNote')}:</strong> {plan.note}</Notice>}
          <WeekDays ws={ws} plan={plan} editable={false} compact />
          {plan?.status === 'pending' && (
            <>
              <Field label={t('noteToRep')} required={false} error={noteErr && t('noteNeeded')}>
                <textarea className={`textarea ${noteErr ? 'invalid' : ''}`} rows={2} value={note} onChange={(e) => { setNote(e.target.value); setNoteErr(false); }} placeholder={t('noteToRepPh')} />
              </Field>
              <div className="row wrap" style={{ justifyContent: 'flex-end' }}>
                <button className="btn secondary" onClick={changes}><MessageSquareWarning size={18} />{t('requestChanges')}</button>
                <button className="btn" onClick={approve}><Check size={18} />{t('approvePlan')}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </Page>
  );
}
