import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Avatar, Empty, Modal, Page } from '../../components/ui.jsx';
import { DueBadge } from '../rep/Tasks.jsx';
import { AddTaskForm } from '../coord/Tasks.jsx';
import { TasksFromGeneral } from '../general/Tasks.jsx';

export default function MgrTasks() {
  const { t, L, data, hosp, rep, personName, todayIso, photoOf } = useStore();
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(params.get('filter') || 'pending');
  const [repId, setRepId] = useState('all');
  const [mobileAdd, setMobileAdd] = useState(false);
  const base = data.tasks.filter((x) => repId === 'all' || x.rep === repId);
  const groups = {
    all: base,
    pending: base.filter((x) => !x.done),
    overdue: base.filter((x) => !x.done && x.due < todayIso),
    done: base.filter((x) => x.done),
  };
  const list = [...groups[filter]].sort((a, b) => (a.done === b.done ? (a.done ? (b.doneOn || '').localeCompare(a.doneOn || '') : a.due.localeCompare(b.due)) : a.done ? 1 : -1));
  const labels = { all: 'all', pending: 'pendingWord', overdue: 'overdueWord', done: 'doneWord' };
  return (
    <Page title={t('navTasks')} actions={<button className="btn sm only-mobile" onClick={() => setMobileAdd(true)}><Plus size={16} /></button>}>
      <TasksFromGeneral me="m1" />
      <div className="cols">
        <div className="card">
          <div className="card-head">
            <div className="chips">
              {Object.keys(groups).map((k) => <button key={k} className={`chip ${filter === k ? 'on' : ''}`} onClick={() => setFilter(k)}>{t(labels[k])} ({groups[k].length})</button>)}
            </div>
            <select className="select" style={{ width: 200 }} value={repId} onChange={(e) => setRepId(e.target.value)} aria-label={t('salesRep')}>
              <option value="all">{t('allSalesReps')}</option>
              {data.reps.map((r) => <option key={r.id} value={r.id}>{L(r.name)}</option>)}
            </select>
          </div>
          <div className="table-wrap">
            <table className="table responsive">
              <thead><tr><th>{t('task')}</th><th>{t('assignedToCol')}</th><th>{t('assignedByCol')}</th><th>{t('status')}</th></tr></thead>
              <tbody>
                {list.map((x) => (
                  <tr key={x.id}>
                    <td><strong>{L(x.title)}</strong><div className="small muted">{x.hospital ? L(hosp(x.hospital).name) : t('noHospital')}</div><div className="small muted only-mobile">{L(rep(x.rep).name)}</div></td>
                    <td data-hide-sm><div className="row" style={{ gap: 8 }}><Avatar text={L(rep(x.rep).initials)} photo={photoOf(x.rep)} size="sm" />{L(rep(x.rep).name)}</div></td>
                    <td data-hide-sm>{x.by === 'manager' ? t('you') : personName(x.by)}</td>
                    <td><DueBadge task={x} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {list.length === 0 && <Empty>{t('noResults')}</Empty>}
          <p className="small muted" style={{ marginTop: 12 }}>{t('doneTasksNoteMgr')}</p>
        </div>
        <div className="card hide-mobile">
          <div className="card-head"><h2>{t('assignATask')}</h2></div>
          <AddTaskForm by="manager" />
        </div>
      </div>
      {mobileAdd && <Modal title={t('assignATask')} onClose={() => setMobileAdd(false)}><AddTaskForm by="manager" onDone={() => setMobileAdd(false)} /></Modal>}
    </Page>
  );
}
