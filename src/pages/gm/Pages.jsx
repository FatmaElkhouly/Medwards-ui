import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Search } from 'lucide-react';
import { BRANCHES, LEVELS, MODULES, ROLES } from '../../gm.js';
import { useG } from './GMShell.jsx';
import { unitPeople } from './Structure.jsx';

export function Overview() {
  const { g, L, data } = useG();
  const { branch } = useOutletContext();
  const gm = data.gm;
  const units = gm.units.filter((u) => branch === 'all' || u.branch === branch);
  const unitIds = new Set(units.map((u) => u.id));
  const users = gm.users.filter((x) => branch === 'all' || unitIds.has(x.unit) || x.branch === branch || (!x.unit && !x.branch));
  const unassigned = gm.users.filter((x) => ['manager', 'coordinator', 'rep'].includes(x.role) && !x.unit);
  const issues = [];
  units.forEach((u) => {
    const p = unitPeople(gm, u.id);
    if (!p.manager) issues.push({ k: `m${u.id}`, text: g('unitNoManager', { unit: L(u.name) }) });
    if (!p.coord) issues.push({ k: `c${u.id}`, text: g('unitNoCoord', { unit: L(u.name) }) });
  });
  unassigned.forEach((x) => issues.push({ k: x.id, text: g('userNoUnit', { name: L(x.name), role: g(`role_${x.role}`) }), to: '/gm/users' }));
  const branchesShown = branch === 'all' ? BRANCHES : BRANCHES.filter((b) => b.id === branch);

  return (
    <>
      <div className="gm-head"><h1>{g('overviewTitle')}</h1></div>
      <div className="gm-stats">
        <div className="gm-stat"><span>{g('branches')}</span><strong>{branchesShown.length}</strong></div>
        <div className="gm-stat"><span>{g('units')}</span><strong>{units.length}</strong></div>
        <div className="gm-stat"><span>{g('users')}</span><strong>{users.length}</strong></div>
        <div className={`gm-stat ${unassigned.length ? 'alert' : ''}`}><span>{g('unassignedUsers')}</span><strong>{unassigned.length}</strong></div>
      </div>
      <div className="gm-two">
        <section className="gm-panel">
          <h2>{g('needsAttention')}</h2>
          {issues.length === 0 ? <p className="gm-lead">{g('allGood')}</p> : (
            <ul className="gm-issues">
              {issues.map((i) => (
                <li key={i.k}><span>{i.text}</span><Link to={i.to || '/gm'}>{g('fix')}</Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="gm-panel">
          <h2>{g('byBranch')}</h2>
          <ul className="gm-issues">
            {branchesShown.map((b) => {
              const n = gm.units.filter((u) => u.branch === b.id).length;
              const head = gm.users.find((x) => x.role === 'branch' && x.branch === b.id);
              return <li key={b.id}><span><b>{L(b.name)}</b>{head ? ` · ${L(head.name)}` : ''}</span><span className="gm-num">{n}</span></li>;
            })}
          </ul>
        </section>
      </div>
    </>
  );
}

export function UsersPage() {
  const { g, L, data, actions } = useG();
  const { branch } = useOutletContext();
  const gm = data.gm;
  const [role, setRole] = useState('all');
  const [q, setQ] = useState('');
  const unitOf = (id) => gm.units.find((u) => u.id === id);
  const list = gm.users.filter((x) => {
    if (role !== 'all' && x.role !== role) return false;
    if (q && !`${x.name.en} ${x.name.ar}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (branch === 'all' || x.role === 'gm') return true;
    return x.branch === branch || unitOf(x.unit)?.branch === branch || (!x.unit && !x.branch);
  });
  const unitOptions = branch === 'all' ? gm.units : gm.units.filter((u) => u.branch === branch);

  return (
    <>
      <div className="gm-head"><div><h1>{g('usersTitle')}</h1><p className="gm-lead">{g('usersLead')}</p></div></div>
      <div className="gm-filters">
        <div className="search grow">
          <Search size={18} aria-hidden="true" />
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={g('searchUsers')} aria-label={g('searchUsers')} />
        </div>
        <select className="select" value={role} onChange={(e) => setRole(e.target.value)} aria-label={g('role')} style={{ maxWidth: 220 }}>
          <option value="all">{g('allRoles')}</option>
          {ROLES.map((r) => <option key={r} value={r}>{g(`role_${r}`)}</option>)}
        </select>
      </div>
      <div className="gm-panel flush">
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead><tr><th>{g('users')}</th><th>{g('role')}</th><th>{g('unit')}</th><th>{g('scope')}</th></tr></thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id}>
                  <td><b>{L(x.name)}</b></td>
                  <td>
                    {x.role === 'gm' ? g('role_gm') : (
                      <select className="select sm" value={x.role} aria-label={`${g('role')} — ${L(x.name)}`}
                        onChange={(e) => {
                          const r = e.target.value;
                          actions.gmSetUser(x.id, r === 'branch' ? { role: r, unit: null, branch: unitOf(x.unit)?.branch || 'cairo' } : { role: r, branch: null });
                        }}>
                        {ROLES.filter((r) => r !== 'gm').map((r) => <option key={r} value={r}>{g(`role_${r}`)}</option>)}
                      </select>
                    )}
                  </td>
                  <td>
                    {x.role === 'gm' ? '—' : x.role === 'branch' ? (
                      <select className="select sm" value={x.branch || ''} aria-label={`${g('branch')} — ${L(x.name)}`} onChange={(e) => actions.gmSetUser(x.id, { branch: e.target.value })}>
                        {BRANCHES.map((b) => <option key={b.id} value={b.id}>{L(b.name)}</option>)}
                      </select>
                    ) : (
                      <select className={`select sm ${x.unit ? '' : 'warn'}`} value={x.unit || ''} aria-label={`${g('unit')} — ${L(x.name)}`} onChange={(e) => actions.gmSetUser(x.id, { unit: e.target.value || null })}>
                        <option value="">{g('notAssigned')}</option>
                        {unitOptions.map((u) => <option key={u.id} value={u.id}>{L(u.name)}</option>)}
                      </select>
                    )}
                  </td>
                  <td className="gm-muted">{g(`scope_${x.role}`)}</td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={4} className="gm-muted">{g('noUsers')}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export function RolesPage() {
  const { g, L, data, actions } = useG();
  const perms = data.gm.perms;
  return (
    <>
      <div className="gm-head"><div><h1>{g('rolesTitle')}</h1><p className="gm-lead">{g('rolesLead')}</p></div></div>
      <div className="gm-panel flush">
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr><th>{g('module')}</th>{['rep', 'coordinator', 'manager', 'branch', 'gm'].map((r) => <th key={r}>{g(`role_${r}`)}</th>)}</tr>
            </thead>
            <tbody>
              {MODULES.map((m) => (
                <tr key={m.id}>
                  <td><b>{L(m.name)}</b></td>
                  {['rep', 'coordinator', 'manager', 'branch', 'gm'].map((r) => (
                    <td key={r}>
                      <select className={`select sm lvl-${perms[m.id][r]}`} value={perms[m.id][r]} disabled={r === 'gm'}
                        aria-label={`${L(m.name)} — ${g(`role_${r}`)}`} onChange={(e) => actions.gmSetPerm(m.id, r, e.target.value)}>
                        {LEVELS.map((l) => <option key={l} value={l}>{g(`level_${l}`)}</option>)}
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
