import { cookies } from "next/headers";

export type Lang = "bn" | "en";

// প্রতিটি লেখা: [বাংলা, English]
const dict = {
  appName: ["স্কুল ম্যানেজমেন্ট", "School Management"],
  dashboard: ["ড্যাশবোর্ড", "Dashboard"],
  students: ["শিক্ষার্থী", "Students"],
  student: ["শিক্ষার্থী", "Student"],
  teachers: ["শিক্ষক", "Teachers"],
  teacher: ["শিক্ষক", "Teacher"],
  classes: ["ক্লাস ও বিষয়", "Classes & Subjects"],
  class: ["ক্লাস", "Class"],
  section: ["শাখা", "Section"],
  sections: ["শাখা সমূহ", "Sections"],
  subject: ["বিষয়", "Subject"],
  subjects: ["বিষয় সমূহ", "Subjects"],
  attendance: ["হাজিরা", "Attendance"],
  attendanceReport: ["হাজিরা রিপোর্ট", "Attendance Report"],
  exams: ["পরীক্ষা ও রেজাল্ট", "Exams & Results"],
  exam: ["পরীক্ষা", "Exam"],
  fees: ["ফি আদায়", "Fee Collection"],
  feeTypes: ["ফি-র ধরন", "Fee Types"],
  dues: ["বকেয়া তালিকা", "Due List"],
  accounts: ["আয়-ব্যয় হিসাব", "Accounts"],
  users: ["ইউজার", "Users"],
  settings: ["সেটিংস", "Settings"],
  logout: ["লগআউট", "Logout"],
  login: ["লগইন", "Login"],
  email: ["ইমেইল", "Email"],
  password: ["পাসওয়ার্ড", "Password"],
  newPassword: ["নতুন পাসওয়ার্ড (পরিবর্তন না করলে খালি রাখুন)", "New password (leave blank to keep)"],
  name: ["নাম", "Name"],
  role: ["ভূমিকা", "Role"],
  admin: ["অ্যাডমিন", "Admin"],
  save: ["সংরক্ষণ করুন", "Save"],
  saved: ["সফলভাবে সংরক্ষণ হয়েছে", "Saved successfully"],
  deleted: ["মুছে ফেলা হয়েছে", "Deleted"],
  add: ["যোগ করুন", "Add"],
  addNew: ["নতুন যোগ করুন", "Add new"],
  edit: ["এডিট", "Edit"],
  delete: ["মুছুন", "Delete"],
  confirmDelete: ["আপনি কি নিশ্চিতভাবে মুছতে চান?", "Are you sure you want to delete?"],
  cancel: ["বাতিল", "Cancel"],
  search: ["খুঁজুন", "Search"],
  filter: ["ফিল্টার", "Filter"],
  all: ["সব", "All"],
  view: ["দেখুন", "View"],
  print: ["প্রিন্ট করুন", "Print"],
  back: ["ফিরে যান", "Back"],
  actions: ["অ্যাকশন", "Actions"],
  status: ["অবস্থা", "Status"],
  active: ["সক্রিয়", "Active"],
  inactive: ["নিষ্ক্রিয়", "Inactive"],
  noData: ["কোনো তথ্য পাওয়া যায়নি", "No data found"],
  select: ["বাছাই করুন", "Select"],
  selectClass: ["ক্লাস বাছাই করুন", "Select class"],
  date: ["তারিখ", "Date"],
  month: ["মাস", "Month"],
  year: ["সাল", "Year"],
  total: ["মোট", "Total"],
  amount: ["টাকার পরিমাণ", "Amount"],
  note: ["মন্তব্য", "Note"],
  phone: ["ফোন", "Phone"],
  address: ["ঠিকানা", "Address"],
  show: ["দেখান", "Show"],
  language: ["ভাষা", "Language"],
  forbidden: ["এই কাজের অনুমতি আপনার নেই", "You don't have permission for this"],
  errorGeneric: ["কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন", "Something went wrong, please try again"],
  required: ["প্রয়োজনীয় তথ্যগুলো পূরণ করুন", "Please fill the required fields"],

  // login / setup
  loginTitle: ["আপনার অ্যাকাউন্টে লগইন করুন", "Sign in to your account"],
  invalidLogin: ["ইমেইল বা পাসওয়ার্ড ভুল", "Invalid email or password"],
  setupTitle: ["প্রথমবার সেটআপ", "First-time setup"],
  setupDesc: [
    "ডাটাবেস টেবিল তৈরি হবে এবং প্রথম অ্যাডমিন অ্যাকাউন্ট খোলা হবে।",
    "Database tables will be created and the first admin account will be set up.",
  ],
  setupDone: ["সেটআপ আগেই সম্পন্ন হয়েছে। লগইন করুন।", "Setup already completed. Please log in."],
  schoolName: ["প্রতিষ্ঠানের নাম", "Institution name"],
  adminName: ["অ্যাডমিনের নাম", "Admin name"],
  startSetup: ["সেটআপ শুরু করুন", "Run setup"],
  passwordMin: ["পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে", "Password must be at least 6 characters"],

  // dashboard
  totalStudents: ["মোট শিক্ষার্থী", "Total students"],
  totalTeachers: ["মোট শিক্ষক", "Total teachers"],
  todayAttendance: ["আজকের উপস্থিতি", "Today's attendance"],
  monthCollection: ["এ মাসের ফি আদায়", "Fee collected this month"],
  monthExpense: ["এ মাসের খরচ", "Expenses this month"],
  recentPayments: ["সাম্প্রতিক ফি আদায়", "Recent payments"],
  classWiseStudents: ["ক্লাস অনুযায়ী শিক্ষার্থী", "Students by class"],
  notMarked: ["এখনো নেওয়া হয়নি", "Not taken yet"],
  welcome: ["স্বাগতম", "Welcome"],
  quickLinks: ["দ্রুত কাজ", "Quick actions"],

  // students
  admissionNo: ["ভর্তি নং / আইডি", "Admission No / ID"],
  roll: ["রোল", "Roll"],
  fatherName: ["পিতার নাম", "Father's name"],
  motherName: ["মাতার নাম", "Mother's name"],
  dob: ["জন্ম তারিখ", "Date of birth"],
  gender: ["লিঙ্গ", "Gender"],
  male: ["ছেলে", "Male"],
  female: ["মেয়ে", "Female"],
  other: ["অন্যান্য", "Other"],
  bloodGroup: ["রক্তের গ্রুপ", "Blood group"],
  religion: ["ধর্ম", "Religion"],
  guardianPhone: ["অভিভাবকের ফোন", "Guardian phone"],
  admissionDate: ["ভর্তির তারিখ", "Admission date"],
  newStudent: ["নতুন শিক্ষার্থী ভর্তি", "New admission"],
  editStudent: ["শিক্ষার্থীর তথ্য এডিট", "Edit student"],
  studentProfile: ["শিক্ষার্থীর প্রোফাইল", "Student profile"],
  duplicateAdmission: ["এই ভর্তি নম্বর আগে ব্যবহার হয়েছে", "This admission number is already used"],
  searchStudent: ["নাম, আইডি বা ফোন দিয়ে খুঁজুন", "Search by name, ID or phone"],
  autoIdHint: ["খালি রাখলে স্বয়ংক্রিয় আইডি তৈরি হবে", "Leave blank to auto-generate"],
  personalInfo: ["ব্যক্তিগত তথ্য", "Personal information"],
  academicInfo: ["একাডেমিক তথ্য", "Academic information"],
  feeHistory: ["ফি পরিশোধের ইতিহাস", "Fee history"],
  attendanceSummary: ["হাজিরার সারসংক্ষেপ (এ বছর)", "Attendance summary (this year)"],
  results: ["ফলাফল", "Results"],

  // teachers
  designation: ["পদবি", "Designation"],
  qualification: ["শিক্ষাগত যোগ্যতা", "Qualification"],
  joinDate: ["যোগদানের তারিখ", "Joining date"],
  salary: ["বেতন", "Salary"],
  newTeacher: ["নতুন শিক্ষক", "New teacher"],
  editTeacher: ["শিক্ষকের তথ্য এডিট", "Edit teacher"],
  specialSubject: ["বিষয় (বিশেষজ্ঞতা)", "Subject (specialty)"],
  classTeacher: ["শ্রেণি শিক্ষক", "Class teacher"],

  // classes
  className: ["ক্লাসের নাম", "Class name"],
  sortOrder: ["ক্রম", "Order"],
  sectionName: ["শাখার নাম", "Section name"],
  subjectName: ["বিষয়ের নাম", "Subject name"],
  code: ["কোড", "Code"],
  fullMarks: ["পূর্ণমান", "Full marks"],
  passMarks: ["পাস নম্বর", "Pass marks"],
  addClass: ["নতুন ক্লাস", "Add class"],
  addSection: ["শাখা যোগ", "Add section"],
  addSubject: ["বিষয় যোগ", "Add subject"],
  manage: ["ব্যবস্থাপনা", "Manage"],
  none: ["নেই", "None"],

  // attendance
  takeAttendance: ["হাজিরা নিন", "Take attendance"],
  present: ["উপস্থিত", "Present"],
  absent: ["অনুপস্থিত", "Absent"],
  late: ["দেরি", "Late"],
  leave: ["ছুটি", "Leave"],
  markAllPresent: ["সবাইকে উপস্থিত করুন", "Mark all present"],
  saveAttendance: ["হাজিরা সংরক্ষণ করুন", "Save attendance"],
  loadStudents: ["শিক্ষার্থী তালিকা আনুন", "Load students"],
  percentage: ["শতকরা", "Percentage"],
  days: ["দিন", "Days"],
  monthlyReport: ["মাসিক রিপোর্ট", "Monthly report"],

  // exams
  examName: ["পরীক্ষার নাম", "Exam name"],
  startDate: ["শুরুর তারিখ", "Start date"],
  addExam: ["নতুন পরীক্ষা", "Add exam"],
  enterMarks: ["নম্বর এন্ট্রি", "Enter marks"],
  marks: ["প্রাপ্ত নম্বর", "Marks"],
  tabulation: ["ফলাফল তালিকা", "Tabulation sheet"],
  marksheet: ["মার্কশিট", "Marksheet"],
  gpa: ["জিপিএ", "GPA"],
  grade: ["গ্রেড", "Grade"],
  gradePoint: ["গ্রেড পয়েন্ট", "Grade point"],
  position: ["মেধাক্রম", "Position"],
  totalMarks: ["মোট নম্বর", "Total marks"],
  pass: ["পাস", "Pass"],
  fail: ["ফেল", "Fail"],
  incomplete: ["অসম্পূর্ণ", "Incomplete"],
  passed: ["পাস করেছে", "Passed"],
  failed: ["ফেল করেছে", "Failed"],
  saveMarks: ["নম্বর সংরক্ষণ করুন", "Save marks"],
  noSubjects: ["এই ক্লাসে কোনো বিষয় যোগ করা হয়নি। আগে 'ক্লাস ও বিষয়' থেকে বিষয় যোগ করুন।", "No subjects for this class. Add subjects from 'Classes & Subjects' first."],
  marksHint: ["খালি রাখলে নম্বর মুছে যাবে / এন্ট্রি হবে না", "Leave blank to skip / remove"],
  invalidMarks: ["কিছু নম্বর পূর্ণমানের বেশি ছিল — সেগুলো বাদ দেওয়া হয়েছে", "Some marks exceeded full marks and were skipped"],
  result: ["ফলাফল", "Result"],
  gradingScale: ["গ্রেডিং পদ্ধতি", "Grading scale"],
  principal: ["প্রধান শিক্ষক", "Head teacher"],
  signature: ["স্বাক্ষর", "Signature"],
  passRate: ["পাসের হার", "Pass rate"],

  // fees
  collectFee: ["ফি আদায় করুন", "Collect fee"],
  feeType: ["ফি-র ধরন", "Fee type"],
  feeName: ["ফি-র নাম", "Fee name"],
  frequency: ["ধরন", "Frequency"],
  monthly: ["মাসিক", "Monthly"],
  oneTime: ["এককালীন", "One-time"],
  allClasses: ["সব ক্লাস", "All classes"],
  discount: ["ছাড়", "Discount"],
  paid: ["পরিশোধিত", "Paid"],
  payable: ["প্রদেয়", "Payable"],
  method: ["পরিশোধের মাধ্যম", "Payment method"],
  cash: ["নগদ", "Cash"],
  bkash: ["বিকাশ", "bKash"],
  nagad: ["নগদ (মোবাইল)", "Nagad"],
  bank: ["ব্যাংক", "Bank"],
  receipt: ["রসিদ", "Receipt"],
  receiptNo: ["রসিদ নং", "Receipt No"],
  moneyReceipt: ["টাকা প্রাপ্তির রসিদ", "Money Receipt"],
  receivedBy: ["গ্রহণকারী", "Received by"],
  payments: ["আদায়ের তালিকা", "Payments"],
  addFeeType: ["নতুন ফি-র ধরন", "Add fee type"],
  dueMonth: ["কোন মাসের বকেয়া", "Due for month"],
  dueAmount: ["বকেয়া", "Due"],
  totalDue: ["মোট বকেয়া", "Total due"],
  findStudent: ["শিক্ষার্থী খুঁজুন (আইডি / নাম / ফোন)", "Find student (ID / name / phone)"],
  selectStudentFirst: ["প্রথমে শিক্ষার্থী খুঁজে বাছাই করুন", "Search and pick a student first"],
  alreadyPaid: ["এই মাসের এই ফি আগেই পরিশোধ করা হয়েছে", "This fee is already paid for this month"],
  noFeeTypes: ["কোনো ফি-র ধরন নেই — আগে 'ফি-র ধরন' যোগ করুন", "No fee types yet — add fee types first"],
  thanks: ["ধন্যবাদ", "Thank you"],
  inWords: ["কম্পিউটারে তৈরি রসিদ — স্বাক্ষরের প্রয়োজন নেই", "Computer generated receipt"],

  // accounts
  income: ["আয়", "Income"],
  expense: ["ব্যয়", "Expense"],
  expenses: ["ব্যয়ের তালিকা", "Expenses"],
  otherIncome: ["অন্যান্য আয়", "Other income"],
  feeIncome: ["ফি থেকে আয়", "Fee income"],
  balance: ["ব্যালেন্স", "Balance"],
  title: ["বিবরণ", "Title"],
  category: ["খাত", "Category"],
  addExpense: ["ব্যয় যোগ করুন", "Add expense"],
  addIncome: ["আয় যোগ করুন", "Add income"],
  summary: ["সারসংক্ষেপ", "Summary"],
  from: ["থেকে", "From"],
  to: ["পর্যন্ত", "To"],

  // users / settings
  addUser: ["নতুন ইউজার", "Add user"],
  linkedTeacher: ["সংযুক্ত শিক্ষক", "Linked teacher"],
  duplicateEmail: ["এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট আছে", "An account with this email already exists"],
  cannotDeleteSelf: ["নিজের অ্যাকাউন্ট মুছতে পারবেন না", "You cannot delete your own account"],
  schoolInfo: ["প্রতিষ্ঠানের তথ্য", "Institution information"],
  eiin: ["EIIN নম্বর", "EIIN number"],
  established: ["প্রতিষ্ঠাকাল", "Established"],
  principalName: ["প্রধান শিক্ষকের নাম", "Head teacher's name"],
  myAccount: ["আমার অ্যাকাউন্ট", "My account"],
  currentPassword: ["বর্তমান পাসওয়ার্ড", "Current password"],
  changePassword: ["পাসওয়ার্ড পরিবর্তন", "Change password"],
  wrongPassword: ["বর্তমান পাসওয়ার্ড সঠিক নয়", "Current password is incorrect"],

  // routine
  routine: ["ক্লাস রুটিন", "Class Routine"],
  teacherRoutine: ["শিক্ষকের রুটিন", "Teacher Routine"],
  myRoutine: ["আমার রুটিন", "My routine"],
  periods: ["পিরিয়ড সমূহ", "Periods"],
  period: ["পিরিয়ড", "Period"],
  periodName: ["পিরিয়ডের নাম", "Period name"],
  startTime: ["শুরু", "Start"],
  endTime: ["শেষ", "End"],
  addPeriod: ["পিরিয়ড যোগ", "Add period"],
  noPeriods: ["আগে নিচ থেকে পিরিয়ড (সময়সূচি) যোগ করুন", "Add periods (time slots) below first"],
  day: ["বার", "Day"],
  sat: ["শনিবার", "Saturday"],
  sun: ["রবিবার", "Sunday"],
  mon: ["সোমবার", "Monday"],
  tue: ["মঙ্গলবার", "Tuesday"],
  wed: ["বুধবার", "Wednesday"],
  thu: ["বৃহস্পতিবার", "Thursday"],
  saveRoutine: ["রুটিন সংরক্ষণ করুন", "Save routine"],
  teacherConflict: [
    "রুটিন সংরক্ষণ হয়েছে, তবে একই শিক্ষকের একই সময়ে একাধিক ক্লাস পড়েছে — শিক্ষকের রুটিন দেখে ঠিক করুন",
    "Routine saved, but a teacher is double-booked at the same time — check the teacher routine",
  ],
  wholeClass: ["পুরো ক্লাস (শাখা ছাড়া)", "Whole class (no section)"],
  selectTeacher: ["শিক্ষক বাছাই করুন", "Select teacher"],
  doubleBooked: ["একই সময়ে একাধিক ক্লাস!", "Double-booked!"],

  // notices
  notices: ["নোটিশ বোর্ড", "Notice Board"],
  notice: ["নোটিশ", "Notice"],
  addNotice: ["নতুন নোটিশ", "New notice"],
  editNotice: ["নোটিশ এডিট", "Edit notice"],
  noticeTitle: ["শিরোনাম", "Title"],
  noticeBody: ["বিস্তারিত", "Details"],
  publicNotice: ["ওয়েবসাইটে সবার জন্য দেখান", "Show on public website"],
  internalOnly: ["শুধু স্টাফদের জন্য", "Staff only"],
  pinned: ["উপরে পিন করুন", "Pin to top"],
  latestNotices: ["সাম্প্রতিক নোটিশ", "Latest notices"],
  viewAll: ["সব দেখুন", "View all"],
  readMore: ["বিস্তারিত পড়ুন", "Read more"],

  // public site / publish
  publish: ["প্রকাশ করুন", "Publish"],
  unpublish: ["প্রকাশ বন্ধ করুন", "Unpublish"],
  published: ["প্রকাশিত", "Published"],
  draft: ["অপ্রকাশিত", "Not published"],
  publishHint: [
    "প্রকাশ করলে অভিভাবকরা ওয়েবসাইট থেকে এই পরীক্ষার রেজাল্ট দেখতে পারবেন",
    "Once published, parents can view this exam's results on the public website",
  ],
  publicSite: ["ওয়েবসাইট", "Website"],
  home: ["হোম", "Home"],
  resultSearch: ["রেজাল্ট দেখুন", "Check result"],
  resultSearchDesc: [
    "পরীক্ষা বাছাই করে ভর্তি নম্বর দিন, অথবা ক্লাস ও রোল দিন",
    "Pick the exam and enter the admission number, or the class and roll",
  ],
  orClassRoll: ["অথবা ক্লাস ও রোল দিয়ে", "Or by class and roll"],
  resultNotFound: ["এই তথ্যে কোনো রেজাল্ট পাওয়া যায়নি", "No result found for this information"],
  multipleMatch: ["একাধিক শিক্ষার্থী মিলেছে — শাখা বাছাই করুন বা ভর্তি নম্বর দিন", "Multiple students matched — pick a section or use the admission number"],
  noPublishedExam: ["এখনো কোনো রেজাল্ট প্রকাশ করা হয়নি", "No results have been published yet"],
  staffLogin: ["স্টাফ লগইন", "Staff login"],
  publishedResults: ["প্রকাশিত রেজাল্ট", "Published results"],
} as const satisfies Record<string, readonly [string, string]>;

export type TKey = keyof typeof dict;
export type T = (key: TKey) => string;

export async function getLang(): Promise<Lang> {
  const jar = await cookies();
  return jar.get("lang")?.value === "en" ? "en" : "bn";
}

export function makeT(lang: Lang): T {
  return (key) => {
    const entry = dict[key];
    if (!entry) return key;
    return lang === "en" ? entry[1] : entry[0];
  };
}

export async function getI18n() {
  const lang = await getLang();
  return { lang, t: makeT(lang) };
}

export function isTKey(k: string): k is TKey {
  return k in dict;
}

/** ক্লায়েন্ট কম্পোনেন্টে পাঠানোর জন্য পুরো অনুবাদ টেবিল */
export function allMessages(lang: Lang): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of Object.keys(dict) as TKey[]) out[k] = lang === "en" ? dict[k][1] : dict[k][0];
  return out;
}
