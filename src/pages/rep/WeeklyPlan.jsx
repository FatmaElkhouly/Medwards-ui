import { useState } from 'react';
import { Plus, Send, Trash2 } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { weekStart } from '../../data.js';
import { Badge, Field, Modal, Notice, Page } from '../../components/ui.jsx';

export function PlanStatus({ plan }) {
  const { t } = useStore();
  if (!plan) return <Badge tone="red">{t('planNotStarted')}</Badge>;
  if (plan.status === 'approved') return <Badge tone="green">{t('planApproved')}</Badge>;
  if (plan.status === 'pending') return <Badge tone="orange">{t('planPending')}</Badge>;
  if (plan.status === 'changes') return <Badge tone="red">{t('planChanges')}</Badge>;
  return <Badge>{t('planDraft')}</Badge>;
}

export function WeekDays({ ws, plan, editable, onRemove, onPurpose, compact }) {
  const { t, L, hosp, fmtDate, addDays } = useStore();
  const [editing, setEditing] = useState(null);
  const [text, setText] = useState('');
  return (
    <div className={compact ? 'grid' : 'stack'} style={compact ? { gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 } : undefined}>
      {[0, 1, 2, 3, 4].map((d) => {
        const visits = (plan?.visits || []).filter((v) => v.day === d);
        return (
          <div key={d} className="stack sm">
            <strong className="small">{fmtDate(addDays(ws, d), { weekday: 'long', day: 'numeric', month: 'short' })}</strong>
            {visits.length === 0 ? (
              <div className="empty" style={{ padding: 14, textAlign: 'start' }}>{t('noVisitsPlanned')}</div>
            ) : (
              <div className="card flush"><div className="list pad-list">
                {visits.map((v) => (
                  <div key={v.id} className="list-row" style={{ alignItems: 'flex-start' }}>
                    <div className="grow stack xs">
                      <strong>{L(hosp(v.hospital).name)}</strong>
                      {editing === v.id ? (
                        <div className="row">
                          <input className="input" style={{ height: 36 }} autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={t('purposePh')} />
                          <button className="btn sm" disabled={!text.trim()} onClick={() => { onPurpose(v.id, text.trim()); setEditing(null); }}>{t('save')}</button>
                        </div>
                      ) : L(v.purpose) ? (
                        <span className="small muted">{t('purposeLabel')}: {L(v.purpose)}</span>
                      ) : (
                        <span className="small" style={{ color: 'var(--brand-deep)' }}>
                          {t('purposeMissing')}
                          {editable && <button className="btn ghost sm" style={{ height: 24 }} onClick={() => { setEditing(v.id); setText(''); }}>{t('add')}</button>}
                        </span>
                      )}
                    </div>
                    {editable && <button className="icon-btn plain" onClick={() => onRemove(v.id)} aria-label={t('remove')}><Trash2 size={16} /></button>}
                  </div>
                ))}
              </div></div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function WeeklyPlan() {
  const { t, L, data, actions, fmtDate, addDays, todayIso, notify } = useStore();
  const thisWeek = weekStart(todayIso);
  const nextWeek = addDays(thisWeek, 7);
  const [which, setWhich] = useState('next');
  const ws = which === 'next' ? nextWeek : thisWeek;
  const plan = data.plans.r1?.[ws];
  const editable = which === 'next' && plan?.status !== 'approved';
  const missing = (plan?.visits || []).filter((v) => !L(v.purpose)).length;
  const [adding, setAdding] = useState(false);
  const range = `${fmtDate(ws)} – ${fmtDate(addDays(ws, 4))}`;

  return (
    <Page title={t('weeklyPlan')}>
      <div className="row between wrap">
        <div className="segmented">
          <button className={which === 'this' ? 'on' : ''} onClick={() => setWhich('this')}>{t('thisWeek')}</button>
          <button className={which === 'next' ? 'on' : ''} onClick={() => setWhich('next')}>{t('nextWeek')}</button>
        </div>
        <div className="row"><span className="strong">{range}</span><PlanStatus plan={plan} /></div>
      </div>

      {which === 'next' && plan?.note && (
        <Notice tone="orange"><strong>{t('changesFrom', { name: t('managerName') })}:</strong> {plan.note}</Notice>
      )}
      {which === 'next' ? (
        <Notice>{plan?.status === 'pending' ? t('planSentNotice', { name: t('managerName') }) : t('planBuildNotice', { name: t('managerName') })}</Notice>
      ) : (
        <Notice tone="green">{t('planApprovedOn', { d: fmtDate(plan?.approvedOn || thisWeek) })}</Notice>
      )}

      <WeekDays ws={ws} plan={plan} editable={editable}
        onRemove={(id) => actions.planRemove('r1', ws, id)}
        onPurpose={(id, p) => actions.planPurpose('r1', ws, id, p)} />

      {editable && (
        <div className="card row between wrap">
          <div className="stack xs">
            <strong>{t('nVisitsPlanned', { n: plan?.visits.length || 0 })}</strong>
            {missing > 0 && <span className="small" style={{ color: 'var(--brand-deep)' }}>{t('nMissingPurpose', { n: missing })}</span>}
          </div>
          <div className="row wrap">
            <button className="btn secondary" onClick={() => setAdding(true)}><Plus size={18} />{t('addVisit')}</button>
            <button className="btn" disabled={!plan?.visits.length || missing > 0 || plan?.status === 'pending'}
              onClick={() => { actions.planSend('r1', ws); notify(t('toastPlanSent')); }}>
              <Send size={18} />{plan?.status === 'pending' ? t('planPending') : t('sendForApproval')}
            </button>
          </div>
        </div>
      )}
      {adding && <AddVisit ws={ws} onClose={() => setAdding(false)} />}
    </Page>
  );
}

function AddVisit({ ws, onClose }) {
  const { t, L, data, actions, fmtDate, addDays, area, notify } = useStore();
  const mine = data.hospitals.filter((h) => h.rep === 'r1');
  const [day, setDay] = useState(0);
  const [hid, setHid] = useState(mine[0]?.id);
  const [purpose, setPurpose] = useState('');
  return (
    <Modal title={t('addVisit')} onClose={onClose}>
      <Field label={t('day')}>
        <select className="select" value={day} onChange={(e) => setDay(Number(e.target.value))}>
          {[0, 1, 2, 3, 4].map((d) => <option key={d} value={d}>{fmtDate(addDays(ws, d), { weekday: 'long', day: 'numeric', month: 'short' })}</option>)}
        </select>
      </Field>
      <Field label={t('hospital')} hint={t('onlyAssigned')}>
        <select className="select" value={hid} onChange={(e) => setHid(e.target.value)}>
          {mine.map((h) => <option key={h.id} value={h.id}>{L(h.name)} · {L(area(h.area).name)}</option>)}
        </select>
      </Field>
      <Field label={t('purposeLabel')} required>
        <input className="input" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder={t('purposePh')} />
      </Field>
      <button className="btn lg" disabled={!purpose.trim()} onClick={() => { actions.planAdd('r1', ws, { day, hospital: hid, purpose: purpose.trim() }); notify(t('toastVisitAdded')); onClose(); }}>{t('addToPlan')}</button>
    </Modal>
  );
}
