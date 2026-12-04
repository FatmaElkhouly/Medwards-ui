import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Modal } from '../../components/ui.jsx';
import { BRANCHES } from '../../gm.js';
import { useG } from './GMShell.jsx';

export function unitPeople(gm, unitId) {
  const inUnit = gm.users.filter((x) => x.unit === unitId);
  return {
    manager: inUnit.find((x) => x.role === 'manager'),
    coord: inUnit.find((x) => x.role === 'coordinator'),
    reps: inUnit.filter((x) => x.role === 'rep'),
  };
}

export default function Structure() {
  const { g, L, data } = useG();
  const { branch } = useOutletContext();
  const gm = data.gm;
  const [editing, setEditing] = useState(null); // unit object, or {} for a new one
  const units = gm.units.filter((u) => branch === 'all' || u.branch === branch);
  const branchCount = new Set(units.map((u) => u.branch)).size;
  const bName = (id) => L(BRANCHES.find((b) => b.id === id)?.name);

  return (
    <>
      <div className="gm-head">
        <div>
          <h1>{g('companyStructure')}</h1>
          <p className="gm-lead">{g('structureLead', { units: units.length, branches: branchCount })}</p>
        </div>
        <button className="gm-btn light" onClick={() => setEditing({})}>{g('addUnit')}</button>
      </div>
      <div className="gm-grid">
        {units.map((u) => {
          const p = unitPeople(gm, u.id);
          return (
            <article key={u.id} className="gm-card">
              <span className="gm-tag">{u.code} · {bName(u.branch)}</span>
              <h2 className="gm-unit-name">{L(u.name)}</h2>
              <dl className="gm-facts">
                <div><dt>{g('directManager')}</dt><dd>{p.manager ? L(p.manager.name) : <span className="warn">{g('notAssigned')}</span>}</dd></div>
                <div><dt>{g('coordinator')}</dt><dd>{p.coord ? L(p.coord.name) : <span className="warn">{g('notAssigned')}</span>}</dd></div>
                <div><dt>{g('salesReps')}</dt><dd>{p.reps.length}</dd></div>
              </dl>
              <button className="gm-btn outline" onClick={() => setEditing(u)} aria-label={`${g('edit')} ${L(u.name)}`}>{g('edit')}</button>
            </article>
          );
        })}
      </div>
      {editing && <UnitEditor unit={editing} onClose={() => setEditing(null)} defaultBranch={branch === 'all' ? 'cairo' : branch} />}
    </>
  );
}

function UnitEditor({ unit, onClose, defaultBranch }) {
  const { g, L, data, actions } = useG();
  const gm = data.gm;
  const isNew = !unit.id;
  const p = isNew ? { reps: [] } : unitPeople(gm, unit.id);
  const [en, setEn] = useState(unit.name?.en || '');
  const [ar, setAr] = useState(unit.name?.ar || '');
  const [branch, setBranch] = useState(unit.branch || defaultBranch);
  const [managerId, setManagerId] = useState(p.manager?.id || '');
  const [coordId, setCoordId] = useState(p.coord?.id || '');
  const [repIds, setRepIds] = useState(p.reps.map((r) => r.id));
  const [err, setErr] = useState(false);
  const unitName = (id) => L(gm.units.find((x) => x.id === id)?.name);
  const byRole = (role) => gm.users.filter((x) => x.role === role);
  const label = (x) => (x.unit && x.unit !== unit.id ? `${L(x.name)} — ${g('currently', { unit: unitName(x.unit) })}` : L(x.name));

  const save = () => {
    if (!en.trim() && !ar.trim()) { setErr(true); return; }
    actions.gmSaveUnit({ id: unit.id, name: { en: en.trim() || ar.trim(), ar: ar.trim() || en.trim() }, branch, managerId, coordId, repIds });
    onClose();
  };

  return (
    <Modal title={isNew ? g('newUnit') : g('editUnit')} onClose={onClose}>
      <div className="field">
        <label htmlFor="un-en">{g('unitNameEn')}</label>
        <input id="un-en" dir="ltr" className={`input ${err ? 'invalid' : ''}`} value={en} onChange={(e) => { setEn(e.target.value); setErr(false); }} placeholder={g('unitNameHint')} />
      </div>
      <div className="field">
        <label htmlFor="un-ar">{g('unitNameAr')}</label>
        <input id="un-ar" dir="rtl" className={`input ${err ? 'invalid' : ''}`} value={ar} onChange={(e) => { setAr(e.target.value); setErr(false); }} />
        {err && <span className="err">{g('nameRequired')}</span>}
      </div>
      <div className="field">
        <label htmlFor="un-br">{g('branch')}</label>
        <select id="un-br" className="select" value={branch} onChange={(e) => setBranch(e.target.value)}>
          {BRANCHES.map((b) => <option key={b.id} value={b.id}>{L(b.name)}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="un-mg">{g('directManager')}</label>
        <select id="un-mg" className="select" value={managerId} onChange={(e) => setManagerId(e.target.value)}>
          <option value="">{g('none')}</option>
          {byRole('manager').map((x) => <option key={x.id} value={x.id}>{label(x)}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="un-co">{g('coordinator')}</label>
        <select id="un-co" className="select" value={coordId} onChange={(e) => setCoordId(e.target.value)}>
          <option value="">{g('none')}</option>
          {byRole('coordinator').map((x) => <option key={x.id} value={x.id}>{label(x)}</option>)}
        </select>
      </div>
      <fieldset className="field gm-reps">
        <legend className="field-label">{g('salesReps')} ({repIds.length})</legend>
        <span className="hint">{g('repsHint')}</span>
        <div className="gm-rep-list">
          {byRole('rep').map((x) => (
            <label key={x.id} className="gm-check">
              <input type="checkbox" checked={repIds.includes(x.id)} onChange={(e) => setRepIds((ids) => (e.target.checked ? [...ids, x.id] : ids.filter((i) => i !== x.id)))} />
              <span>{label(x)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
        <button className="btn secondary" onClick={onClose}>{g('cancel')}</button>
        <button className="btn" onClick={save}>{g('save')}</button>
      </div>
    </Modal>
  );
}
