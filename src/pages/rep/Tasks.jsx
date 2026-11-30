import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Badge, Empty, Page } from '../../components/ui.jsx';

export function DueBadge({ task }) {
  const { t, todayIso, relDay, fmtDate } = useStore();
  if (task.done) return <Badge tone="green">{t('doneOn', { d: fmtDate(task.doneOn) })}</Badge>;
  const diff = Math.round((Date.parse(task.due) - Date.parse(todayIso)) / 86400000);
  if (diff < 0) return <Badge tone="red">{t('overdueDays', { n: -diff })}</Badge>;
  if (diff === 0) return <Badge tone="red">{t('dueToday')}</Badge>;
  if (diff <= 3) return <Badge tone="orange">{t('dueOn', { d: relDay(task.due) })}</Badge>;
  return <Badge>{t('dueOn', { d: relDay(task.due) })}</Badge>;
}

export default function RepTasks() {
  const { t, L, data, hosp, fmtDate, personName, actions, notify } = useStore();
  const [tab, setTab] = useState('pending');
  const mine = data.tasks.filter((x) => x.rep === 'r1');
  const pending = mine.filter((x) => !x.done).sort((a, b) => a.due.localeCompare(b.due));
  const done = mine.filter((x) => x.done).sort((a, b) => (b.doneOn || '').localeCompare(a.doneOn || ''));
  const list = tab === 'pending' ? pending : done;
  return (
    <Page title={t('myTasks')}>
      <div className="segmented" style={{ alignSelf: 'flex-start' }}>
        <button className={tab === 'pending' ? 'on' : ''} onClick={() => setTab('pending')}>{t('pendingN', { n: pending.length })}</button>
        <button className={tab === 'done' ? 'on' : ''} onClick={() => setTab('done')}>{t('doneN', { n: done.length })}</button>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))', alignItems: 'start' }}>
        {list.map((x) => (
          <div key={x.id} className="card stack sm">
            <div className="row between top"><strong style={{ fontSize: 15 }}>{L(x.title)}</strong><DueBadge task={x} /></div>
            <span className="small muted">{x.hospital ? `${L(hosp(x.hospital).name)} · ` : ''}{t('assignedByOn', { name: personName(x.by), d: fmtDate(x.assignedOn) })}</span>
            {x.notes && <p className="small">{L(x.notes)}</p>}
            {x.done ? (
              <button className="btn secondary sm" style={{ alignSelf: 'flex-start' }} onClick={() => actions.toggleTask(x.id)}><RotateCcw size={14} />{t('markNotDone')}</button>
            ) : (
              <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => { actions.toggleTask(x.id); notify(t('toastTaskDone')); }}><Check size={16} />{t('markDone')}</button>
            )}
          </div>
        ))}
      </div>
      {list.length === 0 && <Empty>{tab === 'pending' ? t('noPendingTasks') : t('noDoneTasks')}</Empty>}
    </Page>
  );
}
