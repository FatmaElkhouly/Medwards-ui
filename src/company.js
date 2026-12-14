// Company-wide sample data for the General Manager portal.
// The company structure (branches, units, people) comes from the Administration data (data.gm).
// The Cardiology Unit is the live demo unit; every other unit gets steady, made-up figures
// generated from its ids, so the numbers stay the same on every visit.
import { BRANCHES } from './gm.js';

const b = (en, ar) => ({ en, ar });

export const GM_COMMISSION_RATE = 0.0025; // 0.25% of company sales from purchase orders
export const GM_HISTORY = [52400, 58900, 49800, 61200, 66700]; // last 5 months, EGP
export const LIVE_UNIT = 'u1';

const HOSPITALS = {
  cairo: [
    b('Ain Shams University Hospital', 'مستشفى جامعة عين شمس'), b('Dar Al Fouad Hospital', 'مستشفى دار الفؤاد'),
    b('El Salam International Hospital', 'مستشفى السلام الدولي'), b('Nasser Institute', 'معهد ناصر'),
    b('Cleopatra Hospital', 'مستشفى كليوباترا'), b('Kasr Al Ainy Hospital', 'مستشفى القصر العيني'),
    b('Al Nada Hospital', 'مستشفى الندى'), b('Heliopolis Hospital', 'مستشفى مصر الجديدة'),
  ],
  alex: [
    b('Alexandria University Hospital', 'مستشفى جامعة الإسكندرية'), b('Smouha Medical Center', 'مركز سموحة الطبي'),
    b('Andalusia Hospital', 'مستشفى أندلسية'), b('Alexandria International Hospital', 'مستشفى الإسكندرية الدولي'),
    b('Gamal Abdel Nasser Hospital', 'مستشفى جمال عبد الناصر'), b('El Shatby Hospital', 'مستشفى الشاطبي'),
  ],
  delta: [
    b('Tanta University Hospital', 'مستشفى جامعة طنطا'), b('Mansoura University Hospital', 'مستشفى جامعة المنصورة'),
    b('Mansoura International Hospital', 'مستشفى المنصورة الدولي'), b('Kafr El Sheikh General Hospital', 'مستشفى كفر الشيخ العام'),
    b('Zagazig University Hospital', 'مستشفى جامعة الزقازيق'), b('Tanta Chest Hospital', 'مستشفى صدر طنطا'),
  ],
};

const ITEMS = [
  b('Patient monitors · 8 units', 'أجهزة مراقبة مرضى · 8 وحدات'), b('Infusion pumps · 15 units', 'مضخات محاليل · 15 وحدة'),
  b('Surgical gloves · annual supply', 'قفازات جراحية · توريد سنوي'), b('ECG machines · 4 units', 'أجهزة رسم قلب · 4 وحدات'),
  b('Syringes · quarterly supply', 'سرنجات · توريد ربع سنوي'), b('Ventilator consumables', 'مستلزمات أجهزة التنفس'),
  b('Defibrillators · 3 units', 'أجهزة صدمات كهربائية · 3 وحدات'), b('Suction units · 6 units', 'أجهزة شفط · 6 وحدات'),
];

const NOTES = [
  b('Presented the product range to the department head. Asked for prices for next quarter.', 'تم عرض المنتجات على رئيس القسم. طلب الأسعار للربع القادم.'),
  b('Follow-up on the sent proposal. The purchasing committee meets next week.', 'متابعة عرض السعر المرسل. لجنة المشتريات تجتمع الأسبوع القادم.'),
  b('Delivered samples and agreed on a trial period with the nursing team.', 'تم تسليم العينات والاتفاق على فترة تجربة مع فريق التمريض.'),
  b('The hospital chose another supplier on price. Keep in touch for the next tender.', 'اختارت المستشفى موردًا آخر بسبب السعر. متابعة المناقصة القادمة.'),
  b('Met the biomedical engineer about maintenance and spare parts.', 'مقابلة مهندس الأجهزة الطبية بخصوص الصيانة وقطع الغيار.'),
];

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = hash(seed);
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
const between = (r, lo, hi) => Math.round(lo + r() * (hi - lo));

function isoOffset(todayIso, days) {
  const d = new Date(`${todayIso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Made-up figures for one rep in a non-live unit. */
export function synthRep(person, unit, todayIso) {
  const r = rng(`${unit.id}:${person.id}`);
  const monthlyTarget = pick(r, [350000, 400000, 450000, 500000]);
  const visitsMonth = between(r, 28, 56);
  const qualified = Math.round(visitsMonth * (0.6 + r() * 0.25));
  const lost = visitsMonth - qualified;
  const weekly = [0, 1, 2, 3].map(() => Math.max(5, Math.round(visitsMonth / 4 + (r() - 0.5) * 5)));
  const hospitals = HOSPITALS[unit.branch] || HOSPITALS.cairo;
  const pos = [];
  const n = between(r, 1, 4);
  for (let i = 0; i < n; i++) {
    pos.push({
      id: `po-${unit.id}-${person.id}-${i}`,
      poNumber: `PO-${String(hash(`${unit.id}${person.id}${i}`) % 9000 + 1000)}`,
      rep: person.id, unit: unit.id, branch: unit.branch,
      hospital: pick(r, hospitals), title: pick(r, ITEMS),
      value: pick(r, [45000, 60000, 85000, 95000, 120000, 150000, 180000, 210000]),
      date: isoOffset(todayIso, -between(r, 1, 29)),
    });
  }
  const sales = pos.reduce((a, p) => a + p.value, 0);
  const reports = [];
  const nr = between(r, 3, 5);
  for (let i = 0; i < nr; i++) {
    const status = i === 0 && r() < 0.5 ? 'awaiting' : r() < qualified / visitsMonth ? 'qualified' : 'lost';
    reports.push({
      id: `rp-${unit.id}-${person.id}-${i}`, rep: person.id, unit: unit.id, branch: unit.branch,
      hospital: pick(r, hospitals), date: isoOffset(todayIso, -i * between(r, 1, 3)), time: `${between(r, 9, 15)}:${pick(r, ['05', '20', '35', '50'])}`,
      status, gps: r() > 0.08, notes: pick(r, NOTES),
    });
  }
  return {
    stats: {
      visitsMonth, visitsWeek: weekly[3], qualified, lost, weekly,
      success: Math.round((qualified / visitsMonth) * 100),
      sales, monthlyTarget, target: Math.round((sales / monthlyTarget) * 100), pos: pos.length,
      pending: between(r, 0, 4),
    },
    pos, reports,
  };
}

export const branchName = (id) => BRANCHES.find((x) => x.id === id)?.name || b(id, id);
export { BRANCHES };
