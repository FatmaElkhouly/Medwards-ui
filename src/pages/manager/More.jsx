import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Camera, ClipboardList, LogOut, Receipt, Upload, Wallet } from 'lucide-react';
import { useStore } from '../../store.jsx';
import { Avatar, Page, PhotoModal, useMe } from '../../components/ui.jsx';
import { LanguageCard, LinkList } from '../rep/More.jsx';
import { useManagerStats } from './shared.jsx';

export function ProfileCard({ role, subtitle, extra }) {
  const { t } = useStore();
  const me = useMe(role);
  const [open, setOpen] = useState(false);
  return (
    <div className="card row">
      <button onClick={() => setOpen(true)} style={{ border: 0, background: 'none', padding: 0, position: 'relative' }} aria-label={t('changePhoto')}>
        <Avatar text={me.initials} photo={me.photo} size="lg" />
        <span style={{ position: 'absolute', bottom: -2, insetInlineEnd: -2, width: 24, height: 24, borderRadius: 12, background: 'var(--brand)', display: 'grid', placeItems: 'center', border: '2px solid #fff' }}><Camera size={12} /></span>
      </button>
      <div className="stack xs grow">
        <h2>{me.name}</h2>
        <span className="muted">{subtitle}</span>
        {extra && <span className="small muted">{extra}</span>}
        <button className="btn ghost sm" style={{ alignSelf: 'flex-start', marginInlineStart: -8 }} onClick={() => setOpen(true)}>{me.photo ? t('changePhoto') : t('addPhoto')}</button>
      </div>
      {open && <PhotoModal role={role} onClose={() => setOpen(false)} />}
    </div>
  );
}

export default function MgrMore() {
  const { t, data, fmtMoney } = useStore();
  const nav = useNavigate();
  const u = useManagerStats();
  const unread = data.notifications.filter((n) => n.to === 'm1' && !n.read).length;
  return (
    <Page title={t('navMore')}>
      <div className="cols even" style={{ maxWidth: 1000 }}>
        <div className="stack">
          <ProfileCard role="manager" subtitle={`${t('unitManager')} · ${t('cardiologyUnit')}`} extra={t('unitSummaryCoord', { n: data.reps.length, name: t('coordName') })} />
          <LanguageCard />
        </div>
        <div className="stack">
          <LinkList items={[
            { to: '/manager/proposals', icon: Upload, title: t('teamProposals'), sub: t('nInFollowup', { n: data.proposals.filter((p) => p.status === 'followup').length }) },
            { to: '/manager/tasks', icon: ClipboardList, title: t('navTasks'), sub: t('nPending', { n: u.pending }) },
            { to: '/manager/purchase-orders', icon: Receipt, title: t('posAndTargets'), sub: t('pctAchieved', { n: u.target }) },
            { to: '/manager/commissions', icon: Wallet, title: t('navCommissions'), sub: fmtMoney(u.commission) },
            { to: '/manager/notifications', icon: Bell, title: t('notifications'), sub: t('nNew', { n: unread }) },
          ]} />
          <button className="btn danger" onClick={() => nav('/demo')}><LogOut size={18} />{t('signOut')}</button>
        </div>
      </div>
    </Page>
  );
}
