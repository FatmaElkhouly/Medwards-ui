import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Avatar, Badge, Empty, Field, Modal, Page } from '../../components/ui.jsx';
import { BRANCHES, branchName } from '../../company.js';
import { gmT } from '../../gm.js';
import { ScopePicker, useScope } from './shared.jsx';

const ROLE_ORDER = { manager: 0, coordinator: 1, rep: 2 };

/** Give a task to anyone in the company: a unit manager, a coordinator or a sales rep. */
export function GeneralTaskForm({ onDone }) {
  const { t, L, lang, data, actions, notify, addDays, todayIso } = useStore();
  const { scope } = useScope();
  const gm = data.gm;
  const [branch, setBranch] = useState(scope.branch !== 'all' ? scope.branch : 'cairo');
  const unitsIn = gm.units.filter((u) => u.branch === branch);
  const [unit, setUnit] = useState(scope.unit !== 'all' ? scope.unit : unitsIn[0]?.id || '');
  const people = gm.users.filter((x) => x.unit === unit && ROLE_ORDER[x.role] !== undefined)
    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
  const [to, setTo] = useState('');
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(addDays(todayIso, 3));
  const [notes, setNotes] = useState('');
  const [tried, setTried] = useState(false);
  const who = people.find((x) => x.id === to) || people[0];

  const submit = () => {
    setTried(true);
    if (!title.trim() || !who) return;
    actions.gmAssignTask({ to: who.id, unit, title: title.trim(), due, notes: notes.trim() });
    notify(t('toastTaskAssigned', { name: L(who.name) }));
    setTitle(''); setNotes(''); setTried(false);
    onDone?.();
  };

  return (
    <div className="stack">
      <div className="row wrap" style={{ gap: 12 }}>
        <Field label={t('branch')} className="grow">
          <select className="select" value={branch} onChange={(e) => { const b = e.target.value; setBranch(b); setUnit(gm.units.find((u) => u.branch === b)?.id || ''); setTo(''); }}>
            {BRANCHES.map((br) => <option key={br.id} value={br.id}>{L(br.name)}</option>)}
          </select>
        </Field>
        <Field label={t('unit')} className="grow">
          <select className="select" value={unit} onChange={(e) => { setUnit(e.target.value); setTo(''); }}>
            {unitsIn.map((u) => <option key={u.id} value={u.id}>{L(u.name)}</option>)}
          </select>
        </Field>
      </div>
      <Field label={t('assignTo')} error={tried && !who && t('noPeopleInUnit')}>
        <select className="select" value={who?.id || ''} onChange={(e) => setTo(e.target.value)} disabled={!people.length}>
          {people.map((x) => <option key={x.id} value={x.id}>{L(x.name)} — {gmT(lang, `role_${x.role}`)}</option>)}
        </select>
      </Field>
      <Field label={t('task')} required error={tried && !title.trim() && t('required')}>
        <input className={`input ${tried && !title.trim() ? 'invalid' : ''}`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('gmTaskPh')} />
      </Field>
      <Field label={t('dueDate')}><input type="date" className="input" value={due} min={todayIso} onChange={(e) => setDue(e.target.value)} /></Field>
      <Field label={t('notes')} required={false}><textarea className="textarea" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      <button className="btn lg" onClick={submit}>{t('assignTask')}</button>
      <span className="small muted">{t('gmTaskNote')}</span>
    </div>
  );
}

