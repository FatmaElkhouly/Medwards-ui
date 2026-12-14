// MedWards public home page, ported from the "MedWards Medical Sales Homepage" Figma Make file.
// Every "Start free demo" button opens the demo (/demo). English and Arabic share the demo's language setting.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store.jsx';
import TrialForm from '../../components/TrialForm.jsx';
import './home.css';

function Icon({ name, size = 20 }) {
  const icons = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    check: <path d="m5 12 5 5L20 7" />,
    clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
    headset: (<><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /></>),
    mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>),
    pin: (<><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z" /><path d="M12 7v6M9 10h6" /></>),
    users: (<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3.5 3.5 0 0 1 0 6M18.5 20a6 6 0 0 0-2.5-4.9" /></>),
    warning: (<><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 17h.01" /></>),
    whatsapp: (<><path d="m3.5 20.5 1.3-4.6A8.5 8.5 0 1 1 8.2 19.3Z" /><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.8-2-1-1 .9c-1-.4-2.2-1.6-2.6-2.6l.9-1-1-2Z" /></>),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

const WORKFLOW = [
  { n: '01', en: ['Weekly plan', "Reps plan next week's visits with a purpose for each. The manager approves."], ar: ['الخطة الأسبوعية', 'يخطط المندوبون لزيارات الأسبوع القادم بهدف واضح لكل زيارة، ثم يعتمدها المدير.'] },
  { n: '02', en: ['GPS-verified visit', 'The visit is confirmed on site, with time and location.'], ar: ['زيارة موثقة بالموقع', 'يتم تأكيد الزيارة في موقعها مع تسجيل الوقت والمكان.'] },
  { n: '03', en: ['Daily report', 'Contacts, products presented and next steps, searchable any time.'], ar: ['التقرير اليومي', 'جهات الاتصال والمنتجات المعروضة والخطوات التالية، متاحة للبحث في أي وقت.'] },
  { n: '04', en: ['Comments and tasks', 'Managers rate the visit, comment and assign follow-up tasks with due dates.'], ar: ['التعليقات والمهام', 'يقيّم المديرون الزيارة ويضيفون التعليقات ومهام المتابعة بمواعيد محددة.'] },
  { n: '05', en: ['Proposal', 'Sent proposals tracked by status: follow-up, closed or PO.'], ar: ['عرض السعر', 'تتبّع عروض الأسعار المرسلة حسب حالتها: متابعة أو مغلقة أو أمر شراء.'] },
  { n: '06', en: ['Purchase order', 'PO values update targets and calculate commissions for every level.'], ar: ['أمر الشراء', 'تُحدّث قيم أوامر الشراء المستهدفات وتحسب العمولات لكل مستوى.'] },
];

const ROLES = [
  { en: ['Sales reps', 'Log visits, write daily reports, plan the week and track their own targets.'], ar: ['مندوبو المبيعات', 'تسجيل الزيارات وكتابة التقارير اليومية وتخطيط الأسبوع ومتابعة المستهدفات.'] },
  { en: ['Unit managers', 'Approve plans, rate visits, assign tasks and enter PO values.'], ar: ['مديرو الوحدات', 'اعتماد الخطط وتقييم الزيارات وتوزيع المهام وإدخال قيم أوامر الشراء.'] },
  { en: ['Sales coordinators', 'Assign territories and hospitals, upload proposals and update their status.'], ar: ['منسقو المبيعات', 'توزيع المناطق والمستشفيات ورفع عروض الأسعار وتحديث حالتها.'] },
  { en: ['Branch managers', "See every unit's reports, proposals and performance across the branch."], ar: ['مديرو الفروع', 'متابعة تقارير وعروض وأداء كل وحدة على مستوى الفرع.'] },
  { en: ['Sales manager', 'A company-wide view of sales, proposals, performance and commissions.'], ar: ['مدير المبيعات', 'رؤية شاملة للمبيعات والعروض والأداء والعمولات على مستوى الشركة.'] },
];

function QuoteModal({ onClose, ar }) {
  const ref = useRef(null);
  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector('input')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab') return;
      const els = ref.current?.querySelectorAll('button:not([disabled]), input:not([tabindex="-1"]), select, textarea, a[href]');
      if (!els?.length) return;
      const first = els[0]; const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prevOverflow; prevFocus?.focus?.(); };
  }, [onClose]);
  return (
    <div className="mw-shade" onMouseDown={onClose}>
      <div ref={ref} className="mw-modal" role="dialog" aria-modal="true" aria-labelledby="mw-quote-title" onMouseDown={(e) => e.stopPropagation()}>
        <button className="mw-modal-close" onClick={onClose} aria-label={ar ? 'إغلاق' : 'Close'}><Icon name="close" /></button>
        <TrialForm source="home" titleId="mw-quote-title" />
      </div>
    </div>
  );
}

export default function Home() {
  const { lang, setLang } = useStore();
  const ar = lang === 'ar';
  const [menuOpen, setMenuOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);

  useEffect(() => {
    const prev = document.title;
    document.title = ar ? 'MedWards — إدارة المبيعات الطبية الميدانية' : 'MedWards — Medical field sales management by Zapwards';
    return () => { document.title = prev; };
  }, [ar]);

  const demoLabel = ar ? 'ابدأ العرض التجريبي المجاني' : 'Start free demo';
  const DemoButton = ({ children, arrow }) => (
    <Link className="mw-button" to="/demo" onClick={() => setMenuOpen(false)}>
      {children}{arrow && <Icon name="arrow" size={18} />}
    </Link>
  );

  const nav = ar
    ? [['#gps', 'توثيق GPS'], ['#workflow', 'سير العمل'], ['#dashboards', 'لوحات الأداء'], ['#extensions', 'الإضافات'], ['#contact', 'تواصل معنا']]
    : [['#gps', 'GPS verification'], ['#workflow', 'Workflow'], ['#dashboards', 'Dashboards'], ['#extensions', 'Extensions'], ['#contact', 'Contact']];
  const visits = ar
    ? [['مستشفى السلام', 'محمد علي · 10:42 ص', true], ['مستشفى دار الفؤاد', 'سارة مصطفى · 12:15 م', true], ['معهد ناصر', 'عمر خالد · 1:30 م', false]]
    : [['El Salam Hospital', 'Mohamed Ali · 10:42 AM', true], ['Dar Al Fouad Hospital', 'Sara Mostafa · 12:15 PM', true], ['Nasser Institute', 'Omar Khaled · 1:30 PM', false]];
  const gpsSteps = ar
    ? [['1', 'وصول المندوب وتسجيل الحضور', 'يختار المندوب المستشفى من منطقته المخصصة ويسجل الزيارة من هاتفه.'], ['2', 'مطابقة الموقع', 'يقارن MedWards موقع الهاتف بالموقع المسجل للمستشفى في قاعدة بياناتك.'], ['3', 'توثيق الزيارة وقفلها', 'تُحفظ الزيارة بوقتها ومكانها ولا يمكن تعديلها أو حذفها لاحقاً، لتظل بياناتك موثوقة.']]
    : [['1', 'Rep arrives and checks in', 'The rep picks the hospital from their assigned territory and logs the visit from their phone.'], ['2', 'Location is matched', "MedWards compares the phone's GPS position with the hospital's location in your database."], ['3', 'Visit is verified and locked', 'The visit is saved with its time and place. Reps cannot edit or delete it later, so your data stays trustworthy.']];

  return (
    <div className="mw">
      <header className="mw-hero" id="top">
        <div className="mw-container">
          <nav className="mw-navbar" aria-label={ar ? 'القائمة الرئيسية' : 'Main'}>
            <a className="mw-brand" href="#top">
              <span className="mw-brand-mark"><Icon name="pin" size={22} /></span>
              <span>
                <strong dir="ltr">Med<span>Wards</span></strong>
                <small>{ar ? 'من Zapwards' : 'by Zapwards'}</small>
              </span>
            </a>
            <div className={menuOpen ? 'mw-nav-links open' : 'mw-nav-links'}>
              {nav.map(([href, label]) => <a href={href} key={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
            </div>
            <button className="mw-lang" onClick={() => setLang(ar ? 'en' : 'ar')} aria-label={ar ? 'Switch to English' : 'التبديل إلى العربية'} lang={ar ? 'en' : 'ar'}>
              <Icon name="globe" size={16} /><span>{ar ? 'EN' : 'ع'}</span>
            </button>
            <DemoButton>{demoLabel}</DemoButton>
            <button className="mw-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={ar ? 'فتح القائمة' : 'Toggle navigation'} aria-expanded={menuOpen}>
              <Icon name="menu" />
            </button>
          </nav>
        </div>
        <div className="mw-hero-layout">
          <div className="mw-hero-copy">
            <span className="mw-hero-kicker">{ar ? 'إدارة المبيعات الطبية الميدانية' : 'Medical field sales management'}</span>
            <h1>
              {ar
                ? <>كل عمليات مبيعاتك الطبية في <span className="mw-nowrap">مكان واحد</span></>
                : <>All your medical sales workflows in <span className="mw-nowrap">1 place</span></>}
            </h1>
            <p>
              {ar
                ? 'من زيارة المستشفى إلى أمر الشراء. الزيارات والتقارير اليومية والخطط الأسبوعية والعروض والمهام والعمولات، في نظام واحد مصمم لفرق المبيعات الطبية.'
                : 'From the hospital visit to the purchase order. Visits, daily reports, weekly plans, proposals, tasks and commissions, in one system built for medical sales teams.'}
            </p>
            <div className="mw-hero-buttons">
              <DemoButton arrow>{demoLabel}</DemoButton>
              <button type="button" className="mw-button mw-button-secondary" onClick={() => setQuoteOpen(true)}>{ar ? 'اطلب عرض سعر' : 'Request a quotation'}</button>
            </div>
            <div className="mw-hero-checks">
              {(ar ? ['زيارات موثقة بالموقع', 'لوحات أداء تلقائية', 'المهام والمتابعات'] : ['GPS-verified visits', 'Automatic dashboards', 'Tasks and follow-ups'])
                .map((item) => <span key={item}><Icon name="check" size={16} />{item}</span>)}
            </div>
          </div>
          <div className="mw-hero-image">
            <img src="/home/hero-rep.jpg" width="1672" height="941"
              alt={ar ? 'مندوب MedWards أمام مستشفى يوثق زيارة بالموقع' : 'A MedWards sales representative outside a hospital checking a GPS-verified visit'} />
          </div>
        </div>
      </header>

      <div className="mw-strip">
        <div className="mw-container">
          <strong>{ar ? 'نظام واحد بدلاً من:' : 'One system instead of:'}</strong>
          {(ar
            ? ['تقارير واتساب اليومية', 'Google Sheets وExcel', 'سجلات الزيارات اليدوية', 'حساب المستهدفات يدوياً', 'قوائم مستشفيات منفصلة']
            : ['WhatsApp daily reports', 'Google Sheets and Excel', 'Manual visit records', 'Hand-calculated targets', 'Disconnected hospital lists']
          ).map((item) => <span key={item}>{item}</span>)}
        </div>
      </div>

      <main>
        <section className="mw-gps" id="gps">
          <div className="mw-container mw-stack">
            <div className="mw-gps-top">
              <div className="mw-copy">
                <span className="mw-outline-kicker">{ar ? 'ميزتنا الأساسية · توثيق الزيارات بنظام GPS' : 'Our core feature · GPS visit verification'}</span>
                <h2>{ar ? 'تأكد أن كل زيارة للمستشفى قد تمت فعلاً' : 'Know every hospital visit actually happened'}</h2>
                <p>
                  {ar
                    ? 'متابعة زيارات المبيعات الخارجية هي أصعب جزء في إدارة فريق المبيعات الطبية. لا يمكن التحقق من زيارة مكتوبة في واتساب أو جدول بيانات، فيبقى المدير غير متأكد من المستشفيات التي تمت زيارتها فعلاً.'
                    : 'Tracking outdoor sales visits is the hardest part of managing a medical sales team. A visit typed into WhatsApp or a spreadsheet cannot be checked, so managers are left guessing which hospitals were really visited.'}
                </p>
                <p className="mw-strong">
                  {ar
                    ? 'يتحقق MedWards من موقع المندوب عبر GPS ومطابقته بموقع المستشفى عند تسجيل الزيارة. تُختم كل زيارة موثقة بالوقت والمكان ولا يمكن تعديلها بعد ذلك.'
                    : "MedWards checks the rep's GPS location against the hospital when they log the visit. Every verified visit is stamped with time and place, and cannot be edited afterwards."}
                </p>
                <DemoButton>{ar ? 'شاهدها في العرض التجريبي المجاني' : 'See it in the free demo'}</DemoButton>
              </div>
              <div className="mw-visit-card">
                <div className="mw-card-heading">
                  <strong>{ar ? 'زيارات اليوم' : "Today's visits"}</strong>
                  <span>{ar ? 'بيانات تجريبية' : 'Sample data'}</span>
                </div>
                {visits.map(([name, detail, verified]) => (
                  <div className="mw-visit-row" key={name}>
                    <div><strong>{name}</strong><span>{detail}</span></div>
                    <span className={verified ? 'mw-status mw-verified' : 'mw-status mw-mismatch'}>
                      <Icon name={verified ? 'check' : 'warning'} size={14} />
                      {verified ? (ar ? 'موثقة' : 'Verified') : (ar ? 'الموقع غير مطابق' : 'Location mismatch')}
                    </span>
                  </div>
                ))}
                <small>{ar ? 'يرى المديرون الزيارات المؤكدة في الموقع والزيارات التي تحتاج إلى مراجعة.' : 'Managers see which visits were confirmed on site and which need a second look.'}</small>
              </div>
            </div>
            <div className="mw-gps-steps">
              {gpsSteps.map(([n, title, text]) => (
                <article key={n}><span>{n}</span><h3>{title}</h3><p>{text}</p></article>
              ))}
            </div>
          </div>
        </section>

        <section className="mw-white" id="workflow">
          <div className="mw-container mw-stack">
            <div className="mw-heading">
              <span className="mw-kicker">{ar ? 'من الزيارة إلى أمر الشراء' : 'From the visit to the PO'}</span>
              <h2>{ar ? 'كل خطوة في دورة المبيعات الطبية، مترابطة' : 'Every step of the medical sales cycle, connected'}</h2>
              <p>
                {ar
                  ? 'لا مزيد من التنقل بين المحادثات والجداول والمكالمات. كل خطوة تغذي التالية، ولا تضيع المعلومات عند انضمام مندوب أو مغادرته.'
                  : 'No more jumping between chats, sheets and calls. Each step feeds the next, and nothing gets lost when a rep joins or leaves.'}
              </p>
            </div>
            <div className="mw-workflow">
              {WORKFLOW.map((item, i) => {
                const [title, text] = item[lang] || item.en;
                return <article className={i === WORKFLOW.length - 1 ? 'mw-final' : ''} key={item.n}><span>{item.n}</span><h3>{title}</h3><p>{text}</p></article>;
              })}
            </div>
          </div>
        </section>

        <section className="mw-tint" id="dashboards">
          <div className="mw-container mw-dashboard">
            <div className="mw-heading">
              <span className="mw-kicker">{ar ? 'بدون تحليل يدوي' : 'No manual analysis'}</span>
              <h2>{ar ? 'لوحات أداء المبيعات التلقائية' : 'Automatic sales performance dashboards'}</h2>
              <p>
                {ar
                  ? 'تُحسب الزيارات المؤهلة والخطط الأسبوعية والمستهدفات والمهام تلقائياً أثناء عمل فريقك. يحصل كل مندوب ووحدة وفرع على رؤيته المباشرة.'
                  : 'Qualified visits, weekly plans, targets and tasks are calculated for you as your team works. Each rep, unit and branch gets its own live view.'}
              </p>
              <ul>
                {(ar
                  ? ['الزيارات المؤهلة مقابل المفقودة', 'اعتماد الخطط الأسبوعية', 'تحقيق المستهدف', 'المهام المعلقة والمنجزة', 'أفضل المندوبين أداءً', 'تغطية المستشفيات']
                  : ['Qualified vs lost visits', 'Weekly plan approvals', 'Target achievement', 'Pending and done tasks', 'Top-performing reps', 'Hospital coverage']
                ).map((item) => <li key={item}><i />{item}</li>)}
              </ul>
            </div>
            <div className="mw-dash-card">
              <div className="mw-card-heading">
                <strong>{ar ? 'الأداء · هذا الشهر' : 'Performance · This month'}</strong>
                <span>{ar ? 'بيانات تجريبية' : 'Sample data'}</span>
              </div>
              <div className="mw-metrics">
                {(ar
                  ? [['إجمالي الزيارات', '128'], ['المستشفيات التي تمت زيارتها', '64'], ['تحقيق المستهدف', '72%'], ['المهام المعلقة', '23']]
                  : [['Total visits', '128'], ['Hospitals visited', '64'], ['Target achieved', '72%'], ['Pending tasks', '23']]
                ).map(([label, value], i) => <div key={label}><span>{label}</span><strong className={i === 2 ? 'mw-blue' : ''}>{value}</strong></div>)}
              </div>
              <div className="mw-charts">
                <div className="mw-chart">
                  <strong>{ar ? 'الزيارات أسبوعياً' : 'Visits per week'}</strong>
                  <div className="mw-bars" role="img" aria-label={ar ? 'رسم بياني للزيارات أسبوعياً يرتفع من الأسبوع الأول إلى الرابع' : 'Bar chart of visits per week, rising from week 1 to week 4'}>
                    {[52, 78, 70, 112].map((h, i) => <span key={h} style={{ height: h }}><i>{ar ? `أ${i + 1}` : `W${i + 1}`}</i></span>)}
                  </div>
                </div>
                <div className="mw-chart mw-reps">
                  <strong>{ar ? 'أفضل المندوبين حسب تحقيق المستهدف' : 'Top reps by target achieved'}</strong>
                  {(ar ? [['محمد علي', 91], ['سارة مصطفى', 84], ['أحمد يحيى', 67]] : [['Mohamed Ali', 91], ['Sara Mostafa', 84], ['Ahmed Yehia', 67]])
                    .map(([name, v]) => (
                      <div className="mw-rep-bar" key={name}>
                        <p><span>{name}</span><b>{v}%</b></p>
                        <div><i style={{ width: `${v}%` }} /></div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mw-white">
          <div className="mw-container mw-stack mw-compact">
            <div className="mw-heading">
              <span className="mw-kicker">{ar ? 'مصمم لكل هيكل فريق المبيعات' : 'Built for your whole sales structure'}</span>
              <h2>{ar ? 'الرؤية المناسبة لكل دور' : 'The right view for every role'}</h2>
            </div>
            <div className="mw-roles">
              {ROLES.map((item) => {
                const [title, text] = item[lang] || item.en;
                return <article key={title}><h3>{title}</h3><p>{text}</p></article>;
              })}
            </div>
          </div>
        </section>

        <section className="mw-tint" id="extensions">
          <div className="mw-container mw-extensions">
            <div className="mw-heading">
              <span className="mw-kicker">{ar ? 'الإضافات والتخصيص' : 'Extensions and customization'}</span>
              <h2>{ar ? 'تحتاج المزيد؟ أضف امتداداتك الخاصة' : 'Need more? Add your own extensions'}</h2>
              <p>
                {ar
                  ? 'تم تطوير MedWards بواسطة Zapwards، وهي شركة برمجيات مخصصة. يمكننا توسيع النظام بالوحدات التي تحتاجها شركتك أو تخصيص أي سير عمل ليتوافق مع طريقة عمل فريقك.'
                  : 'MedWards is built by Zapwards, a custom software company. We can extend it with the modules your company needs, or tailor any workflow to how your team already works.'}
              </p>
            </div>
            <div className="mw-tags">
              {(ar ? ['نظام الموارد البشرية', 'ERP', 'المحاسبة', 'المخزون', 'تقارير مخصصة'] : ['HR system', 'ERP', 'Accounting', 'Inventory', 'Custom reports'])
                .map((item) => <span key={item}>{item}</span>)}
              <span className="mw-custom">{ar ? '+ وحدتك المخصصة' : '+ Your custom module'}</span>
            </div>
          </div>
        </section>

        <section className="mw-white" aria-labelledby="mw-support-title">
          <div className="mw-container mw-support-wrap">
            <div className="mw-support-hero">
              <img src="/home/support.jpg" width="1536" height="1024" loading="lazy"
                alt={ar ? 'موظفة دعم فني بسماعة رأس، مع رسالة: دعم فني 24/7، فريق متخصص موجود دائماً لمساعدتك' : 'A dedicated support specialist with a headset. 24/7 technical support, always here to help.'} />
              <div className="mw-support-text">
                <span>{ar ? 'دعم ما بعد البيع' : 'After-sales support'}</span>
                <h2 id="mw-support-title">{ar ? 'قلق من الدعم بعد الشراء؟ نحن معك على مدار الساعة' : 'Worried about support after you buy? We stay with you, 24/7'}</h2>
                <p>
                  {ar
                    ? 'شراء البرمجيات سهل، لكن الحصول على المساعدة عند الحاجة هو الأهم. فريق ما بعد البيع متاح على مدار الساعة حتى لا تتوقف عمليات المبيعات لديك.'
                    : 'Buying software is easy. Getting help when you need it is what matters. Our after-sales team is available around the clock, so your sales operation never stops.'}
                </p>
                <a href="#contact">{ar ? 'تحدث مع فريقنا' : 'Talk to our team'} <Icon name="arrow" size={20} /></a>
              </div>
            </div>
            <div className="mw-support-cards">
              {(ar
                ? [['clock', 'دعم ما بعد البيع 24/7', 'تواصل معنا في أي ساعة وأي يوم. يتم التعامل مع المشكلات فوراً دون انتظار.'],
                  ['headset', 'الفريق الذي طوّر النظام هو من يدعمك', 'تتحدث مع مهندسي Zapwards الذين يعرفون إعداداتك، وليس مركز دعم خارجي.'],
                  ['users', 'نقوم بتدريب فريقك', 'ندرّب المندوبين والمنسقين والمديرين ليكون الجميع جاهزاً من اليوم الأول.']]
                : [['clock', '24/7 after-sales support', 'Reach us any hour, any day. Problems get handled, not queued until Monday.'],
                  ['headset', 'The team that built it supports it', 'You talk to Zapwards engineers who know your setup, not an outsourced help desk.'],
                  ['users', 'Your team gets onboarded', 'We train your reps, coordinators and managers so everyone is comfortable from day one.']]
              ).map(([icon, title, text]) => (
                <article key={title}>
                  <span><Icon name={icon} size={22} /></span>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="mw-footer" id="contact">
        <div className="mw-container mw-contact">
          <div>
            <h2>{ar ? 'جرّب MedWards أو احصل على عرض سعر' : 'Try MedWards, or get your quotation'}</h2>
            <p>
              {ar
                ? 'افتح العرض التجريبي المجاني لاستكشاف النظام بنفسك، أو تحدث مع فريق المبيعات للحصول على عرض سعر يناسب حجم فريقك واحتياجاتك.'
                : 'Open the free demo to explore the system yourself, or talk to our sales team for a quotation tailored to your team size and needs.'}
            </p>
            <DemoButton arrow>{demoLabel}</DemoButton>
          </div>
          <div className="mw-contact-card">
            <h3>{ar ? 'تواصل معنا للحصول على عرض سعر' : 'Contact us for a quotation'}</h3>
            <a href="mailto:fatmaelkhouly@zapwards.com"><Icon name="mail" size={22} /><strong>fatmaelkhouly@zapwards.com</strong></a>
            <a href="https://wa.me/201108141289" target="_blank" rel="noreferrer">
              <Icon name="whatsapp" size={22} />
              <span><strong>0110 814 1289</strong><small>{ar ? 'اتصال أو واتساب' : 'Call or WhatsApp'}</small></span>
            </a>
          </div>
        </div>
        <div className="mw-footer-bottom">
          <div className="mw-container">
            <span>{ar ? 'MedWards · نظام إدارة المبيعات الطبية الميدانية من Zapwards' : 'MedWards · Medical field sales management system by Zapwards'}</span>
            <a href="https://zapwards.com" target="_blank" rel="noreferrer">zapwards.com</a>
          </div>
        </div>
      </footer>
      {quoteOpen && <QuoteModal ar={ar} onClose={() => setQuoteOpen(false)} />}
    </div>
  );
}
