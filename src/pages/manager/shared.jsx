import { FileText } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Badge, Modal } from '../../components/ui.jsx';
import { AddTaskForm } from '../coord/Tasks.jsx';

/** Unit-level figures for the manager: live from reports, tasks and recorded purchase orders. */
export function useManagerStats() {
  const { data, repStats, salesOf, unitTarget, recentPos, todayIso, COMMISSION_RATE } = useStore();
  const rows = data.reps.map((r) => ({ r, s: repStats(r.id) })).sort((a, b) => b.s.target - a.s.target);
  const sum = (k) => rows.reduce((a, x) => a + x.s[k], 0);
  const sales = salesOf(null);
  return {
    rows,
    visitsMonth: sum('visitsMonth'),
    planned: 240,
    qualified: sum('qualified'),
    lost: sum('lost'),
    success: Math.round((sum('qualified') / (sum('qualified') + sum('lost'))) * 100),
    sales,
    unitTarget,
    target: Math.round((sales / unitTarget) * 100),
    pending: data.tasks.filter((x) => !x.done).length,
    overdue: data.tasks.filter((x) => !x.done && x.due < todayIso).length,
    done: data.tasks.filter((x) => x.done).length + 24,
    weekly: [0, 1, 2, 3].map((i) => rows.reduce((a, x) => a + x.s.weekly[i], 0)),
    commission: sales * COMMISSION_RATE,
    posCount: recentPos(null).length,
    awaitingValue: recentPos(null).filter((p) => !p.poValue).length,
    toEvaluate: data.reports.filter((x) => x.status === 'awaiting').length,
  };
}

export function PoValue({ p }) {
  const { t, fmtMoney } = useStore();
  return p.poValue ? <strong className="num">{fmtMoney(p.poValue)}</strong> : <Badge tone="orange">{t('awaitingValue')}</Badge>;
}

export function PoDocument({ p, inline }) {
  const { t, L, hosp, rep, fmtDate, fmtMoney } = useStore();
  const body = (
    <div className="stack sm">
      <div className="row between wrap"><strong>{p.poNumber} · {L(hosp(p.hospital).name)}</strong><Badge tone="blue">{t('viewOnly')}</Badge></div>
      <span className="small muted">{L(rep(p.rep).name)} · {p.poValue ? fmtMoney(p.poValue) : t('awaitingValue')} · {fmtDate(p.poDate, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
      <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 20, minHeight: 240 }} className="stack sm">
        <div className="row between"><strong style={{ fontFamily: 'Poppins' }}>{t('purchaseOrder')}</strong><span className="small muted">{p.poNumber}</span></div>
        <hr className="divider" />
        <span className="small"><span className="muted">{t('hospital')}:</span> {L(hosp(p.hospital).name)}</span>
        <span className="small"><span className="muted">{t('item')}:</span> {L(p.title)}</span>
        <span className="small"><span className="muted">{t('dealValue')}:</span> {p.poValue ? fmtMoney(p.poValue) : '—'}</span>
        {[88, 70, 80, 60].map((w) => <div key={w} style={{ height: 8, background: 'var(--line)', borderRadius: 4, width: `${w}%` }} />)}
      </div>
      <span className="small muted row" style={{ gap: 6 }}><FileText size={14} />{p.poFile || `${p.poNumber}.pdf`} · {t('uploadedByCoord', { d: fmtDate(p.poDate) })}</span>
    </div>
  );
  return inline ? body : body;
}

export function AssignTaskModal({ initial, onClose }) {
  const { t } = useStore();
  return <Modal title={t('assignATask')} onClose={onClose}><AddTaskForm by="manager" initial={initial} onDone={onClose} /></Modal>;
}
