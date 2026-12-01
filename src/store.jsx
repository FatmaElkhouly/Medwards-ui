import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { seed, areas, governorates, users, COMMISSION_RATE, iso, today, addDays } from './data.js';
import { dict } from './i18n.js';

const KEY = 'medwards-demo-v4';
const LANG_KEY = 'medwards-demo-lang';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 4) return parsed;
    }
  } catch { /* storage unavailable */ }
  return seed();
}
function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* ignore */ }
}
const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [data, setData] = useState(load);
  const [lang, setLangState] = useState(() => {
    try { return localStorage.getItem(LANG_KEY) || 'en'; } catch { return 'en'; }
  });
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  useEffect(() => { save(data); }, [data]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* ignore */ }
  }, [lang]);

  const update = useCallback((fn) => setData((d) => { const n = structuredClone(d); fn(n); return n; }), []);

  const t = useCallback((key, vars) => {
    const entry = (vars && Number(vars.n) === 1 && dict[`${key}_one`]) || dict[key];
    let s = entry ? (entry[lang] ?? entry.en) : key;
    if (!entry && import.meta.env.DEV) console.warn('[i18n] missing key', key);
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
    return s;
  }, [lang]);
  const L = useCallback((v) => (v == null ? '' : typeof v === 'string' ? v : v[lang] || v.en || ''), [lang]);

  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const value = useMemo(() => {
    const locale = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
    const fmtDate = (d, opts = { day: 'numeric', month: 'short' }) => {
      if (!d) return '';
      const [y, m, dd] = d.split('-').map(Number);
      return new Intl.DateTimeFormat(locale, opts).format(new Date(y, m - 1, dd));
    };
    const fmtNum = (n) => new Intl.NumberFormat(locale).format(n);
    const fmtMoney = (n) => `${t('egp')} ${fmtNum(Math.round(n))}`;
    const fmtTime = (hhmm) => {
      if (!hhmm) return '';
      const [h, m] = hhmm.split(':').map(Number);
      return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, h, m));
    };
    const todayIso = iso(today());
    const relDay = (d) => {
      const diff = Math.round((Date.parse(d) - Date.parse(todayIso)) / 86400000);
      if (diff === 0) return t('today');
      if (diff === -1) return t('yesterday');
      if (diff === 1) return t('tomorrow');
      return fmtDate(d);
    };

    const rep = (id) => data.reps.find((r) => r.id === id);
    const hosp = (id) => data.hospitals.find((h) => h.id === id);
    const area = (id) => areas.find((a) => a.id === id);
    const gov = (id) => governorates.find((g) => g.id === id);
    const hospPlace = (h) => { const a = area(h.area); return `${L(gov(a.gov).name)} › ${L(a.name)}`; };
    const coordinator = users.coordinator;
    const personName = (by) => (by === 'coord' ? L(coordinator.name) : by === 'manager' ? t('managerName') : L(rep(by)?.name));

    const commissionFor = (repId, year) => data.proposals
      .filter((p) => p.rep === repId && p.status === 'po' && p.poValue && p.poDate && p.poDate.startsWith(String(year)))
      .sort((a, b) => b.poDate.localeCompare(a.poDate));

    // Live KPIs: seeded numbers plus whatever was done in this demo session.
    const repStats = (repId) => {
      const r = rep(repId);
      const extra = data.reports.filter((x) => x.rep === repId && x.demo).length;
      const s = r.stats;
      const pending = data.tasks.filter((x) => x.rep === repId && !x.done).length;
      const done = data.tasks.filter((x) => x.rep === repId && x.done).length + (repId === 'r1' ? 7 : 5);
      return {
        ...s,
        visitsWeek: s.visitsWeek + extra,
        visitsMonth: s.visitsMonth + extra,
        weekly: [...s.weekly.slice(0, 3), s.weekly[3] + extra],
        success: Math.round((s.qualified / (s.qualified + s.lost)) * 100),
        pending,
        done,
      };
    };

    const actions = {
      reset() { setData(seed()); notify(t('toastReset')); },
      setCheckin(c) { update((d) => { d.checkin = c; }); },
      addReport(r) {
        update((d) => {
          d.reports.unshift({ id: uid('rp'), status: 'awaiting', comments: [], demo: true, ...r });
          d.checkin = null;
          const h = d.hospitals.find((x) => x.id === r.hospital);
          if (h) h.lastVisit = 0;
          d.notifications.unshift({ id: uid('n'), to: 'c1', type: 'report', text: { en: `${rep(r.rep).name.en} submitted a report`, ar: `أرسل ${rep(r.rep).name.ar} تقريراً` }, sub: h.name, at: todayIso, read: false, link: '/coordinator/reports' });
        });
      },
      addComment(reportId, text, by) {
        update((d) => {
          const r = d.reports.find((x) => x.id === reportId);
          r.comments.push({ id: uid('cm'), by, role: by, name: by === 'coord' ? coordinator.name : null, at: todayIso, text });
          if (by === 'coord') {
            const h = d.hospitals.find((x) => x.id === r.hospital);
            d.notifications.unshift({ id: uid('n'), to: r.rep, type: 'comment', text: { en: `Nour Adel commented: "${text}"`, ar: `علّقت نور عادل: "${text}"` }, sub: h.name, at: todayIso, read: false, link: '/rep/reports' });
          }
        });
      },
      setProposalStatus(id, status) { update((d) => { d.proposals.find((p) => p.id === id).status = status; }); },
      addProposal(p) {
        update((d) => {
          d.proposals.unshift({ id: uid('p'), status: 'followup', poValue: null, poDate: null, ...p });
          const h = d.hospitals.find((x) => x.id === p.hospital);
          d.notifications.unshift({ id: uid('n'), to: p.rep, type: 'proposal', text: { en: `New proposal uploaded: ${p.title}`, ar: `تم رفع عرض سعر جديد: ${p.title}` }, sub: h.name, at: todayIso, read: false, link: '/rep/proposals' });
        });
      },
      toggleTask(id) { update((d) => { const x = d.tasks.find((k) => k.id === id); x.done = !x.done; x.doneOn = x.done ? todayIso : null; }); },
      addTask(task) {
        update((d) => {
          d.tasks.unshift({ id: uid('t'), done: false, assignedOn: todayIso, by: 'coord', ...task });
          d.notifications.unshift({ id: uid('n'), to: task.rep, type: 'task', text: { en: `New task: ${task.title}`, ar: `مهمة جديدة: ${task.title}` }, sub: { en: 'From Nour Adel', ar: 'من نور عادل' }, at: todayIso, read: false, link: '/rep/tasks' });
        });
      },
      addContact(hospitalId, contact) { update((d) => { d.hospitals.find((h) => h.id === hospitalId).contacts.push({ id: uid('k'), ...contact }); }); },
      addHospital(h) { update((d) => { d.hospitals.unshift({ id: uid('h'), rep: null, priority: false, photo: false, lastVisit: null, geo: null, contacts: [], ...h }); }); },
      setGeo(hospitalId, geo) { update((d) => { d.hospitals.find((h) => h.id === hospitalId).geo = geo; }); },
      setPhoto(hospitalId) { update((d) => { d.hospitals.find((h) => h.id === hospitalId).photo = true; }); },
      togglePriority(hospitalId) { update((d) => { const h = d.hospitals.find((x) => x.id === hospitalId); h.priority = !h.priority; }); },
      saveAssignment(repId, areaIds, hospitalIds, scopeAreaIds) {
        update((d) => {
          const r = d.reps.find((x) => x.id === repId);
          r.areas = areaIds;
          for (const h of d.hospitals) {
            if (!scopeAreaIds.includes(h.area)) continue;
            if (hospitalIds.includes(h.id)) h.rep = repId;
            else if (h.rep === repId) h.rep = null;
          }
        });
      },
      planAdd(repId, week, visit) {
        update((d) => {
          d.plans[repId] ||= {};
          d.plans[repId][week] ||= { status: 'draft', visits: [] };
          const p = d.plans[repId][week];
          p.visits.push({ id: uid('v'), ...visit });
          if (p.status !== 'draft') p.status = 'draft';
        });
      },
      planRemove(repId, week, visitId) { update((d) => { const p = d.plans[repId][week]; p.visits = p.visits.filter((v) => v.id !== visitId); p.status = 'draft'; }); },
      planPurpose(repId, week, visitId, purpose) { update((d) => { const v = d.plans[repId][week].visits.find((x) => x.id === visitId); v.purpose = purpose; }); },
      planSend(repId, week) {
        update((d) => {
          const p = d.plans[repId][week]; p.status = 'pending'; p.sentOn = todayIso;
          d.notifications.unshift({ id: uid('n'), to: 'c1', type: 'plan', text: { en: `${rep(repId).name.en} sent a weekly plan for approval`, ar: `أرسل ${rep(repId).name.ar} خطة أسبوعية للاعتماد` }, sub: { en: `${p.visits.length} visits`, ar: `${p.visits.length} زيارات` }, at: todayIso, read: false, link: '/coordinator/plans' });
        });
      },
      readAll(to) { update((d) => { d.notifications.forEach((n) => { if (n.to === to) n.read = true; }); }); },
      readOne(id) { update((d) => { const n = d.notifications.find((x) => x.id === id); if (n) n.read = true; }); },
    };

    return {
      data, lang, setLang: setLangState, t, L, notify, toast,
      fmtDate, fmtNum, fmtMoney, fmtTime, relDay, todayIso, addDays,
      rep, hosp, area, gov, hospPlace, personName, coordinator, repStats, commissionFor,
      COMMISSION_RATE, actions,
    };
  }, [data, lang, t, L, notify, toast, update]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
