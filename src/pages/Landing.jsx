import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Smartphone, Monitor, Mail, Phone } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Avatar, BrandMark, LangToggle, ZapwardsFooter } from '../components/ui.jsx';
import TrialForm from '../components/TrialForm.jsx';

export default function Landing() {
  const { t, L, lang, rep, coordinator, manager, actions } = useStore();
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;
  const roles = [
    { to: '/rep', who: rep('r1'), title: t('salesRep'), desc: t('repRoleDesc'), points: [t('repPoint1'), t('repPoint2'), t('repPoint3'), t('repPoint4')] },
    { to: '/manager', who: manager, title: t('unitManager'), desc: t('mgrRoleDesc'), points: [t('mgrPoint1'), t('mgrPoint2'), t('mgrPoint3'), t('mgrPoint4')] },
    { to: '/coordinator', who: coordinator, title: t('salesCoordinator'), desc: t('coordRoleDesc'), points: [t('coordPoint1'), t('coordPoint2'), t('coordPoint3'), t('coordPoint4')] },
    { to: '/general', who: { name: { en: 'Hany Mostafa', ar: 'هاني مصطفى' }, initials: { en: 'HM', ar: 'هم' } }, title: t('generalManager'), desc: t('genRoleDesc'), points: [t('genPoint1'), t('genPoint2'), t('genPoint3'), t('genPoint4')] },
    { to: '/gm', who: { name: { en: 'Hany Mostafa', ar: 'هاني مصطفى' }, initials: { en: 'HM', ar: 'هم' } }, title: t('generalManagement'), desc: t('gmRoleDesc'), points: [t('gmPoint1'), t('gmPoint2'), t('gmPoint3'), t('gmPoint4')], dark: true },
  ];
  return (
    <div className="landing">
      <div className="landing-top">
        <Link to="/" className="brand" style={{ textDecoration: 'none', color: 'inherit' }} aria-label="MedWards home">
          <BrandMark />
          <span>
            <span className="brand-name" dir="ltr"><span className="bn-med">Med</span><span className="bn-wards">Wards</span></span>
            <span className="brand-role" style={{ display: 'block' }}>{t('byZapwards')}</span>
          </span>
        </Link>
        <div className="row" style={{ gap: 10 }}>
          <a className="btn sm" href="#trial">{t('trialCta')}</a>
          <LangToggle />
        </div>
      </div>
      <div className="landing-body">
        <div className="stack" style={{ alignItems: 'center' }}>
          <span className="badge orange">{t('interactiveDemo')}</span>
          <h1>{t('landingTitle')}</h1>
          <p className="lead">{t('landingLead')}</p>
        </div>
        <div className="roles">
          {roles.map((r) => (
            <Link key={r.to} to={r.to} className={`role-card ${r.dark ? 'dark' : ''}`}>
              <div className="row">
                <Avatar text={L(r.who.initials)} size="lg" />
                <div className="grow">
                  <h2>{r.title}</h2>
                  <span className="muted">{t('signInAs', { name: L(r.who.name) })}</span>
                </div>
                <Arrow size={22} />
              </div>
              <p className="muted">{r.desc}</p>
              <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </Link>
          ))}
        </div>
        <div className="row wrap muted small" style={{ justifyContent: 'center', gap: 20 }}>
          <span className="row" style={{ gap: 6 }}><Monitor size={16} />{t('worksLaptop')}</span>
          <span className="row" style={{ gap: 6 }}><Smartphone size={16} />{t('worksPhone')}</span>
          <button className="btn ghost sm" onClick={() => actions.reset()}>{t('resetDemo')}</button>
        </div>
        <TrialForm />
      </div>
      <div className="landing-contact">
        <span className="landing-contact-title">{t('contactUs')}</span>
        <a href="mailto:fatmaelkhouly@zapwards.com" dir="ltr"><Mail size={16} aria-hidden="true" />fatmaelkhouly@zapwards.com</a>
        <a href="https://wa.me/201108141289" target="_blank" rel="noreferrer"><Phone size={16} aria-hidden="true" /><span dir="ltr">0110 814 1289</span><span className="muted">· {t('callOrWhatsapp')}</span></a>
      </div>
      <div className="landing-foot">{t('landingFoot')}<ZapwardsFooter /></div>
    </div>
  );
}
