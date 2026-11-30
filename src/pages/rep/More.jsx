import { Link, useNavigate } from 'react-router-dom';
import { Bell, Building2, ChevronLeft, ChevronRight, LogOut, MapPinned, TrendingUp, Upload, Wallet } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Avatar, Page } from '../../components/ui.jsx';

export function LanguageCard() {
  const { t, lang, setLang } = useStore();
  return (
    <div className="card stack sm">
      <h3>{t('language')} · <span style={{ fontFamily: 'Cairo' }}>اللغة</span></h3>
      <span className="small muted">{t('languageHint')}</span>
      <div className="segmented block">
        <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
        <button className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')} style={{ fontFamily: 'Cairo' }}>العربية</button>
      </div>
    </div>
  );
}

export function LinkList({ items }) {
  const { lang } = useStore();
  const Chev = lang === 'ar' ? ChevronLeft : ChevronRight;
  return (
    <div className="card flush"><div className="list pad-list">
      {items.map(({ to, icon: I, title, sub }) => (
        <Link key={to} to={to} className="list-row" style={{ margin: 0 }}>
          <span className="tile-icon blue"><I size={18} /></span>
          <div className="grow"><div className="strong">{title}</div><div className="small muted">{sub}</div></div>
          <Chev size={18} className="muted" />
        </Link>
      ))}
    </div></div>
  );
}

export default function RepMore() {
  const { t, L, data, rep, repStats } = useStore();
  const nav = useNavigate();
  const me = rep('r1');
  const s = repStats('r1');
  const unread = data.notifications.filter((n) => n.to === 'r1' && !n.read).length;
  const follow = data.proposals.filter((p) => p.rep === 'r1' && p.status === 'followup').length;
  const nHosp = data.hospitals.filter((h) => h.rep === 'r1').length;
  return (
    <Page title={t('navMore')}>
      <div className="cols even" style={{ maxWidth: 1000 }}>
        <div className="stack">
          <div className="card row">
            <Avatar text={L(me.initials)} size="lg" />
            <div className="stack xs"><h2>{L(me.name)}</h2><span className="muted">{t('salesRep')} · {t('cardiologyUnit')}</span><span className="small muted">{t('reportsTo', { name: t('managerName') })}</span></div>
          </div>
          <LanguageCard />
          <div className="card stack xs">
            <h3>{t('locationAccess')}</h3>
            <span className="small muted">{t('locationAccessOn')}</span>
          </div>
        </div>
        <div className="stack">
          <LinkList items={[
            { to: '/rep/check-in', icon: MapPinned, title: t('gpsCheckIn'), sub: t('gpsCheckInSub') },
            { to: '/rep/territory', icon: Building2, title: t('myTerritory'), sub: t('territorySub', { a: me.areas.length, h: nHosp }) },
            { to: '/rep/proposals', icon: Upload, title: t('proposals'), sub: t('nInFollowup', { n: follow }) },
            { to: '/rep/commissions', icon: Wallet, title: t('navCommissions'), sub: t('commissionShort') },
            { to: '/rep/performance', icon: TrendingUp, title: t('myPerformance'), sub: t('pctOfTarget', { n: s.target }) },
            { to: '/rep/notifications', icon: Bell, title: t('notifications'), sub: t('nNew', { n: unread }) },
          ]} />
          <button className="btn danger" onClick={() => nav('/')}><LogOut size={18} />{t('signOut')}</button>
        </div>
      </div>
    </Page>
  );
}
