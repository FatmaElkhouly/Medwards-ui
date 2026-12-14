import { useNavigate } from 'react-router-dom';
import { Bell, ClipboardList, LogOut, Receipt, Wallet } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Page } from '../../components/ui.jsx';
import { LanguageCard, LinkList } from '../rep/More.jsx';
import { ProfileCard } from '../manager/More.jsx';
import { useCompany } from './shared.jsx';

export default function GeneralMore() {
  const { t, data, fmtMoney } = useStore();
  const nav = useNavigate();
  const c = useCompany();
  const unread = data.notifications.filter((n) => n.to === 'g1' && !n.read).length;
  const pending = data.gmTasks.filter((x) => !x.done).length;
  return (
    <Page title={t('navMore')}>
      <div className="cols even" style={{ maxWidth: 1000 }}>
        <div className="stack">
          <ProfileCard role="general" subtitle={`${t('generalManager')} · ${t('wholeCompany')}`} extra={t('nBranchesNUnits', { b: c.branches.length, u: c.all.length })} />
          <LanguageCard />
        </div>
        <div className="stack">
          <LinkList items={[
            { to: '/general/purchase-orders', icon: Receipt, title: t('navPurchaseOrders'), sub: fmtMoney(c.companySales) },
            { to: '/general/tasks', icon: ClipboardList, title: t('navTasks'), sub: t('nPending', { n: pending }) },
            { to: '/general/commissions', icon: Wallet, title: t('navCommissions'), sub: fmtMoney(c.commission) },
            { to: '/general/notifications', icon: Bell, title: t('notifications'), sub: t('nNew', { n: unread }) },
          ]} />
          <button className="btn danger" onClick={() => nav('/demo')}><LogOut size={18} />{t('signOut')}</button>
        </div>
      </div>
    </Page>
  );
}
