// Company-wide sample data for the General Manager portal.
// The company structure (branches, units, people) comes from the Administration data (data.gm).
// The Cardiology Unit is the live demo unit; every other unit gets steady, made-up figures
// generated from its ids, so the numbers stay the same on every visit.
import { BRANCHES } from './gm.js';

const b = (en, ar) => ({ en, ar });

export const GM_COMMISSION_RATE = 0.0025; // 0.25% of company sales from purchase orders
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

const CONTACTS = ['Dr. Hany Abdelrahman', 'Dr. Salma Refaat', 'Eng. Mona Fathy', 'Dr. Tarek Selim', 'Dr. Nermeen Adel', 'Eng. Karim Samy', 'Dr. Walid Gamal', 'Dr. Rasha Hosny'];
const PURPOSE_KEYS = ['demo', 'followup', 'samples', 'newcontact', 'quotation'];
const NEXTS = [
  b('Send the updated quotation and follow up by phone.', 'إرسال عرض السعر المحدث والمتابعة هاتفياً.'),
  b('Book a product demo with the department head.', 'تحديد موعد لعرض المنتج على رئيس القسم.'),
  b('Visit purchasing to check the PO status.', 'زيارة المشتريات لمتابعة حالة أمر الشراء.'),
  b('Bring samples for the nursing team trial.', 'إحضار عينات لتجربة فريق التمريض.'),
  b('Meet the new head of ICU.', 'مقابلة رئيس العناية المركزة الجديد.'),
];
const MGR_COMMENTS = [
  b('Good visit. Push for the PO before month end.', 'زيارة جيدة. حاول الحصول على أمر الشراء قبل نهاية الشهر.'),
  b('Ask about their budget for next quarter.', 'اسأل عن ميزانيتهم للربع القادم.'),
  b('Please add the decision maker to the contacts.', 'أضف صاحب القرار إلى جهات الاتصال من فضلك.'),
  b('Try a better price on the next proposal.', 'حاول تقديم سعر أفضل في العرض القادم.'),
];

export const ymKey = (y, m) => `${y}-${String(m).padStart(2, '0')}`;
const daysIn = (y, m) => new Date(y, m, 0).getDate();

/** The years the portal can look back on: this year and the two before it. */
export function yearsFor(todayIso) {
  const y = Number(todayIso.slice(0, 4));
  return [y, y - 1, y - 2];
}

/** Steady made-up visit numbers for one rep in one month. */
export function synthMonth(unitId, repId, y, m) {
  const r = rng(`${unitId}:${repId}:${ymKey(y, m)}`);
  const visits = between(r, 30, 56);
  const qualified = Math.round(visits * (0.6 + r() * 0.25));
  return { visits, qualified, lost: visits - qualified };
}

/** Made-up history for one rep: purchase orders for three years, recent visit reports, a monthly target. */
export function synthRep(person, unit, todayIso, { posBefore, managerName, coordName } = {}) {
  const r = rng(`${unit.id}:${person.id}`);
  const monthlyTarget = pick(r, [350000, 400000, 450000, 500000]);
  const hospitals = HOSPITALS[unit.branch] || HOSPITALS.cairo;
  const [ty, tm, td] = todayIso.split('-').map(Number);
  const pos = [];
  for (let y = ty - 2; y <= ty; y++) {
    for (let m = 1; m <= (y === ty ? tm : 12); m++) {
      const pr = rng(`po:${unit.id}:${person.id}:${ymKey(y, m)}`);
      const n = between(pr, 1, 3);
      for (let i = 0; i < n; i++) {
        const day = between(pr, 1, daysIn(y, m));
        const date = `${ymKey(y, m)}-${String(day).padStart(2, '0')}`;
        if (date > todayIso) continue; // this month: only the orders already received
        if (posBefore && date >= posBefore) continue;
        pos.push({
          id: `po-${unit.id}-${person.id}-${ymKey(y, m)}-${i}`,
          poNumber: `PO-${y}-${String(hash(`${unit.id}${person.id}${y}${m}${i}`) % 9000 + 1000)}`,
          rep: person.id, unit: unit.id, branch: unit.branch,
          hospital: pick(pr, hospitals), title: pick(pr, ITEMS),
          value: pick(pr, [45000, 60000, 85000, 95000, 120000, 150000, 180000, 210000]),
          date,
        });
      }
    }
  }
  const reports = [];
  const nr = between(r, 8, 12);
  let back = 0;
  for (let i = 0; i < nr; i++) {
    const status = i === 0 && r() < 0.5 ? 'awaiting' : r() < 0.75 ? 'qualified' : 'lost';
    const comments = [];
    if (status !== 'awaiting' && managerName && r() < 0.55) {
      comments.push({ id: `cm-${unit.id}-${person.id}-${i}`, by: 'manager', role: 'manager', name: managerName, at: isoOffset(todayIso, -back), text: pick(r, MGR_COMMENTS) });
    }
    if (coordName && r() < 0.2) {
      comments.push({ id: `cc-${unit.id}-${person.id}-${i}`, by: 'coord', role: 'coord', name: coordName, at: isoOffset(todayIso, -back), text: b('Updated the hospital contacts after this visit.', 'تم تحديث جهات اتصال المستشفى بعد هذه الزيارة.') });
    }
    reports.push({
      id: `rp-${unit.id}-${person.id}-${i}`, rep: person.id, unit: unit.id, branch: unit.branch,
      hospital: pick(r, hospitals), date: isoOffset(todayIso, -back), time: `${between(r, 9, 15)}:${pick(r, ['05', '20', '35', '50'])}`,
      status, gps: r() > 0.08, notes: pick(r, NOTES), contact: pick(r, CONTACTS),
      phone: `01${between(r, 0, 2)}${between(r, 0, 9)} 555 0${between(r, 100, 199)}`,
      purpose: pick(r, PURPOSE_KEYS), next: pick(r, NEXTS), comments,
    });
    back += between(r, 1, 9);
  }
  const weekly = [0, 1, 2, 3].map(() => between(r, 7, 14));
  return { monthlyTarget, pos, reports, weekly, pending: between(r, 0, 4) };
}

export const branchName = (id) => BRANCHES.find((x) => x.id === id)?.name || b(id, id);
export { BRANCHES };