export default function GeneralTasks() {
  const { t, L, lang, data, fmtDate, todayIso } = useStore();
  const { scope } = useScope();
  const [tab, setTab] = useState('pending');
  const [mobileAdd, setMobileAdd] = useState(false);
  const gm = data.gm;
  const person = (id) => gm.users.find((x) => x.id === id);
  const unitOf = (id) => gm.units.find((u) => u.id === id);
  const isDone = (x) => (x.liveTaskId ? !!data.tasks.find((k) => k.id === x.liveTaskId)?.done : x.done);
  const base = data.gmTasks.filter((x) => {
    const u = unitOf(x.unit);
    return (scope.branch === 'all' || u?.branch === scope.branch) && (scope.unit === 'all' || x.unit === scope.unit);
  });
  const pending = base.filter((x) => !isDone(x)).sort((a, b) => a.due.localeCompare(b.due));
  const done = base.filter((x) => isDone(x));
  const list = tab === 'pending' ? pending : done;

  return (
    <Page title={t('navTasks')} actions={<button className="btn sm only-mobile" onClick={() => setMobileAdd(true)} aria-label={t('assignATask')}><Plus size={16} /></button>}>
      <ScopePicker />
      <div className="cols left">
        <div className="card hide-mobile">
          <div className="card-head"><h2>{t('assignATask')}</h2></div>
          <GeneralTaskForm />
        </div>
        <div className="card">
          <div className="card-head">
            <h2>{t('tasksYouGave')}</h2>
            <div className="segmented">
              <button className={tab === 'pending' ? 'on' : ''} onClick={() => setTab('pending')}>{t('pendingN', { n: pending.length })}</button>
              <button className={tab === 'done' ? 'on' : ''} onClick={() => setTab('done')}>{t('doneN', { n: done.length })}</button>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('task')}</th><th>{t('assignedToCol')}</th><th>{t('unit')}</th><th>{tab === 'pending' ? t('due') : t('completed')}</th></tr></thead>
              <tbody>
                {list.map((x) => {
                  const p = person(x.to); const u = unitOf(x.unit);
                  const overdue = !isDone(x) && x.due < todayIso;
                  return (
                    <tr key={x.id}>
                      <td><strong>{L(x.title)}</strong>{x.notes && <div className="small muted">{x.notes}</div>}<div className="small muted only-mobile">{p ? L(p.name) : ''}</div></td>
                      <td data-hide-sm><div className="row" style={{ gap: 8 }}><Avatar text={p ? initials(L(p.name)) : '?'} size="sm" /><span>{p ? L(p.name) : '—'}<div className="small muted">{p ? gmT(lang, `role_${p.role}`) : ''}</div></span></div></td>
                      <td data-hide-sm>{u ? L(u.name) : '—'}<div className="small muted">{u ? L(branchName(u.branch)) : ''}</div></td>
                      <td>{tab === 'pending'
                        ? <Badge tone={overdue ? 'red' : 'orange'}>{overdue ? t('overdueWord') : fmtDate(x.due)}</Badge>
                        : <Badge tone="green">{fmtDate(x.doneOn || x.due)}</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {list.length === 0 && <Empty>{t('noResults')}</Empty>}
          <p className="small muted" style={{ marginTop: 12 }}>{t('gmTasksListNote')}</p>
        </div>
      </div>
      {mobileAdd && <Modal title={t('assignATask')} onClose={() => setMobileAdd(false)}><GeneralTaskForm onDone={() => setMobileAdd(false)} /></Modal>}
    </Page>
  );
}

function initials(name) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

/** "From the general manager" card, shown in the unit manager's and coordinator's Tasks pages. */
export function TasksFromGeneral({ me }) {
  const { t, L, data, fmtDate, actions, todayIso } = useStore();
  const mine = (data.gmTasks || []).filter((x) => x.to === me);
  if (!mine.length) return null;
  return (
    <div className="card">
      <div className="card-head"><div className="stack xs"><h2>{t('fromGeneralManager')}</h2><span className="small muted">{t('gmName')}</span></div></div>
      <div className="list">
        {mine.map((x) => (
          <label key={x.id} className="list-row click" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={!!x.done} onChange={() => actions.gmTaskToggle(x.id)} style={{ width: 20, height: 20, accentColor: 'var(--brand)' }} />
            <div className="grow">
              <div className="strong" style={x.done ? { textDecoration: 'line-through', color: 'var(--muted)' } : undefined}>{L(x.title)}</div>
              {x.notes && <div className="small muted">{x.notes}</div>}
            </div>
            {!x.done && <Badge tone={x.due < todayIso ? 'red' : 'orange'}>{fmtDate(x.due)}</Badge>}
          </label>
        ))}
      </div>
    </div>
  );
}
