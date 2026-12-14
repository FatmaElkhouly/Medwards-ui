import { useState } from 'react';
import { TasksFromGeneral } from '../general/Tasks.jsx';
import { Plus } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Empty, Field, Modal, Page } from '../../components/ui.jsx';
import { DueBadge } from '../rep/Tasks.jsx';

export function AddTaskForm({ onDone, by = 'coord', initial = {} }) {
  const { t, L, data, area, addDays, todayIso, actions, notify } = useStore();
  const [repId, setRepId] = useState(initial.rep || 'r1');
  const [title, setTitle] = useState(initial.title || '');
  const [hid, setHid] = useState(initial.hospital || '');
  const [due, setDue] = useState(addDays(todayIso, 2));
  const [notes, setNotes] = useState('');
  const [tried, setTried] = useState(false);
  const repHosp = data.hospitals.filter((h) => h.rep === repId);
  const submit = () => {
    setTried(true);
    if (!title.trim()) return;
    actions.addTask({ rep: repId, title: title.trim(), hospital: hid || null, due, notes: notes.trim() }, by);
    notify(t('toastTaskAssigned', { name: L(data.reps.find((r) => r.id === repId).name) }));
    setTitle(''); setNotes(''); setTried(false);
    onDone?.();
  };
  return (
    <div className="stack">
      <Field label={t('assignTo')}>
        <select className="select" value={repId} onChange={(e) => { setRepId(e.target.value); setHid(''); }}>
          {data.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
        </select>
      </Field>
      <Field label={t('task')} required error={tried && !title.trim() && t('required')}>
        <input className={`input ${tried && !title.trim() ? 'invalid' : ''}`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('taskPh')} />
      </Field>
      <Field label={t('hospital')} required={false}>
        <select className="select" value={hid} onChange={(e) => setHid(e.target.value)}>
          <option value="">{t('noHospital')}</option>
          {repHosp.map((h) => <option key={h.id} value={h.id}>{L(h.name)} · {L(area(h.area).name)}</option>)}
        </select>
      </Field>
      <Field label={t('dueDate')}><input type="date" className="input" value={due} min={todayIso} onChange={(e) => setDue(e.target.value)} /></Field>
      <Field label={t('notes')} required={false}><textarea className="textarea" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      <button className="btn lg" onClick={submit}>{t('assignTask')}</button>
      <span className="small muted">{t('taskNote')}</span>
    </div>
  );
}

export default function CoordTasks() {
  const { t, L, data, hosp, rep, personName } = useStore();
  const [repId, setRepId] = useState('all');
  const [tab, setTab] = useState('pending');
  const [mobileAdd, setMobileAdd] = useState(false);
  const base = data.tasks.filter((x) => repId === 'all' || x.rep === repId);
  const pending = base.filter((x) => !x.done).sort((a, b) => a.due.localeCompare(b.due));
  const done = base.filter((x) => x.done).sort((a, b) => (b.doneOn || '').localeCompare(a.doneOn || ''));
  const list = tab === 'pending' ? pending : done;
  return (
    <Page title={t('navTasks')} actions={<button className="btn sm only-mobile" onClick={() => setMobileAdd(true)}><Plus size={16} /></button>}>
      <TasksFromGeneral me="c1" />
      <div className="cols left">
        <div className="card hide-mobile">
          <div className="card-head"><h2>{t('addATask')}</h2></div>
          <AddTaskForm />
        </div>
        <div className="card">
          <div className="card-head">
            <h2>{t('unitTasks')}</h2>
            <div className="row wrap">
              <select className="select" style={{ width: 200 }} value={repId} onChange={(e) => setRepId(e.target.value)} aria-label={t('salesRep')}>
                <option value="all">{t('allSalesReps')}</option>
                {data.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
              </select>
              <div className="segmented">
                <button className={tab === 'pending' ? 'on' : ''} onClick={() => setTab('pending')}>{t('pendingN', { n: pending.length })}</button>
                <button className={tab === 'done' ? 'on' : ''} onClick={() => setTab('done')}>{t('doneN', { n: done.length })}</button>
              </div>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('task')}</th><th>{t('salesRep')}</th><th>{t('assignedByCol')}</th><th>{tab === 'pending' ? t('due') : t('completed')}</th></tr></thead>
              <tbody>
                {list.map((x) => (
                  <tr key={x.id}>
                    <td><strong>{L(x.title)}</strong><div className="small muted">{x.hospital ? L(hosp(x.hospital).name) : t('noHospital')}</div><div className="small muted only-mobile">{L(rep(x.rep).name)}</div></td>
                    <td data-hide-sm>{L(rep(x.rep).name)}</td>
                    <td data-hide-sm>{x.by === 'coord' ? t('you') : personName(x.by)}</td>
                    <td><DueBadge task={x} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {list.length === 0 && <Empty>{tab === 'pending' ? t('noPendingTasks') : t('noDoneTasks')}</Empty>}
          <p className="small muted" style={{ marginTop: 12 }}>{t('doneTasksNote')}</p>
        </div>
      </div>
      {mobileAdd && <Modal title={t('addATask')} onClose={() => setMobileAdd(false)}><AddTaskForm onDone={() => setMobileAdd(false)} /></Modal>}
    </Page>
  );
}
