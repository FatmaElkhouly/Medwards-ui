import { useNavigate } from 'react-router-dom';
import { Bell, CalendarCheck, CheckSquare, FileText, MessageSquare, Star, Upload } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Empty, Page } from '../components/ui.jsx';

const ICONS = { comment: MessageSquare, task: CheckSquare, plan: CalendarCheck, eval: Star, report: FileText, proposal: Upload };

export default function Notifications({ role }) {
  const { t, L, data, relDay, actions } = useStore();
  const nav = useNavigate();
  const me = { rep: 'r1', coordinator: 'c1', manager: 'm1', general: 'g1' }[role];
  const list = data.notifications.filter((n) => n.to === me);
  const fresh = list.filter((n) => !n.read);
  const old = list.filter((n) => n.read);
  const open = (n) => { actions.readOne(n.id); nav(n.link); };
  const Group = ({ title, items }) => items.length > 0 && (
    <div className="stack sm">
      <span className="eyebrow">{title}</span>
      <div className="card flush"><div className="list pad-list">
        {items.map((n) => {
          const I = ICONS[n.type] || Bell;
          return (
            <div key={n.id} className="list-row click" style={{ margin: 0 }} onClick={() => open(n)}>
              <span className={`tile-icon ${n.read ? 'blue' : ''}`}><I size={18} /></span>
              <div className="grow">
                <div className={n.read ? '' : 'strong'}>{L(n.text)}</div>
                <div className="small muted">{L(n.sub)} · {relDay(n.at)}</div>
              </div>
              {!n.read && <span className="badge orange">{t('new')}</span>}
            </div>
          );
        })}
      </div></div>
    </div>
  );
  return (
    <Page title={t('notifications')} back={`/${role}`}
      actions={fresh.length > 0 && <button className="btn ghost sm hide-mobile" onClick={() => actions.readAll(me)}>{t('markAllRead')}</button>}>
      <div className="stack" style={{ maxWidth: 760 }}>
        {fresh.length > 0 && <button className="btn secondary sm only-mobile" style={{ alignSelf: 'flex-start' }} onClick={() => actions.readAll(me)}>{t('markAllRead')}</button>}
        <Group title={t('new')} items={fresh} />
        <Group title={t('earlier')} items={old} />
        {list.length === 0 && <Empty>{t('noNotifications')}</Empty>}
        <p className="small muted">{{ rep: t('notifHintRep'), coordinator: t('notifHintCoord'), manager: t('notifHintMgr') }[role]}</p>
      </div>
    </Page>
  );
}
