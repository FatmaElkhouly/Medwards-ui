import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Bell, Building2, CalendarDays, CheckSquare, ClipboardList, FileText, Home, LayoutDashboard,
  MapPin, MapPinned, MoreHorizontal, Upload, Users, Wallet, TrendingUp, RotateCcw,
} from 'lucide-react';
import { useStore } from '../store.jsx';
import { BrandMark, Toast } from './ui.jsx';
import { unit } from '../data.js';

export const NAV = {
  rep: [
    { to: '/rep', end: true, icon: Home, key: 'navHome' },
    { to: '/rep/check-in', icon: MapPinned, key: 'navCheckIn' },
    { to: '/rep/reports', icon: FileText, key: 'navReports' },
    { to: '/rep/plan', icon: CalendarDays, key: 'navPlan' },
    { to: '/rep/territory', icon: Building2, key: 'navTerritory' },
    { to: '/rep/tasks', icon: CheckSquare, key: 'navTasks' },
    { to: '/rep/proposals', icon: Upload, key: 'navProposals' },
    { to: '/rep/commissions', icon: Wallet, key: 'navCommissions' },
    { to: '/rep/performance', icon: TrendingUp, key: 'navPerformance' },
  ],
  coordinator: [
    { to: '/coordinator', end: true, icon: LayoutDashboard, key: 'navDashboard' },
    { to: '/coordinator/reps', icon: Users, key: 'navSalesReps' },
    { to: '/coordinator/reports', icon: FileText, key: 'navReports' },
    { to: '/coordinator/plans', icon: CalendarDays, key: 'navWeeklyPlans' },
    { to: '/coordinator/territories', icon: MapPin, key: 'navTerritories' },
    { to: '/coordinator/hospitals', icon: Building2, key: 'navHospitals' },
    { to: '/coordinator/proposals', icon: Upload, key: 'navProposals' },
    { to: '/coordinator/tasks', icon: ClipboardList, key: 'navTasks' },
  ],
};

const BOTTOM = {
  rep: [
    { to: '/rep', end: true, icon: Home, key: 'navHome' },
    { to: '/rep/reports', icon: FileText, key: 'navReports' },
    { to: '/rep/plan', icon: CalendarDays, key: 'navPlanShort' },
    { to: '/rep/tasks', icon: CheckSquare, key: 'navTasks' },
    { to: '/rep/more', icon: MoreHorizontal, key: 'navMore', match: ['/rep/more', '/rep/territory', '/rep/proposals', '/rep/commissions', '/rep/performance', '/rep/notifications'] },
  ],
  coordinator: [
    { to: '/coordinator', end: true, icon: Home, key: 'navHome' },
    { to: '/coordinator/reports', icon: FileText, key: 'navReports' },
    { to: '/coordinator/proposals', icon: Upload, key: 'navProposals' },
    { to: '/coordinator/tasks', icon: ClipboardList, key: 'navTasks' },
    { to: '/coordinator/more', icon: MoreHorizontal, key: 'navMore', match: ['/coordinator/more', '/coordinator/reps', '/coordinator/plans', '/coordinator/territories', '/coordinator/hospitals', '/coordinator/notifications'] },
  ],
};

export default function Shell({ role }) {
  const { t, L, data, actions } = useStore();
  const { pathname } = useLocation();
  const me = role === 'rep' ? 'r1' : 'c1';
  const counts = {
    navTasks: role === 'rep' ? data.tasks.filter((x) => x.rep === 'r1' && !x.done).length : 0,
    navReports: role === 'coordinator' ? data.reports.filter((r) => !r.comments.length).length : 0,
  };
  const unread = data.notifications.filter((n) => n.to === me && !n.read).length;

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link to={`/${role}`} className="brand">
          <BrandMark />
          <span>
            <span className="brand-name">MedWards</span>
            <span className="brand-role" style={{ display: 'block' }}>{role === 'rep' ? t('salesRep') : t('salesCoordinator')}</span>
          </span>
        </Link>
        <nav className="nav">
          {NAV[role].map(({ to, end, icon: I, key }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <I size={20} />
              <span>{t(key)}</span>
              {counts[key] > 0 && <span className="count badge orange">{counts[key]}</span>}
            </NavLink>
          ))}
          <NavLink to={`/${role}/notifications`} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Bell size={20} /><span>{t('notifications')}</span>
            {unread > 0 && <span className="count badge orange">{unread}</span>}
          </NavLink>
        </nav>
        <div className="unit-card">
          <strong>{L(unit.name)}</strong>
          <span>{role === 'rep' ? t('reportsTo', { name: t('managerName') }) : t('unitSummary', { n: data.reps.length, name: t('managerName') })}</span>
        </div>
      </aside>

      <div className="main">
        <div className="demo-ribbon">
          <span className="hide-mobile">{t('demoRibbon')}</span><span className="only-mobile">{t('demoShort')}</span>
          <Link to="/">{t('switchRole')}</Link>
          <button onClick={() => { if (confirmReset(t)) actions.reset(); }}><RotateCcw size={12} style={{ verticalAlign: -2, marginInlineEnd: 4 }} />{t('resetDemo')}</button>
        </div>
        <Outlet />
      </div>

      <nav className="bottomnav" aria-label="Main">
        {BOTTOM[role].map(({ to, end, icon: I, key, match }) => {
          const active = match ? match.some((m) => pathname.startsWith(m)) : end ? pathname === to : pathname.startsWith(to);
          return (
            <Link key={to} to={to} className={`bn-item ${active ? 'active' : ''}`}>
              <span className="pill"><I size={20} /></span>
              {t(key)}
              {key === 'navMore' && unread > 0 && <span className="dot-badge">{unread}</span>}
            </Link>
          );
        })}
      </nav>
      <Toast />
    </div>
  );
}

function confirmReset(t) {
  // A plain confirm is enough for a demo control and stops an accidental reset.
  try { return window.confirm(t('confirmReset')); } catch { return true; }
}
