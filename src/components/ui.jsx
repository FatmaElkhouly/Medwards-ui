import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bell, Check as CheckIcon, CheckCircle2, ImageIcon, Info, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../store.jsx';

export function BrandMark({ size = 36 }) {
  return (
    <span className="brand-mark" style={{ width: size, height: size }}>
      <MapPin size={size * 0.56} strokeWidth={2.2} />
    </span>
  );
}

export function LangToggle() {
  const { lang, setLang } = useStore();
  return (
    <div className="lang-toggle" role="group" aria-label="Language">
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
      <button className={`ar ${lang === 'ar' ? 'on' : ''}`} onClick={() => setLang('ar')}>عربي</button>
    </div>
  );
}

export function Avatar({ text, size }) {
  return <span className={`avatar ${size || ''}`}>{text}</span>;
}

export function Badge({ tone, children, icon: I }) {
  return <span className={`badge ${tone || ''}`}>{I && <I size={13} />}{children}</span>;
}

export function Meter({ value, tone, sm }) {
  return <div className={`meter ${tone || ''} ${sm ? 'sm' : ''}`}><i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
}

export function Kpi({ label, value, sub, meter, tone, to }) {
  const inner = (
    <>
      <span className="label">{label}</span>
      <span className="value">{value}</span>
      {sub && <span className="sub">{sub}</span>}
      {meter != null && <Meter value={meter} tone={tone} />}
    </>
  );
  return to ? <Link to={to} className="kpi link">{inner}</Link> : <div className="kpi">{inner}</div>;
}

export function Bars({ values, labels, nowIndex }) {
  const max = Math.max(...values, 1);
  return (
    <div className="bars">
      {values.map((v, i) => (
        <div key={i} className={`bar ${i === nowIndex ? 'now' : ''}`}>
          <b className="num">{v}</b>
          <i style={{ height: `${(v / max) * 78}%` }} />
          <span>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export function Field({ label, required, hint, error, children, className }) {
  const { t } = useStore();
  return (
    <div className={`field ${className || ''}`}>
      {label && <label>{label}{required && <span className="req"> *</span>}{required === false && <span className="muted"> ({t('optional')})</span>}</label>}
      {children}
      {error ? <span className="err">{error}</span> : hint ? <span className="hint">{hint}</span> : null}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder }) {
  return (
    <div className="search">
      <Search size={18} />
      <input className="input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn plain" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;
  return <div className="toast" role="status"><CheckCircle2 size={18} />{toast}</div>;
}

export function Notice({ tone, children, icon: I = Info }) {
  return <div className={`notice ${tone || ''}`}><I size={18} /><div>{children}</div></div>;
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>;
}

export function Check({ on, onClick, label }) {
  return (
    <button type="button" className={`check ${on ? 'on' : ''}`} onClick={onClick} aria-pressed={on} aria-label={label}>
      {on && <CheckIcon size={14} strokeWidth={3} />}
    </button>
  );
}

export function HospitalPhoto({ has, onUpload, height = 150 }) {
  const { t } = useStore();
  if (has) {
    return <div className="photo" style={{ height }}><div className="ph"><ImageIcon size={22} />{t('hospitalPhoto')}</div></div>;
  }
  return (
    <div className="photo empty" style={{ height }}>
      <div className="ph">
        <span className="muted">{t('noPicture')}</span>
        {onUpload && <button className="btn secondary sm" onClick={onUpload}><ImageIcon size={16} />{t('uploadPicture')}</button>}
      </div>
    </div>
  );
}

export function ReportStatus({ status }) {
  const { t } = useStore();
  if (status === 'qualified') return <Badge tone="green">{t('statusQualified')}</Badge>;
  if (status === 'lost') return <Badge tone="red">{t('statusLost')}</Badge>;
  return <Badge>{t('statusAwaiting')}</Badge>;
}

export const PROPOSAL_TONES = { followup: 'orange', po: 'green', closed: '' };
export function ProposalStatusSelect({ value, onChange }) {
  const { t } = useStore();
  const tone = { followup: { bg: 'var(--brand-soft)', c: 'var(--brand-deep)' }, po: { bg: 'var(--green-soft)', c: 'var(--green)' }, closed: { bg: 'var(--bg)', c: 'var(--muted)' } }[value];
  return (
    <select className="select" value={value} onChange={(e) => onChange(e.target.value)}
      style={{ background: tone.bg, color: tone.c, fontWeight: 600, height: 36, minWidth: 136, borderRadius: 8, fontSize: 13 }}
      aria-label={t('status')}>
      <option value="followup">{t('pFollowup')}</option>
      <option value="po">{t('pPO')}</option>
      <option value="closed">{t('pClosed')}</option>
    </select>
  );
}

export function useBackIcon() {
  const { lang } = useStore();
  return lang === 'ar' ? ArrowRight : ArrowLeft;
}

/** Page frame: sticky top bar + scrolling content. */
export function Page({ title, back, actions, children, wide }) {
  const { t, data } = useStore();
  const nav = useNavigate();
  const BackI = useBackIcon();
  const { pathname } = useLocation();
  const role = pathname.startsWith('/coordinator') ? 'coordinator' : 'rep';
  const me = role === 'rep' ? 'r1' : 'c1';
  const unread = data.notifications.filter((n) => n.to === me && !n.read).length;
  return (
    <>
      <header className="topbar">
        <div className="topbar-title">
          {back && <button className="icon-btn plain" onClick={() => nav(back)} aria-label={t('back')}><BackI size={22} /></button>}
          <h1>{title}</h1>
        </div>
        <div className="topbar-actions">
          {actions}
          <span className="hide-mobile"><LangToggle /></span>
          <Link to={`/${role}/notifications`} className="icon-btn" aria-label={t('notifications')}>
            <Bell size={20} />
            {unread > 0 && <span className="dot-badge">{unread}</span>}
          </Link>
          <UserChip role={role} />
        </div>
      </header>
      <main className="content" style={wide ? { maxWidth: 'none' } : undefined}>{children}</main>
    </>
  );
}

function UserChip({ role }) {
  const { t, L, rep, coordinator } = useStore();
  const u = role === 'rep' ? { name: L(rep('r1').name), initials: L(rep('r1').initials), sub: t('salesRep') } : { name: L(coordinator.name), initials: L(coordinator.initials), sub: t('salesCoordinator') };
  return (
    <Link to={`/${role}/more`} className="user-chip hide-mobile">
      <Avatar text={u.initials} />
      <span className="who"><strong>{u.name}</strong><span>{u.sub}</span></span>
    </Link>
  );
}

/** Filters panel: always open on laptop, folded behind a button on phones. */
export function FilterBar({ active = 0, children }) {
  const { t } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <div className={`filterbar ${open ? '' : 'closed'}`}>
      <button className="btn secondary sm filterbar-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        <SlidersHorizontal size={16} />{open ? t('hideFilters') : t('filters')}{active > 0 ? ` (${active})` : ''}
      </button>
      <div className="card filters">{children}</div>
    </div>
  );
}

export function useDebounced(v, ms = 150) {
  const [d, setD] = useState(v);
  useEffect(() => { const id = setTimeout(() => setD(v), ms); return () => clearTimeout(id); }, [v, ms]);
  return d;
}
