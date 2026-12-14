import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { seed, areas, governorates, users, COMMISSION_RATE, TARGETS, iso, today, addDays, off } from './data.js';
import { dict } from './i18n.js';
import { gmSeed, gmT } from './gm.js';
import { gmTasksSeed } from './data.js';

export const GM_PERSON = { id: 'g1', name: { en: 'Hany Mostafa', ar: 'هاني مصطفى' }, initials: { en: 'HM', ar: 'هم' } };

const KEY = 'medwards-demo-v5';
const LANG_KEY = 'medwards-demo-lang';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 5) return { ...parsed, gm: parsed.gm || gmSeed(), gmTasks: parsed.gmTasks || gmTasksSeed() };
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
    const manager = users.manager;
    const personName = (by) => (by === 'coord' ? L(coordinator.name) : by === 'manager' ? L(manager.name) : by === 'general' ? L(GM_PERSON.name) : L(rep(by)?.name));
    const since30 = off(-30);
    /** Purchase orders recorded in the last 30 days (the "this month" period for targets). */
    const recentPos = (repId) => data.proposals.filter((p) => p.status === 'po' && p.poDate && p.poDate >= since30 && (!repId || p.rep === repId));
    const salesOf = (repId) => recentPos(repId).reduce((a, p) => a + (p.poValue || 0), 0);
    const targetOf = (repId) => TARGETS[repId] || 400000;
    const unitTarget = Object.values(TARGETS).reduce((a, v) => a + v, 0);

    const commissionFor = (repId, year) => data.proposals
      .filter((p) => p.rep === repId && p.status === 'po' && p.poValue && p.poDate && p.poDate.startsWith(String(year)))
      .sort((a, b) => b.poDate.localeCompare(a.poDate));

    // Live KPIs: seeded numbers plus whatever was done in this demo session.
    const repStats = (repId) => {
      const r = rep(repId);
      const extra = data.reports.filter((x) => x.rep === repId && x.demo).length;
      const s = r.stats;
      const ev = data.evalDelta?.[repId] || { q: 0, l: 0 };
      const qualified = s.qualified + ev.q;
      const lost = s.lost + ev.l;
      const sales = salesOf(repId);
      const pending = data.tasks.filter((x) => x.rep === repId && !x.done).length;
      const done = data.tasks.filter((x) => x.rep === repId && x.done).length + (repId === 'r1' ? 7 : 5);
      return {
        ...s,
        visitsWeek: s.visitsWeek + extra,
        visitsMonth: s.visitsMonth + extra,
        weekly: [...s.weekly.slice(0, 3), s.weekly[3] + extra],
        qualified, lost,
        success: Math.round((qualified / (qualified + lost)) * 100),
        sales, monthlyTarget: targetOf(repId),
        target: Math.round((sales / targetOf(repId)) * 100),
        pos: recentPos(repId).filter((p) => p.poValue).length,
        pending,
        done,
      };
    };

    const push = (d, n) => d.notifications.unshift({ id: uid('n'), at: todayIso, read: false, ...n });
    const actions = {
      reset() { setData(seed()); notify(t('toastReset')); },
      gmSaveUnit({ id, name, branch, managerId, coordId, repIds }) {
        const isNew = !id;
        update((d) => {
          const g = d.gm;
          let uid2 = id;
          if (isNew) {
            const n = g.units.length + 1;
            uid2 = `u${Date.now().toString(36)}`;
            g.units.push({ id: uid2, code: `U-${String(n).padStart(2, '0')}`, branch, name });
          } else {
            const unitRow = g.units.find((x) => x.id === id);
            unitRow.name = name; unitRow.branch = branch;
          }
          for (const [role, pick] of [['manager', managerId], ['coordinator', coordId]]) {
            g.users.forEach((x) => { if (x.role === role && x.unit === uid2 && x.id !== pick) x.unit = null; });
            const chosen = g.users.find((x) => x.id === pick);
            if (chosen) chosen.unit = uid2;
          }
          g.users.forEach((x) => {
            if (x.role !== 'rep') return;
            if (repIds.includes(x.id)) x.unit = uid2;
            else if (x.unit === uid2) x.unit = null;
          });
        });
        notify(gmT(lang, isNew ? 'addedUnit' : 'savedUnit'));
      },
      gmAddUser(rec) {
        update((d) => { d.gm.users.push({ id: `x${Date.now().toString(36)}`, ...rec }); });
        notify(gmT(lang, 'addedUser'));
      },
      gmSetUser(id, patch) {
        update((d) => { Object.assign(d.gm.users.find((x) => x.id === id), patch); });
        notify(gmT(lang, 'savedUser'));
      },
      gmSetPerm(module, role, level) {
        update((d) => { d.gm.perms[module][role] = level; });
        notify(gmT(lang, 'savedPerm'));
      },
      setCheckin(c) { update((d) => { d.checkin = c; }); },
      addReport(r) {
        update((d) => {
          d.reports.unshift({ id: uid('rp'), status: 'awaiting', comments: [], demo: true, ...r });
          d.checkin = null;
          const h = d.hospitals.find((x) => x.id === r.hospital);
          if (h) h.lastVisit = 0;
          const txt = { en: `${rep(r.rep).name.en} submitted a report`, ar: `أرسل ${rep(r.rep).name.ar} تقريراً` };
          push(d, { to: 'c1', type: 'report', text: txt, sub: h.name, link: '/coordinator/reports' });
          push(d, { to: 'm1', type: 'report', text: { en: `${txt.en} to evaluate`, ar: `${txt.ar} بانتظار التقييم` }, sub: h.name, link: '/manager/reports' });
        });
      },
      addComment(reportId, text, by) {
        update((d) => {
          const r = d.reports.find((x) => x.id === reportId);
          const who = by === 'coord' ? coordinator : by === 'general' ? GM_PERSON : manager;
          r.comments.push({ id: uid('cm'), by, role: by, name: who.name, at: todayIso, text });
          const h = d.hospitals.find((x) => x.id === r.hospital);
          push(d, { to: r.rep, type: 'comment', text: { en: `${who.name.en} commented: "${text}"`, ar: `علّق ${who.name.ar}: "${text}"` }, sub: h.name, link: '/rep/reports' });
        });
      },
      setProposalStatus(id, status) {
        update((d) => {
          const p = d.proposals.find((x) => x.id === id);
          p.status = status;
          if (status === 'po' && !p.poNumber) {
            p.poDate = todayIso;
            p.poNumber = `PO-${todayIso.slice(2, 4)}${todayIso.slice(5, 7)}-${String(100 + d.proposals.filter((x) => x.poNumber).length).padStart(3, '0')}`;
            push(d, { to: 'c1', type: 'proposal', text: { en: `PO received: ${p.title.en || p.title} · add the PO value`, ar: `تم استلام أمر شراء: ${p.title.ar || p.title} · أدخل القيمة` }, sub: d.hospitals.find((h) => h.id === p.hospital).name, link: '/coordinator/proposals?status=po' });
          }
        });
      },
      recordPo(id, { value, date, file }) {
        update((d) => {
          const p = d.proposals.find((x) => x.id === id);
          p.poValue = value; p.poDate = date || p.poDate || todayIso; if (file) p.poFile = file; p.poFile ||= `${p.poNumber}.pdf`;
          const h = d.hospitals.find((x) => x.id === p.hospital);
          push(d, { to: p.rep, type: 'proposal', text: { en: `PO value recorded: EGP ${value.toLocaleString('en')}`, ar: `تم تسجيل قيمة أمر الشراء: ${value.toLocaleString('en')} ج.م` }, sub: h.name, link: '/rep/commissions' });
          push(d, { to: 'm1', type: 'proposal', text: { en: `PO value recorded for ${rep(p.rep).name.en}: EGP ${value.toLocaleString('en')}`, ar: `تم تسجيل قيمة أمر شراء لـ ${rep(p.rep).name.ar}: ${value.toLocaleString('en')} ج.م` }, sub: h.name, link: '/manager/purchase-orders' });
        });
      },
      evaluate(reportId, status) {
        update((d) => {
          const r = d.reports.find((x) => x.id === reportId);
          if (r.status === status) return;
          d.evalDelta ||= {};
          const e = (d.evalDelta[r.rep] ||= { q: 0, l: 0 });
          if (r.status === 'qualified') e.q -= 1; if (r.status === 'lost') e.l -= 1;
          if (status === 'qualified') e.q += 1; if (status === 'lost') e.l += 1;
          r.status = status;
          const h = d.hospitals.find((x) => x.id === r.hospital);
          push(d, { to: r.rep, type: 'eval', text: status === 'qualified' ? { en: 'Visit evaluated: qualified', ar: 'تقييم الزيارة: ناجحة' } : { en: 'Visit evaluated: lost', ar: 'تقييم الزيارة: غير ناجحة' }, sub: h.name, link: '/rep/reports' });
        });
      },
      addProposal(p) {
        update((d) => {
          d.proposals.unshift({ id: uid('p'), status: 'followup', poValue: null, poDate: null, ...p });
          const h = d.hospitals.find((x) => x.id === p.hospital);
          d.notifications.unshift({ id: uid('n'), to: p.rep, type: 'proposal', text: { en: `New proposal uploaded: ${p.title}`, ar: `تم رفع عرض سعر جديد: ${p.title}` }, sub: h.name, at: todayIso, read: false, link: '/rep/proposals' });
        });
      },
      // General manager gives a task to anyone in the company. Demo users (the Cardiology Unit) get it in their own portal.
      gmAssignTask({ to, unit, title, due, notes }) {
        update((d) => {
          const id = uid('gt');
          const task = { id, to, unit, title: { en: title, ar: title }, due, notes, assignedOn: todayIso, done: false };
          if (d.reps.some((r) => r.id === to)) {
            const tid = uid('t');
            d.tasks.unshift({ id: tid, rep: to, title, hospital: null, due, notes, by: 'general', done: false, assignedOn: todayIso });
            task.liveTaskId = tid;
          }
          d.gmTasks.unshift(task);
          const link = { c1: '/coordinator/tasks', m1: '/manager/tasks' }[to] || '/rep/tasks';
          if (['c1', 'm1'].includes(to) || d.reps.some((r) => r.id === to)) {
            push(d, { to, type: 'task', text: { en: `New task: ${title}`, ar: `مهمة جديدة: ${title}` }, sub: { en: `From ${GM_PERSON.name.en}`, ar: `من ${GM_PERSON.name.ar}` }, link });
          }
        });
      },
      // General manager comment on a sample report from another unit (kept apart from the live reports).
      gmComment(reportId, text) {
        update((d) => {
          d.gmComments ||= {};
          (d.gmComments[reportId] ||= []).push({ id: uid('cm'), by: 'general', role: 'general', name: GM_PERSON.name, at: todayIso, text });
        });
      },
      gmTaskToggle(id) {
        update((d) => {
          const x = d.gmTasks.find((k) => k.id === id); if (!x) return;
          x.done = !x.done; x.doneOn = x.done ? todayIso : null;
          if (x.liveTaskId) { const lt = d.tasks.find((k) => k.id === x.liveTaskId); if (lt) { lt.done = x.done; lt.doneOn = x.doneOn; } }
        });
      },
      toggleTask(id) { update((d) => { const x = d.tasks.find((k) => k.id === id); x.done = !x.done; x.doneOn = x.done ? todayIso : null; const g = d.gmTasks?.find((k) => k.liveTaskId === id); if (g) { g.done = x.done; g.doneOn = x.doneOn; } }); },
      addTask(task, by = 'coord') {
        update((d) => {
          d.tasks.unshift({ id: uid('t'), done: false, assignedOn: todayIso, by, ...task });
          const who = by === 'coord' ? coordinator : manager;
          push(d, { to: task.rep, type: 'task', text: { en: `New task: ${task.title}`, ar: `مهمة جديدة: ${task.title}` }, sub: { en: `From ${who.name.en}`, ar: `من ${who.name.ar}` }, link: '/rep/tasks' });
        });
      },
      setUserPhoto(userId, dataUrl) { update((d) => { d.photos ||= {}; if (dataUrl) d.photos[userId] = dataUrl; else delete d.photos[userId]; }); },
      planApprove(repId, week) {
        update((d) => {
          const p = d.plans[repId][week]; p.status = 'approved'; p.approvedOn = todayIso; p.note = null;
          push(d, { to: repId, type: 'plan', text: { en: 'Your weekly plan was approved', ar: 'تم اعتماد خطتك الأسبوعية' }, sub: { en: 'Ahmed Samir', ar: 'أحمد سمير' }, link: '/rep/plan' });
        });
      },
      planRequestChanges(repId, week, note) {
        update((d) => {
          const p = d.plans[repId][week]; p.status = 'changes'; p.note = note;
          push(d, { to: repId, type: 'plan', text: { en: `Changes requested on your weekly plan${note ? `: "${note}"` : ''}`, ar: `مطلوب تعديلات على خطتك الأسبوعية${note ? `: "${note}"` : ''}` }, sub: { en: 'Ahmed Samir', ar: 'أحمد سمير' }, link: '/rep/plan' });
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
          const p = d.plans[repId][week]; p.status = 'pending'; p.sentOn = todayIso; p.note = null;
          const txt = { en: `${rep(repId).name.en} sent a weekly plan for approval`, ar: `أرسل ${rep(repId).name.ar} خطة أسبوعية للاعتماد` };
          const sub = { en: `${p.visits.length} visits`, ar: `${p.visits.length} زيارات` };
          push(d, { to: 'c1', type: 'plan', text: txt, sub, link: '/coordinator/plans' });
          push(d, { to: 'm1', type: 'plan', text: txt, sub, link: '/manager/plans' });
        });
      },
      readAll(to) { update((d) => { d.notifications.forEach((n) => { if (n.to === to) n.read = true; }); }); },
      readOne(id) { update((d) => { const n = d.notifications.find((x) => x.id === id); if (n) n.read = true; }); },
    };

    return {
      data, lang, setLang: setLangState, t, L, notify, toast,
      fmtDate, fmtNum, fmtMoney, fmtTime, relDay, todayIso, addDays,
      rep, hosp, area, gov, hospPlace, personName, coordinator, manager, repStats, commissionFor,
      recentPos, salesOf, targetOf, unitTarget, since30, photoOf: (id) => data.photos?.[id] || null,
      COMMISSION_RATE, actions,
    };
  }, [data, lang, t, L, notify, toast, update]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
