import { useEffect, useState, useId, isValidElement, cloneElement } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bell, Check as CheckIcon, CheckCircle2, ImageIcon, Info, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore, GM_PERSON } from '../store.jsx';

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

export function Avatar({ text, size, photo }) {
  return photo
    ? <img className={`avatar ${size || ''}`} src={photo} alt="" style={{ objectFit: 'cover' }} />
    : <span className={`avatar ${size || ''}`}>{text}</span>;
}

/** "by Zapwards" sign-off shown at the bottom of every page, in the logo's word style. */
export function ZapwardsFooter() {
  return <div className="zap-footer" dir="ltr">by Zapwards</div>;
}

export const ROLE_USER = { rep: 'r1', coordinator: 'c1', manager: 'm1', general: 'g1' };
export function roleOf(pathname) {
  return pathname.startsWith('/coordinator') ? 'coordinator' : pathname.startsWith('/manager') ? 'manager' : pathname.startsWith('/general') ? 'general' : 'rep';
}
/** Name, initials, title and photo of whoever is signed in for a role. */
export function useMe(role) {
  const { t, L, rep, coordinator, manager, photoOf } = useStore();
  if (role === 'rep') { const r = rep('r1'); return { id: 'r1', name: L(r.name), initials: L(r.initials), title: t('salesRep'), photo: photoOf('r1') }; }
  if (role === 'general') return { id: 'g1', name: L(GM_PERSON.name), initials: L(GM_PERSON.initials), title: t('generalManager'), photo: photoOf('g1') };
  if (role === 'manager') return { id: 'm1', name: L(manager.name), initials: L(manager.initials), title: t('unitManager'), photo: photoOf('m1') };
  return { id: 'c1', name: L(coordinator.name), initials: L(coordinator.initials), title: t('salesCoordinator'), photo: photoOf('c1') };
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

export function Bars({ values, labels, nowIndex, format }) {
  const max = Math.max(...values, 1);
  return (
    <div className="bars">
      {values.map((v, i) => (
        <div key={i} className={`bar ${i === nowIndex ? 'now' : ''}`}>
          <b className="num">{format ? format(v) : v}</b>
          <i style={{ height: `${(v / max) * 78}%` }} />
          <span>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export function Field({ label, required, hint, error, children, className }) {
  const { t } = useStore();
  const autoId = useId();
  // Link the label to a single input/select/textarea so screen readers announce it.
  let control = children;
  let forId;
  if (isValidElement(children) && ['input', 'select', 'textarea'].includes(children.type)) {
    forId = children.props.id || `f${autoId.replace(/:/g, '')}`;
    if (!children.props.id) control = cloneElement(children, { id: forId });
  }
  return (
    <div className={`field ${className || ''}`}>
      {label && <label htmlFor={forId}>{label}{required && <span className="req"> *</span>}{required === false && <span className="muted"> ({t('optional')})</span>}</label>}
      {control}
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

export function ReportStatus({ status, manager }) {
  const { t } = useStore();
  if (status === 'qualified') return <Badge tone="green">{t('statusQualified')}</Badge>;
  if (status === 'lost') return <Badge tone="red">{t('statusLost')}</Badge>;
  return manager ? <Badge tone="orange">{t('statusToEvaluate')}</Badge> : <Badge>{t('statusAwaiting')}</Badge>;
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
  const role = roleOf(pathname);
  const me = ROLE_USER[role];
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
      <main className="content" style={wide ? { maxWidth: 'none' } : undefined}>{children}<ZapwardsFooter /></main>
    </>
  );
}

function UserChip({ role }) {
  const u = useMe(role);
  return (
    <Link to={`/${role}/more`} className="user-chip hide-mobile">
      <Avatar text={u.initials} photo={u.photo} />
      <span className="who"><strong>{u.name}</strong><span>{u.title}</span></span>
    </Link>
  );
}

/** Change profile photo: upload (resized in the browser) or remove. */
export function PhotoModal({ role, onClose }) {
  const { t, actions, notify } = useStore();
  const u = useMe(role);
  const [preview, setPreview] = useState(u.photo);
  const [err, setErr] = useState('');
  const pick = (file) => {
    setErr('');
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setErr(t('photoType')); return; }
    if (file.size > 5 * 1024 * 1024) { setErr(t('photoSize')); return; }
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); const S = 192; c.width = S; c.height = S;
      const k = Math.max(S / img.width, S / img.height); const w = img.width * k; const h = img.height * k;
      c.getContext('2d').drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
      setPreview(c.toDataURL('image/jpeg', 0.85));
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  };
  return (
    <Modal title={t('profilePhoto')} onClose={onClose}>
      <div className="stack sm" style={{ alignItems: 'center' }}>
        <Avatar text={u.initials} photo={preview} size="xl" />
        <span className="small muted" style={{ textAlign: 'center' }}>{t('photoShownTo')}</span>
      </div>
      <label className="stack xs" style={{ alignItems: 'center', textAlign: 'center', border: '1px dashed var(--line-strong)', background: 'var(--bg)', borderRadius: 12, padding: 18, cursor: 'pointer' }}>
        <strong style={{ color: 'var(--blue)' }}>{t('choosePhoto')}</strong>
        <span className="small muted">{t('photoLimit')}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" capture="user" hidden onChange={(e) => pick(e.target.files?.[0])} />
      </label>
      {err && <span className="small" style={{ color: 'var(--red)' }}>{err}</span>}
      <div className="row between wrap">
        <button className="btn danger" disabled={!u.photo && !preview} onClick={() => { actions.setUserPhoto(u.id, null); notify(t('toastPhotoRemoved')); onClose(); }}>{t('removePhoto')}</button>
        <div className="row">
          <button className="btn secondary" onClick={onClose}>{t('cancel')}</button>
          <button className="btn" disabled={!preview || preview === u.photo} onClick={() => { actions.setUserPhoto(u.id, preview); notify(t('toastPhotoSaved')); onClose(); }}>{t('savePhoto')}</button>
        </div>
      </div>
    </Modal>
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
