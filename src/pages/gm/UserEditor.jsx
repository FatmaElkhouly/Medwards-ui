import { useState } from 'react';
import { Modal } from '../../components/ui.jsx';
import { BRANCHES, LEVELS, MODULES, ROLES } from '../../gm.js';
import { useG } from './GMShell.jsx';

// Add a new user, or edit one: name, contact, role, where they sit, status and their own access.
export default function UserEditor({ user, onClose, defaultBranch }) {
  const { g, L, data, actions } = useG();
  const gm = data.gm;
  const isNew = !user;
  const startUnit = user?.unit ? gm.units.find((u) => u.id === user.unit) : null;
  const [f, setF] = useState(() => ({
    en: user?.name.en || '',
    ar: user?.name.ar || '',
    title: user?.title || '',
    email: user?.email || '',
    phone: user?.phone || '',
    role: user?.role || 'rep',
    branch: user?.branch || startUnit?.branch || defaultBranch,
    unit: user?.unit || '',
    active: user ? user.active !== false : true,
    custom: Boolean(user?.perms),
    perms: user?.perms || Object.fromEntries(MODULES.map((m) => [m.id, gm.perms[m.id][user?.role || 'rep']])),
  }));
  const [err, setErr] = useState({});
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setErr((e) => ({ ...e, [k]: false })); };
  const setRole = (role) => setF((x) => ({ ...x, role, perms: x.custom ? x.perms : Object.fromEntries(MODULES.map((m) => [m.id, gm.perms[m.id][role]])) }));
  const unitsInBranch = gm.units.filter((u) => u.branch === f.branch);
  const needsUnit = ['manager', 'coordinator', 'rep'].includes(f.role);
  const roles = ROLES.filter((r) => r !== 'gm' || user?.role === 'gm');

  const save = () => {
    const e = {};
    if (!f.en.trim() && !f.ar.trim()) e.name = true;
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = true;
    if (Object.keys(e).length) { setErr(e); return; }
    const record = {
      name: { en: f.en.trim() || f.ar.trim(), ar: f.ar.trim() || f.en.trim() },
      title: f.title.trim(), email: f.email.trim(), phone: f.phone.trim(),
      role: f.role,
      branch: f.role === 'gm' ? null : f.branch,
      unit: needsUnit && f.unit && unitsInBranch.some((u) => u.id === f.unit) ? f.unit : null,
      active: f.active,
      perms: f.custom ? f.perms : null,
    };
    if (isNew) actions.gmAddUser(record); else actions.gmSetUser(user.id, record);
    onClose();
  };

  return (
    <Modal title={isNew ? g('newUser') : g('editUser')} onClose={onClose}>
      <div className="gm-form-grid">
        <div className="field">
          <label htmlFor="us-en">{g('nameEn')} <span className="req">*</span></label>
          <input id="us-en" dir="ltr" className={`input ${err.name ? 'invalid' : ''}`} value={f.en} onChange={(e) => set('en', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="us-ar">{g('nameAr')}</label>
          <input id="us-ar" dir="rtl" className={`input ${err.name ? 'invalid' : ''}`} value={f.ar} onChange={(e) => set('ar', e.target.value)} />
        </div>
        {err.name && <span className="err span2">{g('userNameRequired')}</span>}
        <div className="field span2">
          <label htmlFor="us-ti">{g('jobTitle')}</label>
          <input id="us-ti" className="input" value={f.title} onChange={(e) => set('title', e.target.value)} placeholder={g('jobTitleHint')} />
        </div>
        <div className="field">
          <label htmlFor="us-em">{g('email')}</label>
          <input id="us-em" type="email" dir="ltr" className={`input ${err.email ? 'invalid' : ''}`} value={f.email} onChange={(e) => set('email', e.target.value)} placeholder="name@company.com" />
          {err.email && <span className="err">{g('emailInvalid')}</span>}
        </div>
        <div className="field">
          <label htmlFor="us-ph">{g('phone')}</label>
          <input id="us-ph" type="tel" dir="ltr" className="input" value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="01x xxxx xxxx" />
        </div>
        <div className="field">
          <label htmlFor="us-ro">{g('role')}</label>
          <select id="us-ro" className="select" value={f.role} onChange={(e) => setRole(e.target.value)} disabled={user?.role === 'gm'}>
            {roles.map((r) => <option key={r} value={r}>{g(`role_${r}`)}</option>)}
          </select>
        </div>
        {f.role !== 'gm' && (
          <div className="field">
            <label htmlFor="us-br">{g('branch')}</label>
            <select id="us-br" className="select" value={f.branch} onChange={(e) => { set('branch', e.target.value); set('unit', ''); }}>
              {BRANCHES.map((b) => <option key={b.id} value={b.id}>{L(b.name)}</option>)}
            </select>
          </div>
        )}
        {needsUnit && (
          <div className="field span2">
            <label htmlFor="us-un">{g('unit')}</label>
            <select id="us-un" className="select" value={f.unit} onChange={(e) => set('unit', e.target.value)}>
              <option value="">{g('notAssigned')}</option>
              {unitsInBranch.map((u) => <option key={u.id} value={u.id}>{L(u.name)}</option>)}
            </select>
            <span className="hint">{g(`scope_${f.role}`)}</span>
          </div>
        )}
        <label className="gm-check span2">
          <input type="checkbox" checked={f.active} onChange={(e) => set('active', e.target.checked)} />
          <span><b>{g('activeAccount')}</b> — {g('activeHint')}</span>
        </label>
      </div>

      <fieldset className="field gm-reps">
        <legend className="field-label">{g('access')}</legend>
        <div className="gm-seg" role="radiogroup" aria-label={g('access')}>
          <label className={!f.custom ? 'on' : ''}><input type="radio" name="acc" checked={!f.custom} onChange={() => setF((x) => ({ ...x, custom: false, perms: Object.fromEntries(MODULES.map((m) => [m.id, gm.perms[m.id][x.role]])) }))} />{g('useRoleDefaults')}</label>
          <label className={f.custom ? 'on' : ''}><input type="radio" name="acc" checked={f.custom} onChange={() => set('custom', true)} />{g('customAccess')}</label>
        </div>
        <div className="gm-perm-list">
          {MODULES.map((m) => (
            <div key={m.id} className="gm-perm-row">
              <span>{L(m.name)}</span>
              <select className={`select sm lvl-${f.perms[m.id]}`} value={f.perms[m.id]} disabled={!f.custom} aria-label={L(m.name)}
                onChange={(e) => setF((x) => ({ ...x, perms: { ...x.perms, [m.id]: e.target.value } }))}>
                {LEVELS.map((l) => <option key={l} value={l}>{g(`level_${l}`)}</option>)}
              </select>
            </div>
          ))}
        </div>
      </fieldset>

      <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
        <button className="btn secondary" onClick={onClose}>{g('cancel')}</button>
        <button className="btn" onClick={save}>{isNew ? g('addUserBtn') : g('save')}</button>
      </div>
    </Modal>
  );
}
