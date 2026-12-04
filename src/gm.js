// General Management portal: company structure (branches → units → people) and role permissions.
const b = (en, ar) => ({ en, ar });

export const BRANCHES = [
  { id: 'cairo', name: b('Cairo', 'القاهرة') },
  { id: 'alex', name: b('Alexandria', 'الإسكندرية') },
  { id: 'delta', name: b('Delta', 'الدلتا') },
];

export const ROLES = ['gm', 'branch', 'manager', 'coordinator', 'rep'];

export const MODULES = [
  { id: 'gps', name: b('GPS check-ins & visits', 'تسجيل الحضور بالموقع والزيارات') },
  { id: 'hospitals', name: b('Hospitals & GPS locations', 'المستشفيات ومواقعها') },
  { id: 'reports', name: b('Daily reports & weekly plans', 'التقارير اليومية والخطط الأسبوعية') },
  { id: 'pos', name: b('Purchase orders (values)', 'أوامر الشراء (القيم)') },
  { id: 'commissions', name: b('Commissions', 'العمولات') },
  { id: 'users', name: b('Users, units & permissions', 'المستخدمون والوحدات والصلاحيات') },
];

export const LEVELS = ['none', 'view', 'edit', 'full'];

const u = (id, en, ar, role, unit, branch) => ({ id, name: b(en, ar), role, unit: unit || null, branch: branch || null });

export function gmSeed() {
  const units = [
    { id: 'u1', code: 'U-01', branch: 'cairo', name: b('Cardiology Unit', 'وحدة القلب') },
    { id: 'u2', code: 'U-02', branch: 'cairo', name: b('Oncology Unit', 'وحدة الأورام') },
    { id: 'u3', code: 'U-03', branch: 'cairo', name: b('Unit A — East Cairo', 'الوحدة A — شرق القاهرة') },
    { id: 'u4', code: 'U-04', branch: 'alex', name: b('Orthopedics Unit', 'وحدة العظام') },
    { id: 'u5', code: 'U-05', branch: 'alex', name: b('Unit B — Coast', 'الوحدة B — الساحل') },
    { id: 'u6', code: 'U-06', branch: 'alex', name: b('Neurology Unit', 'وحدة الأعصاب') },
    { id: 'u7', code: 'U-07', branch: 'delta', name: b('Pediatrics Unit', 'وحدة الأطفال') },
    { id: 'u8', code: 'U-08', branch: 'delta', name: b('Unit C — Tanta', 'الوحدة C — طنطا') },
  ];
  const users = [
    u('g1', 'Hany Mostafa', 'هاني مصطفى', 'gm'),
    u('b1', 'Khaled Fawzy', 'خالد فوزي', 'branch', null, 'cairo'),
    u('b2', 'Amr Saeed', 'عمرو سعيد', 'branch', null, 'alex'),
    u('b3', 'Tarek Mansour', 'طارق منصور', 'branch', null, 'delta'),
    u('m1', 'Ahmed Samir', 'أحمد سمير', 'manager', 'u1'),
    u('m2', 'Mona Ibrahim', 'منى إبراهيم', 'manager', 'u2'),
    u('m3', 'Tamer Nabil', 'تامر نبيل', 'manager', 'u3'),
    u('m4', 'Hossam Reda', 'حسام رضا', 'manager', 'u4'),
    u('m5', 'Walid Sherif', 'وليد شريف', 'manager', 'u5'),
    u('m6', 'Sherif Adel', 'شريف عادل', 'manager', 'u6'),
    u('m7', 'Ayman Zaki', 'أيمن زكي', 'manager', 'u7'),
    u('m8', 'Essam Halim', 'عصام حليم', 'manager', 'u8'),
    u('c1', 'Nour Adel', 'نور عادل', 'coordinator', 'u1'),
    u('c2', 'Yasmin Tarek', 'ياسمين طارق', 'coordinator', 'u2'),
    u('c4', 'Dina Magdy', 'دينا مجدي', 'coordinator', 'u4'),
    u('c5', 'Rania Fathy', 'رانيا فتحي', 'coordinator', 'u5'),
    u('c6', 'Heba Samy', 'هبة سامي', 'coordinator', 'u6'),
    u('c7', 'Marwa Fouad', 'مروة فؤاد', 'coordinator', 'u7'),
    u('c8', 'Nada Wael', 'ندى وائل', 'coordinator', 'u8'),
    u('c9', 'Salma Ashraf', 'سلمى أشرف', 'coordinator', null),
    u('r1', 'Mohamed Ali', 'محمد علي', 'rep', 'u1'),
    u('r2', 'Sara Mostafa', 'سارة مصطفى', 'rep', 'u1'),
    u('r3', 'Omar Khaled', 'عمر خالد', 'rep', 'u1'),
    u('r4', 'Ahmed Yehia', 'أحمد يحيى', 'rep', 'u1'),
    u('r5', 'Laila Hassan', 'ليلى حسن', 'rep', 'u1'),
    u('r6', 'Youssef Kamal', 'يوسف كمال', 'rep', 'u2'),
    u('r7', 'Mariam Gamal', 'مريم جمال', 'rep', 'u2'),
    u('r8', 'Karim Lotfy', 'كريم لطفي', 'rep', 'u3'),
    u('r9', 'Hana Mahmoud', 'هنا محمود', 'rep', 'u3'),
    u('r10', 'Mostafa Emad', 'مصطفى عماد', 'rep', 'u4'),
    u('r11', 'Rana Sobhy', 'رنا صبحي', 'rep', 'u4'),
    u('r12', 'Ziad Hamdy', 'زياد حمدي', 'rep', 'u5'),
    u('r13', 'Farida Nasser', 'فريدة ناصر', 'rep', 'u6'),
    u('r14', 'Adham Fathi', 'أدهم فتحي', 'rep', 'u7'),
    u('r15', 'Nourhan Said', 'نورهان سعيد', 'rep', 'u8'),
    u('r16', 'Bassem Wahba', 'باسم وهبة', 'rep', null),
  ];
  const perms = {
    gps: { rep: 'edit', coordinator: 'view', manager: 'view', branch: 'view', gm: 'full' },
    hospitals: { rep: 'view', coordinator: 'full', manager: 'view', branch: 'view', gm: 'full' },
    reports: { rep: 'edit', coordinator: 'edit', manager: 'edit', branch: 'view', gm: 'view' },
    pos: { rep: 'view', coordinator: 'full', manager: 'view', branch: 'view', gm: 'full' },
    commissions: { rep: 'view', coordinator: 'none', manager: 'view', branch: 'view', gm: 'full' },
    users: { rep: 'none', coordinator: 'none', manager: 'none', branch: 'edit', gm: 'full' },
  };
  return { units, users, perms };
}

