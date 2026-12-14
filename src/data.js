import { gmSeed } from './gm.js';
// Fictional sample data for the MedWards demo.
// Every hospital, person and number below is made up. Dates are relative to the day the demo is opened.

const b = (en, ar) => ({ en, ar });

export const DAY = 86400000;
export function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
export function iso(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
export function addDays(dateIso, n) {
  const [y, m, d] = dateIso.split('-').map(Number);
  return iso(new Date(y, m - 1, d + n));
}
export const off = (n) => iso(new Date(today().getTime() + n * DAY));
export function dowOf(dateIso) {
  const [y, m, d] = dateIso.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}
/** Egyptian work week: Sunday to Thursday. */
export function weekStart(dateIso = iso(today())) {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dow = dt.getDay(); // 0 Sun … 6 Sat
  const back = dow === 5 || dow === 6 ? -(7 - dow) : dow; // Fri/Sat look ahead to next Sunday
  return iso(new Date(y, m - 1, d - back));
}

export const PURPOSES = {
  demo: b('Product demo', 'عرض منتج'),
  followup: b('Follow-up on proposal', 'متابعة عرض سعر'),
  samples: b('Deliver samples', 'تسليم عينات'),
  newcontact: b('New contact', 'جهة اتصال جديدة'),
  quotation: b('Hand over quotation', 'تسليم عرض سعر'),
};

export const COMMISSION_RATE = 0.01;

export const unit = {
  name: b('Cardiology Unit', 'وحدة القلب'),
  manager: b('Ahmed Samir', 'أحمد سمير'),
};

export const users = {
  rep: { id: 'r1', role: 'rep' },
  coordinator: { id: 'c1', name: b('Nour Adel', 'نور عادل'), initials: b('NA', 'نع') },
  manager: { id: 'm1', name: b('Ahmed Samir', 'أحمد سمير'), initials: b('AS', 'أس') },
};
/** Monthly sales target per rep (EGP). */
export const TARGETS = { r1: 500000, r2: 500000, r3: 500000, r4: 400000, r5: 400000 };

export const governorates = [
  { id: 'cai', name: b('Cairo', 'القاهرة') },
  { id: 'giz', name: b('Giza', 'الجيزة') },
  { id: 'qal', name: b('Qalyubia', 'القليوبية') },
];

export const areas = [
  { id: 'maadi', gov: 'cai', name: b('Maadi', 'المعادي') },
  { id: 'helwan', gov: 'cai', name: b('Helwan', 'حلوان') },
  { id: 'newcairo', gov: 'cai', name: b('New Cairo', 'القاهرة الجديدة') },
  { id: 'nasr', gov: 'cai', name: b('Nasr City', 'مدينة نصر') },
  { id: 'helio', gov: 'cai', name: b('Heliopolis', 'مصر الجديدة') },
  { id: 'dokki', gov: 'giz', name: b('Dokki', 'الدقي') },
  { id: 'october', gov: 'giz', name: b('6th of October', 'السادس من أكتوبر') },
  { id: 'zayed', gov: 'giz', name: b('Sheikh Zayed', 'الشيخ زايد') },
  { id: 'haram', gov: 'giz', name: b('Haram', 'الهرم') },
  { id: 'banha', gov: 'qal', name: b('Banha', 'بنها') },
  { id: 'shubra', gov: 'qal', name: b('Shubra El Kheima', 'شبرا الخيمة') },
];

export const reps = [
  { id: 'r1', name: b('Mohamed Ali', 'محمد علي'), initials: b('MA', 'مع'), areas: ['maadi', 'helwan', 'newcairo'],
    stats: { visitsWeek: 14, plannedWeek: 18, visitsMonth: 52, hospitals: 28, target: 72, qualified: 42, lost: 10, weekly: [11, 13, 14, 14], pos: 3 } },
  { id: 'r2', name: b('Sara Mostafa', 'سارة مصطفى'), initials: b('SM', 'سم'), areas: ['dokki', 'october'],
    stats: { visitsWeek: 12, plannedWeek: 15, visitsMonth: 46, hospitals: 22, target: 91, qualified: 39, lost: 7, weekly: [10, 12, 11, 13], pos: 4 } },
  { id: 'r3', name: b('Omar Khaled', 'عمر خالد'), initials: b('OK', 'عخ'), areas: ['nasr', 'helio'],
    stats: { visitsWeek: 11, plannedWeek: 14, visitsMonth: 41, hospitals: 19, target: 84, qualified: 33, lost: 8, weekly: [9, 10, 11, 11], pos: 3 } },
  { id: 'r4', name: b('Ahmed Yehia', 'أحمد يحيى'), initials: b('AY', 'أي'), areas: ['banha', 'shubra'],
    stats: { visitsWeek: 8, plannedWeek: 12, visitsMonth: 34, hospitals: 17, target: 67, qualified: 24, lost: 10, weekly: [8, 9, 9, 8], pos: 2 } },
  { id: 'r5', name: b('Laila Hassan', 'ليلى حسن'), initials: b('LH', 'لح'), areas: ['zayed', 'haram', 'maadi'],
    stats: { visitsWeek: 6, plannedWeek: 10, visitsMonth: 25, hospitals: 14, target: 55, qualified: 17, lost: 8, weekly: [6, 7, 6, 6], pos: 1 } },
];

const c = (id, name, title, phone) => ({ id, name, title, phone });

export const hospitals = [
  { id: 'h1', area: 'maadi', rep: 'r1', priority: true, photo: true, name: b('Al Shifa Specialized Hospital', 'مستشفى الشفاء التخصصي'), address: b('Corniche El Nil, Maadi', 'كورنيش النيل، المعادي'), lastVisit: -13, geo: { lat: 29.966812, lng: 31.248935, radius: 150 },
    contacts: [c('k1', 'Dr. Hany Abdelrahman', 'Head of Procurement', '0100 555 0142'), c('k2', 'Eng. Rania Fouad', 'Biomedical Engineer', '0109 555 0310'), c('k3', 'Mr. Tamer Saleh', 'Store Manager', '0111 555 0477')] },
  { id: 'h2', area: 'maadi', rep: 'r1', priority: true, photo: true, name: b('Nile View Hospital', 'مستشفى نايل فيو'), address: b('Corniche El Maadi', 'كورنيش المعادي'), lastVisit: 0, geo: { lat: 29.955431, lng: 31.252987, radius: 150 },
    contacts: [c('k4', 'Dr. Salma Refaat', 'Supply Chain Manager', '0106 555 0191'), c('k5', 'Dr. Youssef Nabil', 'ICU Director', '0102 555 0263')] },
  { id: 'h3', area: 'maadi', rep: 'r1', priority: false, photo: true, name: b('Maadi Care Medical Center', 'مركز المعادي كير الطبي'), address: b('Road 9, Maadi', 'شارع 9، المعادي'), lastVisit: -8, geo: { lat: 29.960214, lng: 31.262105, radius: 150 },
    contacts: [c('k6', 'Dr. Karim Hosny', 'Medical Director', '0100 555 0388'), c('k7', 'Ms. Dina Lotfy', 'Purchasing Officer', '0122 555 0419')] },
  { id: 'h4', area: 'maadi', rep: 'r1', priority: false, photo: false, name: b('Al Rahma Medical Center', 'مركز الرحمة الطبي'), address: b('Street 105, Maadi', 'شارع 105، المعادي'), lastVisit: -20,
    contacts: [c('k8', 'Dr. Mai Gamal', 'Head Nurse', '0101 555 0254')] },
  { id: 'h5', area: 'maadi', rep: 'r5', priority: false, photo: true, name: b('Degla Family Clinic', 'عيادة دجلة للأسرة'), address: b('Degla, Maadi', 'دجلة، المعادي'), lastVisit: -45, geo: { lat: 29.952078, lng: 31.272344, radius: 150 },
    contacts: [c('k9', 'Dr. Amr Fathi', 'Clinic Manager', '0115 555 0166')] },
  { id: 'h6', area: 'maadi', rep: null, priority: false, photo: false, name: b('Maadi Medical Tower', 'برج المعادي الطبي'), address: b('Zahraa El Maadi', 'زهراء المعادي'), lastVisit: null, contacts: [] },
  { id: 'h7', area: 'helwan', rep: 'r1', priority: true, photo: true, name: b('Helwan Central Hospital', 'مستشفى حلوان المركزي'), address: b('Mostafa Fahmy St, Helwan', 'شارع مصطفى فهمي، حلوان'), lastVisit: -5, geo: { lat: 29.850176, lng: 31.334022, radius: 150 },
    contacts: [c('k10', 'Dr. Ehab Mansour', 'Procurement Committee', '0100 555 0533')] },
  { id: 'h8', area: 'helwan', rep: 'r1', priority: false, photo: true, name: b('Al Amal Hospital', 'مستشفى الأمل'), address: b('Ain Helwan', 'عين حلوان'), lastVisit: -9, geo: { lat: 29.870391, lng: 31.310457, radius: 150 },
    contacts: [c('k11', 'Dr. Tarek Selim', 'Radiology Head', '0111 555 0126'), c('k12', 'Ms. Hoda Ezzat', 'Purchasing', '0127 555 0602')] },
  { id: 'h9', area: 'newcairo', rep: 'r1', priority: false, photo: true, name: b('Fifth Settlement Hospital', 'مستشفى التجمع الخامس'), address: b('90th Street, New Cairo', 'شارع التسعين، القاهرة الجديدة'), lastVisit: -14, geo: { lat: 30.028047, lng: 31.470113, radius: 150 },
    contacts: [c('k13', 'Dr. Nadia Sherif', 'Operations Director', '0100 555 0745')] },
  { id: 'h10', area: 'newcairo', rep: 'r1', priority: true, photo: true, name: b('Cairo Heart Center', 'مركز القاهرة للقلب'), address: b('El Banafseg, New Cairo', 'البنفسج، القاهرة الجديدة'), lastVisit: -1, geo: { lat: 30.013125, lng: 31.430068, radius: 150 },
    contacts: [c('k14', 'Eng. Mona Fathy', 'Biomedical Engineer', '0122 555 0178'), c('k15', 'Dr. Ashraf Zaki', 'Cath Lab Director', '0106 555 0811')] },
  { id: 'h11', area: 'nasr', rep: 'r3', priority: false, photo: true, name: b('Al Noor Hospital', 'مستشفى النور'), address: b('Abbas El Akkad, Nasr City', 'عباس العقاد، مدينة نصر'), lastVisit: -3, geo: { lat: 30.060233, lng: 31.340515, radius: 150 },
    contacts: [c('k16', 'Dr. Walid Hamdy', 'Medical Director', '0100 555 0922')] },
  { id: 'h12', area: 'helio', rep: 'r3', priority: true, photo: true, name: b('Heliopolis Gate Hospital', 'مستشفى بوابة مصر الجديدة'), address: b('Merghany St, Heliopolis', 'شارع الميرغني، مصر الجديدة'), lastVisit: -2, geo: { lat: 30.090144, lng: 31.327031, radius: 150 },
    contacts: [c('k17', 'Dr. Laila Sobhy', 'Cardiology Head', '0109 555 0144')] },
  { id: 'h13', area: 'helio', rep: 'r3', priority: false, photo: false, name: b('Korba Medical Center', 'مركز الكوربة الطبي'), address: b('Korba, Heliopolis', 'الكوربة، مصر الجديدة'), lastVisit: -16, contacts: [] },
  { id: 'h14', area: 'dokki', rep: 'r2', priority: true, photo: true, name: b('Dokki Specialized Hospital', 'مستشفى الدقي التخصصي'), address: b('Tahrir St, Dokki', 'شارع التحرير، الدقي'), lastVisit: -1, geo: { lat: 30.038112, lng: 31.212046, radius: 150 },
    contacts: [c('k18', 'Dr. Heba Adel', 'Head of Cardiology', '0100 555 0287')] },
  { id: 'h15', area: 'october', rep: 'r2', priority: false, photo: true, name: b('October Valley Hospital', 'مستشفى وادي أكتوبر'), address: b('26th of July Corridor', 'محور 26 يوليو'), lastVisit: -4, geo: { lat: 29.972029, lng: 30.950178, radius: 150 },
    contacts: [c('k19', 'Eng. Sherif Galal', 'Biomedical Engineer', '0122 555 0390')] },
  { id: 'h16', area: 'october', rep: 'r2', priority: false, photo: true, name: b('Green Oasis Hospital', 'مستشفى الواحة الخضراء'), address: b('District 7, 6th of October', 'الحي السابع، السادس من أكتوبر'), lastVisit: -11, geo: { lat: 29.960318, lng: 30.930055, radius: 150 }, contacts: [] },
  { id: 'h17', area: 'zayed', rep: 'r5', priority: false, photo: true, name: b('Zayed Medical City', 'مدينة زايد الطبية'), address: b('Al Mehwar, Sheikh Zayed', 'المحور، الشيخ زايد'), lastVisit: -6, geo: { lat: 30.025107, lng: 30.980223, radius: 150 },
    contacts: [c('k20', 'Dr. Omar Rashed', 'Procurement Manager', '0101 555 0455')] },
  { id: 'h18', area: 'haram', rep: 'r5', priority: false, photo: false, name: b('Pyramids Care Hospital', 'مستشفى الأهرام كير'), address: b('Haram St, Giza', 'شارع الهرم، الجيزة'), lastVisit: -22, contacts: [] },
  { id: 'h19', area: 'banha', rep: 'r4', priority: false, photo: true, name: b('Banha Specialized Clinic', 'عيادة بنها التخصصية'), address: b('Farid Nada St, Banha', 'شارع فريد ندا، بنها'), lastVisit: -7, geo: { lat: 30.466032, lng: 31.185097, radius: 150 },
    contacts: [c('k21', 'Dr. Samy Kamel', 'Clinic Director', '0100 555 0612')] },
  { id: 'h20', area: 'shubra', rep: 'r4', priority: true, photo: true, name: b('Shubra Institute Hospital', 'مستشفى معهد شبرا'), address: b('Corniche El Nil, Shubra', 'كورنيش النيل، شبرا'), lastVisit: -2, geo: { lat: 30.120088, lng: 31.245211, radius: 150 },
    contacts: [c('k22', 'Dr. Nermeen Said', 'ICU Head', '0128 555 0736')] },
  { id: 'h21', area: 'shubra', rep: 'r4', priority: false, photo: true, name: b('Delta Care Hospital', 'مستشفى دلتا كير'), address: b('Mostorod, Shubra El Kheima', 'مسطرد، شبرا الخيمة'), lastVisit: -12, contacts: [] },
];

const cm = (by, name, at, text, role = 'manager') => ({ id: `cm${Math.random().toString(36).slice(2, 8)}`, by, role, name, at, text });

export const reports = [
  { id: 'rp1', rep: 'r1', hospital: 'h1', date: off(0), time: '11:20', contact: 'Dr. Hany Abdelrahman', phone: '0100 555 0142', purpose: 'demo', gps: true, status: 'awaiting',
    notes: b('Product demo. Asked for a quotation for 12 patient monitors and a comparison with their current supplier.', 'عرض منتج. طلب عرض سعر لـ 12 جهاز مراقبة مرضى ومقارنة مع المورد الحالي.'), next: b('Send the quotation by Thursday.', 'إرسال عرض السعر يوم الخميس.'), comments: [] },
  { id: 'rp2', rep: 'r1', hospital: 'h10', date: off(-1), time: '14:05', contact: 'Eng. Mona Fathy', phone: '0122 555 0178', purpose: 'followup', gps: true, status: 'qualified',
    notes: b('Follow-up on infusion pump proposal. Decision is expected this month; they asked for delivery within six weeks of the PO.', 'متابعة عرض مضخات المحاليل. القرار متوقع هذا الشهر، وطلبوا التسليم خلال ستة أسابيع من أمر الشراء.'), next: b('Call Eng. Mona next week.', 'الاتصال بالمهندسة منى الأسبوع القادم.'),
    comments: [cm('manager', b('Ahmed Samir', 'أحمد سمير'), off(-1), b('Good visit. Ask about the ICU expansion next time.', 'زيارة جيدة. اسأل عن توسعة العناية المركزة في المرة القادمة.'))] },
  { id: 'rp3', rep: 'r1', hospital: 'h8', date: off(-2), time: '12:40', contact: 'Dr. Tarek Selim', phone: '0111 555 0126', purpose: 'followup', gps: true, status: 'lost',
    notes: b('Contact was not available. Left the product catalogue at reception.', 'جهة الاتصال لم تكن متاحة. تركت كتالوج المنتجات في الاستقبال.'), next: b('Book an appointment before the next visit.', 'حجز موعد قبل الزيارة القادمة.'),
    comments: [cm('manager', b('Ahmed Samir', 'أحمد سمير'), off(-2), b('Please call ahead next time.', 'برجاء الاتصال قبل الزيارة في المرة القادمة.')), cm('coord', b('Nour Adel', 'نور عادل'), off(-1), b('I added his direct number to the hospital record.', 'أضفت رقمه المباشر إلى بيانات المستشفى.'), 'coord')] },
  { id: 'rp4', rep: 'r1', hospital: 'h2', date: off(-3), time: '10:15', contact: 'Dr. Salma Refaat', phone: '0106 555 0191', purpose: 'samples', gps: true, status: 'qualified',
    notes: b('Delivered samples of surgical gloves. The trial starts next week.', 'تم تسليم عينات القفازات الجراحية. تبدأ التجربة الأسبوع القادم.'), next: b('Check trial feedback.', 'متابعة نتيجة التجربة.'), comments: [] },
  { id: 'rp5', rep: 'r1', hospital: 'h7', date: off(-5), time: '09:30', contact: 'Dr. Ehab Mansour', phone: '0100 555 0533', purpose: 'quotation', gps: true, status: 'qualified',
    notes: b('Handed over the tender documents for pulse oximeters.', 'تم تسليم مستندات المناقصة لأجهزة قياس الأكسجين.'), next: b('Confirm the submission date.', 'تأكيد موعد التقديم.'), comments: [] },
  { id: 'rp6', rep: 'r2', hospital: 'h14', date: off(-1), time: '10:10', contact: 'Dr. Heba Adel', phone: '0100 555 0287', purpose: 'demo', gps: true, status: 'qualified',
    notes: b('Presented the defibrillator range to the head of cardiology.', 'تم عرض مجموعة أجهزة الصدمات الكهربائية على رئيسة قسم القلب.'), next: b('Send the proposal.', 'إرسال عرض السعر.'), comments: [] },
  { id: 'rp7', rep: 'r2', hospital: 'h15', date: off(-2), time: '13:00', contact: 'Eng. Sherif Galal', phone: '0122 555 0390', purpose: 'followup', gps: true, status: 'awaiting',
    notes: b('Discussed maintenance contract for existing monitors.', 'مناقشة عقد صيانة لأجهزة المراقبة الحالية.'), next: b('Prepare a maintenance offer.', 'تجهيز عرض صيانة.'), comments: [] },
  { id: 'rp8', rep: 'r3', hospital: 'h12', date: off(-2), time: '11:45', contact: 'Dr. Laila Sobhy', phone: '0109 555 0144', purpose: 'demo', gps: true, status: 'awaiting',
    notes: b('Demo of the new ECG machines. Positive feedback from the department.', 'عرض أجهزة رسم القلب الجديدة. ردود فعل إيجابية من القسم.'), next: b('Arrange a trial unit.', 'ترتيب جهاز للتجربة.'), comments: [] },
  { id: 'rp9', rep: 'r4', hospital: 'h20', date: off(-2), time: '12:20', contact: 'Dr. Nermeen Said', phone: '0128 555 0736', purpose: 'followup', gps: true, status: 'qualified',
    notes: b('ICU needs 4 ventilators next quarter.', 'العناية المركزة تحتاج 4 أجهزة تنفس صناعي الربع القادم.'), next: b('Send ventilator specs.', 'إرسال مواصفات أجهزة التنفس.'), comments: [] },
  { id: 'rp10', rep: 'r5', hospital: 'h17', date: off(-3), time: '09:50', contact: 'Dr. Omar Rashed', phone: '0101 555 0455', purpose: 'newcontact', gps: true, status: 'lost',
    notes: b('Met the new procurement manager. No current needs.', 'مقابلة مدير المشتريات الجديد. لا توجد احتياجات حالية.'), next: b('Visit again next month.', 'زيارة مرة أخرى الشهر القادم.'), comments: [] },
  { id: 'rp12', rep: 'r5', hospital: 'h18', date: off(-1), time: '12:15', contact: 'Reception desk', phone: '02 3555 0190', purpose: 'newcontact', gps: true, meters: 44, status: 'awaiting',
    notes: b('First visit. The procurement manager was in a meeting; left the catalogue and booked an appointment for next week.', 'زيارة أولى. مدير المشتريات كان في اجتماع؛ تركت الكتالوج وحجزت موعداً الأسبوع القادم.'), next: b('Meet the procurement manager next Tuesday.', 'مقابلة مدير المشتريات الثلاثاء القادم.'), comments: [] },
  { id: 'rp13', rep: 'r4', hospital: 'h19', date: off(-1), time: '10:05', contact: 'Dr. Samy Kamel', phone: '0100 555 0612', purpose: 'followup', gps: true, meters: 31, status: 'awaiting',
    notes: b('Followed up on the ventilator service contract renewal. They want a quote for two more units.', 'متابعة تجديد عقد صيانة أجهزة التنفس. يريدون عرض سعر لجهازين إضافيين.'), next: b('Send the quote for two extra units.', 'إرسال عرض سعر لجهازين إضافيين.'), comments: [] },
  { id: 'rp11', rep: 'r3', hospital: 'h11', date: off(-4), time: '10:30', contact: 'Dr. Walid Hamdy', phone: '0100 555 0922', purpose: 'quotation', gps: true, status: 'qualified',
    notes: b('Handed over the quotation for 6 patient monitors.', 'تم تسليم عرض سعر لـ 6 أجهزة مراقبة مرضى.'), next: b('Follow up in a week.', 'المتابعة بعد أسبوع.'), comments: [] },
];

export const tasks = [
  { id: 't1', rep: 'r1', title: b('Send updated price list to Dr. Hany', 'إرسال قائمة الأسعار المحدثة إلى د. هاني'), hospital: 'h1', due: off(0), by: 'manager', assignedOn: off(-2), done: false, notes: '' },
  { id: 't2', rep: 'r1', title: b('Deliver glove samples for the trial', 'تسليم عينات القفازات للتجربة'), hospital: 'h2', due: off(2), by: 'manager', assignedOn: off(-3), done: false, notes: '' },
  { id: 't3', rep: 'r1', title: b('Get the ICU expansion timeline', 'معرفة الجدول الزمني لتوسعة العناية المركزة'), hospital: 'h10', due: off(6), by: 'manager', assignedOn: off(-1), done: false, notes: '' },
  { id: 't4', rep: 'r1', title: b('Update contact numbers for Al Rahma center', 'تحديث أرقام التواصل لمركز الرحمة'), hospital: 'h4', due: off(9), by: 'coord', assignedOn: off(-1), done: false, notes: '' },
  { id: 't5', rep: 'r1', title: b('Send infusion pump proposal', 'إرسال عرض مضخات المحاليل'), hospital: 'h10', due: off(-3), by: 'manager', assignedOn: off(-8), done: true, doneOn: off(-4), notes: '' },
  { id: 't6', rep: 'r1', title: b('Collect tender documents', 'استلام مستندات المناقصة'), hospital: 'h7', due: off(-6), by: 'coord', assignedOn: off(-10), done: true, doneOn: off(-6), notes: '' },
  { id: 't7', rep: 'r3', title: b('Confirm tender submission date', 'تأكيد موعد تقديم المناقصة'), hospital: 'h12', due: off(-2), by: 'manager', assignedOn: off(-6), done: false, notes: '' },
  { id: 't8', rep: 'r4', title: b('Collect signed PO copy', 'استلام نسخة أمر الشراء الموقعة'), hospital: 'h20', due: off(3), by: 'coord', assignedOn: off(-1), done: false, notes: '' },
  { id: 't9', rep: 'r5', title: b('Update contact numbers', 'تحديث أرقام التواصل'), hospital: 'h18', due: off(9), by: 'coord', assignedOn: off(-1), done: false, notes: '' },
  { id: 't10', rep: 'r2', title: b('Send the defibrillator proposal', 'إرسال عرض أجهزة الصدمات'), hospital: 'h14', due: off(1), by: 'manager', assignedOn: off(-1), done: false, notes: '' },
];

let poSeq = 40;
const pr = (id, rep, hospital, title, sent, status, poValue = null, poDate = null) => {
  const p = { id, rep, hospital, title, sent: off(sent), status, poValue, poDate: null, poNumber: null, poFile: null, file: `${title.en.split(' ·')[0].toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf` };
  if (status === 'po') {
    p.poDate = off(poDate == null ? sent + 3 : poDate);
    const [y, m] = p.poDate.split('-');
    p.poNumber = `PO-${y.slice(2)}${m}-${String((poSeq += 3)).padStart(3, '0')}`;
    p.poFile = `${p.poNumber}.pdf`;
  }
  return p;
};

// Purchase orders in the last 30 days add up to each rep's share of the monthly target
// (Sara 91%, Omar 84%, Mohamed 72%, Ahmed 67%, Laila 55% · unit EGP 1,723,000 of 2,300,000).
export const proposals = [
  pr('p1', 'r1', 'h10', b('Infusion pumps · 20 units', 'مضخات محاليل · 20 وحدة'), -8, 'followup'),
  pr('p2', 'r1', 'h9', b('Suction units · 10 units', 'أجهزة شفط · 10 وحدات'), -13, 'po', 120000, -5),
  pr('p3', 'r1', 'h2', b('Surgical gloves · annual supply', 'قفازات جراحية · توريد سنوي'), -15, 'po', 195000, -10),
  pr('p4', 'r1', 'h4', b('ECG electrodes · supply', 'أقطاب رسم القلب · توريد'), -21, 'po', 45000, -12),
  pr('p5', 'r1', 'h1', b('Patient monitors · 12 units', 'أجهزة مراقبة مرضى · 12 وحدة'), -23, 'followup'),
  pr('p6', 'r1', 'h8', b('Ultrasound unit · 1 device', 'جهاز موجات صوتية · جهاز واحد'), -27, 'closed'),
  pr('p7', 'r1', 'h1', b('Patient monitors · 6 units', 'أجهزة مراقبة مرضى · 6 وحدات'), -70, 'po', 900000, -60),
  pr('p8', 'r1', 'h3', b('Syringe pumps · 15 units', 'مضخات سرنجات · 15 وحدة'), -110, 'po', 375000, -100),
  pr('p9', 'r1', 'h10', b('Defibrillators · 4 units', 'أجهزة صدمات · 4 وحدات'), -150, 'po', 520000, -145),
  pr('p10', 'r1', 'h8', b('Ventilators · 2 devices', 'أجهزة تنفس صناعي · جهازان'), -220, 'po', 1100000, -210),
  pr('p11', 'r1', 'h7', b('Pulse oximeters · 40 units', 'أجهزة قياس أكسجين · 40 وحدة'), -270, 'po', 160000, -265),
  pr('p12', 'r2', 'h14', b('Defibrillators · 6 units', 'أجهزة صدمات · 6 وحدات'), -6, 'followup'),
  pr('p13', 'r2', 'h15', b('Monitor maintenance contract', 'عقد صيانة أجهزة المراقبة'), -18, 'po', 210000, -9),
  pr('p18', 'r2', 'h14', b('Cath lab consumables', 'مستلزمات معمل القسطرة'), -20, 'po', 245000, -14),
  pr('p19', 'r2', 'h16', b('Stent range · 40 units', 'دعامات · 40 وحدة'), -10, 'po', null, -3),
  pr('p14', 'r3', 'h11', b('Patient monitors · 6 units', 'أجهزة مراقبة مرضى · 6 وحدات'), -4, 'followup'),
  pr('p15', 'r3', 'h12', b('ECG machines · 3 units', 'أجهزة رسم قلب · 3 وحدات'), -30, 'closed'),
  pr('p20', 'r3', 'h12', b('Catheter annual supply', 'توريد قسطرات سنوي'), -15, 'po', 240000, -8),
  pr('p21', 'r3', 'h11', b('ECG machines · 4 units', 'أجهزة رسم قلب · 4 وحدات'), -22, 'po', 180000, -16),
  pr('p22', 'r3', 'h13', b('Balloon catheters', 'قسطرات بالون'), -7, 'po', null, -2),
  pr('p16', 'r4', 'h20', b('Ventilators · 4 devices', 'أجهزة تنفس صناعي · 4 أجهزة'), -2, 'followup'),
  pr('p23', 'r4', 'h19', b('Ventilator service contract', 'عقد صيانة أجهزة التنفس'), -17, 'po', 268000, -11),
  pr('p17', 'r5', 'h17', b('Hospital beds · 20 units', 'أسرة مستشفى · 20 وحدة'), -25, 'followup'),
  pr('p24', 'r5', 'h17', b('Hospital beds · 10 units', 'أسرة مستشفى · 10 وحدات'), -12, 'po', 120000, -6),
  pr('p25', 'r5', 'h18', b('Infusion pumps · 8 units', 'مضخات محاليل · 8 وحدات'), -24, 'po', 100000, -19),
];

/** Manager's own commission history (1% of unit sales), oldest first; the current month is live. */
export const managerHistory = [14900, 16100, 13400, 18700, 21300];

export function seedPlans() {
  const ws = weekStart();
  const next = addDays(ws, 7);
  const v = (id, day, hospital, purpose) => ({ id, day, hospital, purpose });
  return {
    r1: {
      [ws]: { status: 'approved', approvedOn: addDays(ws, -3), visits: [v('v1', 0, 'h2', b('Follow-up on proposal', 'متابعة عرض سعر')), v('v2', 0, 'h1', b('Product demo', 'عرض منتج')), v('v3', 1, 'h3', b('Deliver samples', 'تسليم عينات')), v('v4', 2, 'h10', b('Follow-up on infusion pumps', 'متابعة مضخات المحاليل')), v('v5', 3, 'h7', b('Tender documents', 'مستندات المناقصة')), v('v6', 4, 'h9', b('Check on suction units delivery', 'متابعة توريد أجهزة الشفط'))] },
      [next]: { status: 'draft', visits: [v('v7', 0, 'h1', b('Hand over quotation for 12 monitors', 'تسليم عرض سعر 12 جهاز مراقبة')), v('v8', 0, 'h2', b('Check on gloves trial', 'متابعة تجربة القفازات')), v('v9', 1, 'h10', b('Ask about ICU expansion', 'السؤال عن توسعة العناية المركزة')), v('v10', 1, 'h3', ''), v('v11', 2, 'h8', b('Second attempt to meet Dr. Tarek', 'محاولة ثانية لمقابلة د. طارق'))] },
    },
    r2: {
      [ws]: { status: 'approved', approvedOn: addDays(ws, -3), visits: [v('v20', 0, 'h14', b('Product demo', 'عرض منتج')), v('v21', 2, 'h15', b('Maintenance offer', 'عرض صيانة'))] },
      [next]: { status: 'pending', sentOn: addDays(ws, 2), visits: [v('v22', 0, 'h14', b('Send defibrillator proposal', 'إرسال عرض أجهزة الصدمات')), v('v23', 1, 'h16', b('First visit', 'زيارة أولى')), v('v24', 3, 'h15', b('Follow-up', 'متابعة'))] },
    },
    r3: {
      [ws]: { status: 'approved', approvedOn: addDays(ws, -3), visits: [v('v30', 1, 'h12', b('ECG demo', 'عرض أجهزة رسم القلب')), v('v31', 3, 'h11', b('Quotation', 'عرض سعر'))] },
      [next]: { status: 'pending', sentOn: addDays(ws, 2), visits: [v('v32', 0, 'h13', b('First visit', 'زيارة أولى')), v('v33', 2, 'h12', b('Trial unit', 'جهاز للتجربة')), v('v34', 3, 'h11', b('Follow up on monitors quotation', 'متابعة عرض أجهزة المراقبة'))] },
    },
    r4: {
      [ws]: { status: 'approved', approvedOn: addDays(ws, -3), visits: [v('v40', 0, 'h20', b('Ventilator needs', 'احتياجات أجهزة التنفس')), v('v41', 2, 'h19', b('Follow-up', 'متابعة'))] },
      [next]: { status: 'draft', visits: [v('v42', 1, 'h21', b('First visit', 'زيارة أولى'))] },
    },
    r5: {
      [ws]: { status: 'approved', approvedOn: addDays(ws, -3), visits: [v('v50', 1, 'h17', b('New contact', 'جهة اتصال جديدة'))] },
      [next]: { status: 'pending', sentOn: addDays(ws, 3), visits: [v('v51', 0, 'h18', b('Meet the procurement manager', 'مقابلة مدير المشتريات')), v('v52', 2, 'h17', b('Hospital beds follow-up', 'متابعة أسرة المستشفى')), v('v53', 4, 'h5', b('Check stock levels', 'مراجعة المخزون'))] },
    },
  };
}

export const notifications = [
  { id: 'n1', to: 'r1', type: 'comment', text: b('Ahmed Samir commented: "Good visit. Ask about the ICU expansion next time."', 'علّق أحمد سمير: "زيارة جيدة. اسأل عن توسعة العناية المركزة في المرة القادمة."'), sub: b('Cairo Heart Center', 'مركز القاهرة للقلب'), at: off(0), read: false, link: '/rep/reports' },
  { id: 'n2', to: 'r1', type: 'task', text: b('New task: Get the ICU expansion timeline', 'مهمة جديدة: معرفة الجدول الزمني لتوسعة العناية المركزة'), sub: b('From Ahmed Samir', 'من أحمد سمير'), at: off(-1), read: false, link: '/rep/tasks' },
  { id: 'n3', to: 'r1', type: 'task', text: b('New task: Update contact numbers for Al Rahma center', 'مهمة جديدة: تحديث أرقام التواصل لمركز الرحمة'), sub: b('From Nour Adel', 'من نور عادل'), at: off(-1), read: false, link: '/rep/tasks' },
  { id: 'n4', to: 'r1', type: 'plan', text: b("This week's plan was approved", 'تم اعتماد خطة هذا الأسبوع'), sub: b('Ahmed Samir', 'أحمد سمير'), at: off(-4), read: true, link: '/rep/plan' },
  { id: 'n5', to: 'r1', type: 'eval', text: b('Visit evaluated: qualified', 'تقييم الزيارة: ناجحة'), sub: b('Nile View Hospital', 'مستشفى نايل فيو'), at: off(-3), read: true, link: '/rep/reports' },
  { id: 'n8', to: 'm1', type: 'report', text: b('5 reports are waiting for your evaluation', '5 تقارير بانتظار تقييمك'), sub: b('Team reports', 'تقارير الفريق'), at: off(0), read: false, link: '/manager/reports' },
  { id: 'n9', to: 'm1', type: 'plan', text: b('Sara Mostafa sent next week’s plan for approval', 'أرسلت سارة مصطفى خطة الأسبوع القادم للاعتماد'), sub: b('3 visits', '3 زيارات'), at: off(-1), read: false, link: '/manager/plans' },
  { id: 'n10', to: 'm1', type: 'proposal', text: b('2 purchase orders are waiting for a value from the coordinator', 'أمرا شراء بانتظار إدخال القيمة من المنسق'), sub: b('Purchase orders', 'أوامر الشراء'), at: off(-2), read: true, link: '/manager/purchase-orders' },
  { id: 'n6', to: 'c1', type: 'report', text: b('Mohamed Ali submitted a report', 'أرسل محمد علي تقريراً'), sub: b('Al Shifa Specialized Hospital', 'مستشفى الشفاء التخصصي'), at: off(0), read: false, link: '/coordinator/reports' },
  { id: 'n11', to: 'c1', type: 'proposal', text: b('2 purchase orders need a PO value', 'أمرا شراء بحاجة إلى إدخال القيمة'), sub: b('Proposals', 'عروض الأسعار'), at: off(-2), read: false, link: '/coordinator/proposals?status=po' },
  { id: 'n7', to: 'c1', type: 'plan', text: b('Sara Mostafa sent next week’s plan for approval', 'أرسلت سارة مصطفى خطة الأسبوع القادم للاعتماد'), sub: b('3 visits', '3 زيارات'), at: off(-1), read: false, link: '/coordinator/plans' },
];

export function seed() {
  return {
    version: 5,
    gm: gmSeed(),
    gmTasks: gmTasksSeed(),
    hospitals: JSON.parse(JSON.stringify(hospitals)),
    reps: JSON.parse(JSON.stringify(reps)),
    reports: JSON.parse(JSON.stringify(reports)),
    tasks: JSON.parse(JSON.stringify(tasks)),
    proposals: JSON.parse(JSON.stringify(proposals)),
    plans: seedPlans(),
    notifications: JSON.parse(JSON.stringify(notifications)),
    checkin: null,
    photos: {},
    evalDelta: {},
  };
}

/** Tasks the general manager has already given, for the General Manager portal. */
export function gmTasksSeed() {
  return [
    { id: 'gt1', to: 'm4', unit: 'u4', title: b('Send the Q1 sales plan for the Orthopedics Unit', 'إرسال خطة مبيعات الربع الأول لوحدة العظام'), due: off(3), notes: '', assignedOn: off(-2), done: false },
    { id: 'gt2', to: 'c2', unit: 'u2', title: b('Add the GPS locations of the new oncology centers', 'إضافة مواقع GPS لمراكز الأورام الجديدة'), due: off(1), notes: '', assignedOn: off(-3), done: false },
    { id: 'gt3', to: 'r12', unit: 'u5', title: b('Visit Andalusia Hospital about the ICU tender', 'زيارة مستشفى أندلسية بخصوص مناقصة العناية المركزة'), due: off(-2), notes: '', assignedOn: off(-6), done: true, doneOn: off(-3) },
  ];
}
