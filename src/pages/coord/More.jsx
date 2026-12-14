import { useNavigate } from 'react-router-dom';
import { Bell, Building2, CalendarDays, LogOut, MapPin, Users } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Page } from '../../components/ui.jsx';
import { ProfileCard } from '../manager/More.jsx';
import { LanguageCard, LinkList } from '../rep/More.jsx';
import { weekStart } from '../../data.js';

export default function CoordMore() {
  const { t, L, data, coordinator, addDays, todayIso } = useStore();
  const nav = useNavigate();
  const next = addDays(weekStart(todayIso), 7);
  const pendingPlans = data.reps.filter((r) => data.plans[r.id]?.[next]?.status === 'pending').length;
  const unread = data.notifications.filter((n) => n.to === 'c1' && !n.read).length;
  const nAreas = new Set(data.hospitals.map((h) => h.area)).size;
  const noPhoto = data.hospitals.filter((h) => !h.photo).length;
  return (
    <Page title={t('navMore')}>
      <div className="cols even" style={{ maxWidth: 1000 }}>
        <div className="stack">
          <ProfileCard role="coordinator" subtitle={`${t('salesCoordinator')} · ${t('cardiologyUnit')}`} extra={t('unitManagerColon', { name: t('managerName') })} />
          <LanguageCard />
        </div>
        <div className="stack">
          <LinkList items={[
            { to: '/coordinator/reps', icon: Users, title: t('repsPerformance'), sub: t('nSalesReps', { n: data.reps.length }) },
            { to: '/coordinator/plans', icon: CalendarDays, title: t('weeklyPlans'), sub: t('nPlansPending', { n: pendingPlans }) },
            { to: '/coordinator/territories', icon: MapPin, title: t('territoriesHospitals'), sub: t('nAreas', { n: nAreas }) },
            { to: '/coordinator/hospitals', icon: Building2, title: t('hospitalsDatabase'), sub: t('hospitalsSub', { n: data.hospitals.length, m: noPhoto }) },
            { to: '/coordinator/notifications', icon: Bell, title: t('notifications'), sub: t('nNew', { n: unread }) },
          ]} />
          <button className="btn danger" onClick={() => nav('/demo')}><LogOut size={18} />{t('signOut')}</button>
        </div>
      </div>
    </Page>
  );
}