// Portal strings, as [English, Arabic].
const S = {
  generalManagement: ['General Management', 'الإدارة العامة'],
  navOverview: ['Overview', 'نظرة عامة'],
  navStructure: ['Structure', 'الهيكل'],
  navUsers: ['Users', 'المستخدمون'],
  navRoles: ['Roles', 'الأدوار'],
  allBranches: ['All branches', 'كل الفروع'],
  companyStructure: ['Company structure', 'هيكل الشركة'],
  structureLead: ['{units} units across {branches} branches. Each square is one unit or team.', '{units} وحدات في {branches} فروع. كل مربع يمثل وحدة أو فريقًا.'],
  addUnit: ['+ Add unit', '+ إضافة وحدة'],
  newUnit: ['New unit', 'وحدة جديدة'],
  editUnit: ['Edit unit', 'تعديل الوحدة'],
  directManager: ['Direct manager', 'المدير المباشر'],
  coordinator: ['Coordinator', 'المنسق'],
  salesReps: ['Sales reps', 'مندوبو المبيعات'],
  notAssigned: ['Not assigned', 'غير معيّن'],
  edit: ['Edit', 'تعديل'],
  unitNameEn: ['Unit name (English)', 'اسم الوحدة (بالإنجليزية)'],
  unitNameAr: ['Unit name (Arabic)', 'اسم الوحدة (بالعربية)'],
  unitNameHint: ['e.g. Unit C or Neurology Unit', 'مثال: الوحدة C أو وحدة الأعصاب'],
  branch: ['Branch', 'الفرع'],
  none: ['— None —', '— لا أحد —'],
  repsHint: ['Tick the reps who belong to this unit. Ticking a rep moves them here from their old unit.', 'اختر المندوبين التابعين لهذه الوحدة. اختيار مندوب ينقله من وحدته السابقة.'],
  currently: ['now in {unit}', 'حاليًا في {unit}'],
  save: ['Save', 'حفظ'],
  cancel: ['Cancel', 'إلغاء'],
  nameRequired: ['Enter the unit name', 'أدخل اسم الوحدة'],
  savedUnit: ['Unit saved', 'تم حفظ الوحدة'],
  addedUnit: ['Unit added', 'تمت إضافة الوحدة'],
  savedUser: ['User updated', 'تم تحديث المستخدم'],
  savedPerm: ['Permission updated', 'تم تحديث الصلاحية'],
  overviewTitle: ['Overview', 'نظرة عامة'],
  branches: ['Branches', 'الفروع'],
  units: ['Units', 'الوحدات'],
  users: ['Users', 'المستخدمون'],
  unassignedUsers: ['Users without a unit', 'مستخدمون بلا وحدة'],
  needsAttention: ['Needs attention', 'يحتاج إلى متابعة'],
  allGood: ['Every unit has a manager and a coordinator, and every user is assigned.', 'كل وحدة لها مدير ومنسق، وكل مستخدم معيّن.'],
  unitNoCoord: ['{unit} has no coordinator', '{unit} بدون منسق'],
  unitNoManager: ['{unit} has no direct manager', '{unit} بدون مدير مباشر'],
  userNoUnit: ['{name} ({role}) is not in any unit', '{name} ({role}) غير معيّن في أي وحدة'],
  fix: ['Fix', 'إصلاح'],
  byBranch: ['Units by branch', 'الوحدات حسب الفرع'],
  usersTitle: ['Users', 'المستخدمون'],
  usersLead: ['Choose each person’s role and unit. Branch managers cover a whole branch.', 'حدّد دور كل شخص ووحدته. مدير الفرع مسؤول عن الفرع كله.'],
  role: ['Role', 'الدور'],
  unit: ['Unit', 'الوحدة'],
  scope: ['Sees', 'يرى'],
  allRoles: ['All roles', 'كل الأدوار'],
  searchUsers: ['Search by name', 'ابحث بالاسم'],
  noUsers: ['No users match.', 'لا يوجد مستخدمون مطابقون.'],
  rolesTitle: ['Roles & permissions', 'الأدوار والصلاحيات'],
  rolesLead: ['What each role can do. Changes apply to everyone with that role, in every unit.', 'ما يمكن لكل دور فعله. التغييرات تنطبق على كل من لهم هذا الدور في كل الوحدات.'],
  module: ['Module', 'القسم'],
  role_gm: ['General manager', 'المدير العام'],
  role_branch: ['Branch manager', 'مدير الفرع'],
  role_manager: ['Direct manager', 'المدير المباشر'],
  role_coordinator: ['Coordinator', 'المنسق'],
  role_rep: ['Sales rep', 'مندوب مبيعات'],
  level_none: ['No access', 'بدون صلاحية'],
  level_view: ['View', 'عرض'],
  level_edit: ['Edit', 'تعديل'],
  level_full: ['Full', 'كاملة'],
  scope_gm: ['Whole company', 'الشركة كلها'],
  scope_branch: ['Their branch', 'الفرع الخاص به'],
  scope_manager: ['Their unit', 'وحدته'],
  scope_coordinator: ['Their unit', 'وحدته'],
  scope_rep: ['Own data', 'بياناته فقط'],
  switchRole: ['Switch role', 'تغيير الدور'],
  demoRibbon: ['Demo — changes stay in this browser', 'نسخة تجريبية — التغييرات تبقى في هذا المتصفح'],
  langSwitch: ['Switch language', 'تغيير اللغة'],
};

export function gmT(lang, key, vars) {
  const e = S[key];
  let s = e ? (lang === 'ar' ? e[1] : e[0]) : key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
