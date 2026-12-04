import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Globe, LayoutGrid, Network, ShieldCheck, Users, RotateCcw } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Toast } from '../../components/ui.jsx';
import { BRANCHES, gmT } from '../../gm.js';

const NAV = [
  { to: '/gm/overview', icon: LayoutGrid, key: 'navOverview' },
  { to: '/gm', end: true, icon: Network, key: 'navStructure' },
  { to: '/gm/users', icon: Users, key: 'navUsers' },
  { to: '/gm/roles', icon: ShieldCheck, key: 'navRoles' },
];

export function useG() {
  const s = useStore();
  return { ...s, g: (k, v) => gmT(s.lang, k, v) };
}

export default function GMShell() {
  const { g, L, lang, setLang, actions, t } = useG();
  const [branch, setBranch] = useState('all');
  return (
    <div className="gm">
      <nav className="gm-rail" aria-label="Main">
        <Link to="/gm" className="gm-logo" dir="ltr"><span className="bn-med-w">Med</span><span className="bn-wards">Wards</span></Link>
        {NAV.map(({ to, end, icon: I, key }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `gm-nav ${isActive ? 'on' : ''}`}>
            <I size={20} aria-hidden="true" /><span>{g(key)}</span>
          </NavLink>
        ))}
        <div className="gm-zap" dir="ltr">by Zapwards</div>
      </nav>
      <div className="gm-main">
        <div className="gm-ribbon">
          <span className="hide-mobile">{g('demoRibbon')}</span>
          <Link to="/">{g('switchRole')}</Link>
          <button onClick={() => { if (window.confirm(t('confirmReset'))) actions.reset(); }}><RotateCcw size={12} style={{ verticalAlign: -2, marginInlineEnd: 4 }} />{t('resetDemo')}</button>
        </div>
        <header className="gm-top">
          <span className="gm-title">{g('generalManagement')}</span>
          <div className="gm-top-r">
            <button className="gm-lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={g('langSwitch')} lang={lang === 'ar' ? 'en' : 'ar'}>
              <Globe size={14} aria-hidden="true" /><span>{lang === 'ar' ? 'EN' : 'ع'}</span>
            </button>
            <div className="gm-branches" role="group" aria-label={g('branch')}>
              {[{ id: 'all', name: null }, ...BRANCHES].map((b) => (
                <button key={b.id} className={branch === b.id ? 'on' : ''} aria-pressed={branch === b.id} onClick={() => setBranch(b.id)}>
                  {b.name ? L(b.name) : g('allBranches')}
                </button>
              ))}
            </div>
          </div>
        </header>
        <main className="gm-content"><Outlet context={{ branch }} /><div className="gm-zap-foot" dir="ltr">by Zapwards</div></main>
      </div>
      <Toast />
    </div>
  );
}
