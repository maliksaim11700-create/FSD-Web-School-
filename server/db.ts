import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface TeacherRow {
  id: string;
  teacher_code: string;
  name: string;
  email: string;
  password_hash: string | null;
  phone: string;
  department: string;
  designation: string;
  qualification: string;
  bio: string;
  avatar_url: string;
  two_factor_enabled: boolean;
  language: 'en' | 'ur';
  theme: 'light' | 'dark';
  address?: string;
  applying_for?: string;
  created_at: string;
}

export interface AdminAuthConfig {
  name: string;
  email: string;
  password_hash: string | null;
}

export interface TeacherApplicationRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  phone: string;
  address: string;
  degree: string;
  applying_for: string;
  bio: string;
  avatar_url: string;
  document_url: string | null;
  document_name: string | null;
  status: 'Pending' | 'Approved' | 'Rejected';
  admin_note: string;
  created_teacher_id: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface AdminNotificationRow {
  id: string;
  application_id: string | null;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface SiteImages {
  heroStudents: string;
  campusBuilding: string;
  programEarlyYears: string;
  programPrimary: string;
  programMiddle: string;
  programHigh: string;
  programCocurricular: string;
  admissionsStudents: string;
}

export type AnimationPreset = 'fade-up' | 'slide-left' | 'zoom-in' | 'soft-bounce' | 'none';
export type AnimationSpeed = 'fast' | 'normal' | 'slow';

export interface SiteSettings {
  schoolName: string;
  campusLabel: string;
  crestLetter: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  officeHours: string;
  headerApplyButton: string;
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroTagline: string;
  heroSubtitle: string;
  heroPrimaryButton: string;
  heroSecondaryButton: string;
  exploreEyebrow: string;
  exploreTitle: string;
  aboutEyebrow: string;
  aboutTitleLine1: string;
  aboutTitleLine2: string;
  aboutDescription: string;
  academicsEyebrow: string;
  academicsTitle: string;
  academicsSubtitle: string;
  admissionsEyebrow: string;
  admissionsTitle: string;
  admissionsSubtitle: string;
  admissionsPrimaryButton: string;
  admissionsSecondaryButton: string;
  footerTagline: string;
  copyrightText: string;
  welcomeEnabled: boolean;
  welcomePrefix: string;
  welcomeSubtext: string;
  welcomeDurationMs: number;
  animationPreset: AnimationPreset;
  animationSpeed: AnimationSpeed;
  images: SiteImages;
  updated_at: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  schoolName: 'FSD Web School',
  campusLabel: 'Faisalabad Campus',
  crestLetter: 'F',
  logoUrl: '/assets/aistudio/e98876b5-7837-4a79-8147-78527a8d3301_9e85b43f.png',
  address: '123 Education Lane, Faisalabad',
  phone: '+92 (41) 555-1234',
  email: 'info@fsdwebschool.edu',
  officeHours: 'Monday – Friday, 7:45 AM – 4:30 PM',
  headerApplyButton: 'Apply Now',
  heroEyebrow: 'Admissions Open · 2027–28 Academic Year',
  heroTitleLine1: 'Inspiring Minds.',
  heroTitleLine2: 'Shaping Futures.',
  heroTagline: 'Empowering Young Innovators for a Digital Tomorrow',
  heroSubtitle:
    "A nurturing environment where students learn, grow, and thrive to become tomorrow's leaders.",
  heroPrimaryButton: 'Discover Our School',
  heroSecondaryButton: 'Watch Video',
  exploreEyebrow: 'Explore Our Campus',
  exploreTitle: 'Discover Our School',
  aboutEyebrow: 'About Our School',
  aboutTitleLine1: 'Excellence in Education',
  aboutTitleLine2: 'Character for Life',
  aboutDescription:
    'We believe in developing curious minds, strong values, and confident individuals ready to make a difference in the world.',
  academicsEyebrow: 'Academics',
  academicsTitle: 'Discover Our Programs',
  academicsSubtitle:
    'A comprehensive curriculum designed to inspire and challenge every learner.',
  admissionsEyebrow: 'Admissions',
  admissionsTitle: 'Begin Your Journey Toward a Bright Future',
  admissionsSubtitle:
    'Join a community where your child will be inspired, supported, and empowered to achieve their academic and personal dreams. Applications for the 2027–28 academic year are open.',
  admissionsPrimaryButton: 'Apply Now',
  admissionsSecondaryButton: 'Schedule a Tour',
  footerTagline:
    'Inspiring minds, shaping futures, and building a better tomorrow through holistic education and modern web engineering at FSD Web School.',
  copyrightText: '© 2026 FSD Web School. All Rights Reserved.',
  welcomeEnabled: true,
  welcomePrefix: 'Welcome to',
  welcomeSubtext: 'Inspiring Minds · Shaping Futures',
  welcomeDurationMs: 2200,
  animationPreset: 'fade-up',
  animationSpeed: 'normal',
  images: {
    heroStudents: '/assets/aistudio/bff4822584aa20e4b575e5228fa6b2db_f28705eb.jpg',
    campusBuilding: '/src/assets/images/campus_building_1798027947959.jpg',
    programEarlyYears: '/src/assets/images/program_early_years_1798027949542.jpg',
    programPrimary: '/src/assets/images/program_primary_1798027949531.jpg',
    programMiddle:
      'https://lh3.googleusercontent.com/aida/ALJJyrBupP8bBCp-xyF035iwo-eLWG0sHzUAuoF1FYKuH5lTfQZYx_UYFTTCPPjMUIAiDLFChg_bcvWsmT3R95euJ6DtE5BLQhcz9CE4Q0qyjbx-OTFXTO7r6RMJT7Ik88K3ROdXW_jYd3oQQPZNBJcwI26dotDlSmg540YELqNEEimN_cf1Os3QzwHvpODgsPoZ9lPIx61HCbuI-EuwU0fBSLG-CdNc1MXthyV3bsT6fDloT7x6BpHm84ptfA',
    programHigh: '/src/assets/images/program_high_1798027952145.jpg',
    programCocurricular:
      'https://lh3.googleusercontent.com/aida/ALJJyrB_R_uJa05RCxTAh4PMz_v6Sh0i0dAocPMMr0Po1VdSj3nafU6Andv_8uJ6sFtEkuIWZmY_TH4mNztVTCxBfyd0soHbbG62sfOat0Ay7vx0lquJypyTabH4x7HCFJyYhzgbWG2yYhwMJo359sMTAygoxSvnmyHkCp7u9OxaFwLJjM5KIk1647E4S91QMiQcaxO7e7lAzc2hRo3ovqJq_5FzQXrvsGSoT-iGR5N9XFZ1T8f0RMd7uCYOwO5lLyPfkA',
    admissionsStudents: '/src/assets/images/admissions_students_1798027951342.jpg',
  },
  updated_at: new Date().toISOString(),
};

export interface ClassRow {
  id: string;
  name: string;
  grade: number;
  room: string;
}

export interface SectionRow {
  id: string;
  class_id: string;
  name: string;
}

export interface SubjectRow {
  id: string;
  code: string;
  name: string;
  class_id: string;
  teacher_id: string;
  description: string;
  syllabus_progress: number;
  meet_link: string;
  zoom_link: string;
}

export interface ParentRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  occupation: string;
}

export interface StudentRow {
  id: string;
  roll_number: string;
  name: string;
  email: string;
  gender: string;
  date_of_birth: string;
  address: string;
  class_id: string;
  section_id: string;
  admission_date: string;
  password_hash?: string | null;
}

export interface ClassStudentRow {
  id: string;
  class_id: string;
  section_id: string;
  student_id: string;
}

export interface ParentStudentRow {
  id: string;
  parent_id: string;
  student_id: string;
  relationship: string;
}

export interface AttendanceRow {
  id: string;
  student_id: string;
  teacher_id: string;
  class_id: string;
  date: string;
  status: 'Present' | 'Absent' | 'Leave' | 'Late';
  note?: string;
}

export interface HomeworkRow {
  id: string;
  teacher_id: string;
  class_id: string;
  subject: string;
  title: string;
  description: string;
  file: string | null;
  file_name: string | null;
  marks: number;
  due_date: string;
  status: 'Active' | 'Closed';
  created_at: string;
}

export interface AssignmentRow {
  id: string;
  teacher_id: string;
  class_id: string;
  subject: string;
  title: string;
  description: string;
  file: string | null;
  file_name: string | null;
  file_type: 'pdf' | 'image' | 'doc' | null;
  deadline: string;
  marks: number;
  created_at: string;
}

export interface AssignmentSubmissionRow {
  id: string;
  assignment_id: string;
  student_id: string;
  file: string | null;
  file_name: string | null;
  submitted_at: string;
  marks_obtained: number | null;
  feedback: string;
  status: 'Submitted' | 'Graded' | 'Late';
}

export interface ExamRow {
  id: string;
  teacher_id: string;
  class_id: string;
  subject: string;
  title: string;
  exam_type: 'Test' | 'Quiz' | 'Mid Term' | 'Final Term';
  exam_date: string;
  duration_minutes: number;
  total_marks: number;
  status: 'Upcoming' | 'Completed';
}

export interface ExamResultRow {
  id: string;
  exam_id: string;
  student_id: string;
  marks_obtained: number;
  grade: string;
  remarks: string;
}

export interface MarksRow {
  id: string;
  student_id: string;
  teacher_id: string;
  class_id: string;
  subject: string;
  term: 'Mid Term' | 'Final Term' | 'Monthly Test';
  marks: number;
  total_marks: number;
  updated_at: string;
}

export interface TimetableRow {
  id: string;
  teacher_id: string;
  class_id: string;
  section_id: string;
  subject: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  start_time: string;
  end_time: string;
  room: string;
  meet_link: string;
  zoom_link: string;
}

export interface NoticeRow {
  id: string;
  teacher_id: string;
  title: string;
  content: string;
  audience: 'All' | 'Students' | 'Parents' | 'Grade 9' | 'Grade 10';
  priority: 'Normal' | 'Important';
  created_at: string;
  updated_at: string;
}

export interface MessageRow {
  id: string;
  sender: string;
  sender_role: 'teacher' | 'principal' | 'parent' | 'student';
  receiver: string;
  receiver_role: 'teacher' | 'principal' | 'parent' | 'student';
  thread_id: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface NotificationRow {
  id: string;
  teacher_id: string;
  type: 'homework' | 'exam' | 'leave' | 'message' | 'system';
  title: string;
  body: string;
  read: boolean;
  created_at: string;
}

export interface ResourceRow {
  id: string;
  teacher_id: string;
  class_id: string;
  subject: string;
  title: string;
  resource_type: 'PDF' | 'Notes' | 'Video' | 'PPT';
  description: string;
  file: string | null;
  file_name: string | null;
  external_url: string | null;
  created_at: string;
}

export interface TeacherLeaveRow {
  id: string;
  teacher_id: string;
  leave_type: 'Sick Leave' | 'Casual Leave' | 'Academic Duty' | 'Emergency';
  start_date: string;
  end_date: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approved_by: string | null;
  created_at: string;
}

export interface HeadAnnouncementRow {
  id: string;
  title: string;
  content: string;
  audience: 'teachers' | 'students' | 'both';
  category: 'General' | 'Holiday' | 'Datesheet' | 'Exam' | 'Event';
  event_date: string | null;
  attachment_url: string | null;
  attachment_name: string | null;
  created_by: string;
  created_at: string;
}

export interface ClassInchargeRow {
  id: string;
  teacher_id: string;
  class_id: string;
  section_id: string;
  assigned_by: string;
  assigned_at: string;
}

export interface ResultSubjectEntry {
  name: string;
  obtained: number;
  total: number;
}

export interface PublishedResultRow {
  id: string;
  student_name: string;
  roll_number: string;
  class_id: string;
  section_id: string;
  exam_title: string;
  exam_term: 'Monthly Test' | 'Mid Term' | 'Final Term' | 'Quiz';
  subjects: ResultSubjectEntry[];
  total_obtained: number;
  total_marks: number;
  percentage: number;
  grade: string;
  status: 'Pass' | 'Fail';
  remarks: string;
  published_by_teacher_id: string;
  published_by_name: string;
  published_at: string;
}

export interface StudentLeaveRow {
  id: string;
  student_id: string;
  student_name: string;
  roll_number: string;
  class_id: string;
  section_id: string;
  send_to: 'incharge' | 'head' | 'both';
  start_date: string;
  end_date: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  reviewed_by: string | null;
  reviewer_note: string;
  created_at: string;
  reviewed_at: string | null;
}

export interface SchoolDatabase {
  teachers: TeacherRow[];
  classes: ClassRow[];
  sections: SectionRow[];
  subjects: SubjectRow[];
  parents: ParentRow[];
  students: StudentRow[];
  class_students: ClassStudentRow[];
  parent_student: ParentStudentRow[];
  attendance: AttendanceRow[];
  homeworks: HomeworkRow[];
  assignments: AssignmentRow[];
  assignment_submissions: AssignmentSubmissionRow[];
  exams: ExamRow[];
  exam_results: ExamResultRow[];
  marks: MarksRow[];
  timetable: TimetableRow[];
  notices: NoticeRow[];
  messages: MessageRow[];
  notifications: NotificationRow[];
  resources: ResourceRow[];
  teacher_leave: TeacherLeaveRow[];
  admin_auth: AdminAuthConfig;
  teacher_applications: TeacherApplicationRow[];
  admin_notifications: AdminNotificationRow[];
  site_settings: SiteSettings;
  head_announcements: HeadAnnouncementRow[];
  class_incharges: ClassInchargeRow[];
  published_results: PublishedResultRow[];
  student_leaves: StudentLeaveRow[];
}

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'fsd_school_db.json');

export function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string | null): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function calculateGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 40) return 'D';
  return 'F';
}

function getTodayIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function createSeedDatabase(): SchoolDatabase {
  const teacherId = 't-101';
  const today = getTodayIso(0);
  const yesterday = getTodayIso(-1);
  const twoDaysAgo = getTodayIso(-2);
  const threeDaysAgo = getTodayIso(-3);
  const fourDaysAgo = getTodayIso(-4);

  const students: StudentRow[] = [
    { id: 's-1', roll_number: 'FSD-09A-01', name: 'Ayesha Rahman', email: 'ayesha.rahman@fsdwebschool.edu', gender: 'Female', date_of_birth: '2011-03-14', address: '18 Canal Road, Faisalabad', class_id: 'c-9', section_id: 'sec-9a', admission_date: '2022-08-15' },
    { id: 's-2', roll_number: 'FSD-09A-02', name: 'Bilal Ahmed', email: 'bilal.ahmed@fsdwebschool.edu', gender: 'Male', date_of_birth: '2011-07-02', address: '44 Peoples Colony, Faisalabad', class_id: 'c-9', section_id: 'sec-9a', admission_date: '2021-08-12' },
    { id: 's-3', roll_number: 'FSD-09A-03', name: 'Zainab Tariq', email: 'zainab.tariq@fsdwebschool.edu', gender: 'Female', date_of_birth: '2011-01-25', address: '9 Civil Lines, Faisalabad', class_id: 'c-9', section_id: 'sec-9a', admission_date: '2020-09-01' },
    { id: 's-4', roll_number: 'FSD-09A-04', name: 'Hamza Siddiqui', email: 'hamza.siddiqui@fsdwebschool.edu', gender: 'Male', date_of_birth: '2011-09-19', address: '112 Madina Town, Faisalabad', class_id: 'c-9', section_id: 'sec-9a', admission_date: '2022-08-15' },
    { id: 's-5', roll_number: 'FSD-09A-05', name: 'Fatima Malik', email: 'fatima.malik@fsdwebschool.edu', gender: 'Female', date_of_birth: '2011-11-08', address: '27 Batala Colony, Faisalabad', class_id: 'c-9', section_id: 'sec-9a', admission_date: '2019-08-20' },
    { id: 's-6', roll_number: 'FSD-09A-06', name: 'Usman Farooq', email: 'usman.farooq@fsdwebschool.edu', gender: 'Male', date_of_birth: '2011-05-30', address: '63 Eden Gardens, Faisalabad', class_id: 'c-9', section_id: 'sec-9a', admission_date: '2023-08-10' },
    { id: 's-7', roll_number: 'FSD-10A-01', name: 'Mariam Iqbal', email: 'mariam.iqbal@fsdwebschool.edu', gender: 'Female', date_of_birth: '2010-02-11', address: '51 Kohinoor City, Faisalabad', class_id: 'c-10', section_id: 'sec-10a', admission_date: '2021-08-12' },
    { id: 's-8', roll_number: 'FSD-10A-02', name: 'Hassan Raza', email: 'hassan.raza@fsdwebschool.edu', gender: 'Male', date_of_birth: '2010-06-21', address: '78 Susan Road, Faisalabad', class_id: 'c-10', section_id: 'sec-10a', admission_date: '2020-08-18' },
    { id: 's-9', roll_number: 'FSD-10A-03', name: 'Hina Chaudhry', email: 'hina.chaudhry@fsdwebschool.edu', gender: 'Female', date_of_birth: '2010-10-04', address: '15 Jinnah Colony, Faisalabad', class_id: 'c-10', section_id: 'sec-10a', admission_date: '2019-08-20' },
    { id: 's-10', roll_number: 'FSD-10A-04', name: 'Saad Nawaz', email: 'saad.nawaz@fsdwebschool.edu', gender: 'Male', date_of_birth: '2010-04-17', address: '34 Gulberg, Faisalabad', class_id: 'c-10', section_id: 'sec-10a', admission_date: '2022-08-15' },
  ];

  const parents: ParentRow[] = [
    { id: 'p-1', name: 'Tariq Rahman', email: 'tariq.rahman@example.com', phone: '+92 300 5550101', occupation: 'Civil Engineer' },
    { id: 'p-2', name: 'Nadia Ahmed', email: 'nadia.ahmed@example.com', phone: '+92 300 5550102', occupation: 'Pediatrician' },
    { id: 'p-3', name: 'Kamran Tariq', email: 'kamran.tariq@example.com', phone: '+92 300 5550103', occupation: 'Textile Exporter' },
    { id: 'p-4', name: 'Imran Siddiqui', email: 'imran.siddiqui@example.com', phone: '+92 300 5550104', occupation: 'Architect' },
    { id: 'p-5', name: 'Shazia Malik', email: 'shazia.malik@example.com', phone: '+92 300 5550105', occupation: 'University Lecturer' },
    { id: 'p-6', name: 'Farooq Mahmood', email: 'farooq.m@example.com', phone: '+92 300 5550106', occupation: 'Software Director' },
    { id: 'p-7', name: 'Salma Iqbal', email: 'salma.iqbal@example.com', phone: '+92 300 5550107', occupation: 'Chartered Accountant' },
    { id: 'p-8', name: 'Waseem Raza', email: 'waseem.raza@example.com', phone: '+92 300 5550108', occupation: 'Business Owner' },
    { id: 'p-9', name: 'Asma Chaudhry', email: 'asma.c@example.com', phone: '+92 300 5550109', occupation: 'Pharmacist' },
    { id: 'p-10', name: 'Arif Nawaz', email: 'arif.nawaz@example.com', phone: '+92 300 5550110', occupation: 'Agronomist' },
  ];

  const attendanceDates = [fourDaysAgo, threeDaysAgo, twoDaysAgo, yesterday, today];
  const attendance: AttendanceRow[] = [];
  let attCounter = 1;
  for (const date of attendanceDates) {
    students.forEach((student, idx) => {
      let status: AttendanceRow['status'] = 'Present';
      if (date === yesterday && idx === 3) status = 'Absent';
      else if (date === twoDaysAgo && idx === 1) status = 'Late';
      else if (date === threeDaysAgo && idx === 5) status = 'Leave';
      else if (date === today && idx === 5) status = 'Late';
      else if (date === today && idx === 3) status = 'Leave';
      attendance.push({
        id: `att-${attCounter++}`,
        student_id: student.id,
        teacher_id: teacherId,
        class_id: student.class_id,
        date,
        status,
        note: status === 'Leave' ? 'Medical appointment approved' : status === 'Late' ? 'Arrived 10 min after bell' : '',
      });
    });
  }

  const marks: MarksRow[] = [];
  const baseScores = [92, 81, 88, 74, 95, 79, 89, 83, 91, 77];
  let mCounter = 1;
  for (const student of students) {
    const idx = students.indexOf(student);
    const base = baseScores[idx];
    const subjects = student.class_id === 'c-9' ? ['Computer Science', 'Web Development', 'Mathematics'] : ['Computer Science', 'Web Development', 'Physics'];
    for (const subject of subjects) {
      marks.push({
        id: `m-${mCounter++}`,
        student_id: student.id,
        teacher_id: teacherId,
        class_id: student.class_id,
        subject,
        term: 'Monthly Test',
        marks: Math.min(100, Math.max(45, base - (subject === 'Mathematics' ? 4 : 0))),
        total_marks: 100,
        updated_at: twoDaysAgo,
      });
      marks.push({
        id: `m-${mCounter++}`,
        student_id: student.id,
        teacher_id: teacherId,
        class_id: student.class_id,
        subject,
        term: 'Mid Term',
        marks: Math.min(100, Math.max(48, base + (subject === 'Web Development' ? 3 : -2))),
        total_marks: 100,
        updated_at: fourDaysAgo,
      });
    }
  }

  const envInitial = process.env.TEACHER_INITIAL_PASSWORD?.trim();

  return {
    teachers: [
      {
        id: teacherId,
        teacher_code: 'T-101',
        name: 'Sara Khan',
        email: 'sara.khan@fsdwebschool.edu',
        password_hash: envInitial ? hashPassword(envInitial) : null,
        phone: '+92 300 4449910',
        department: 'Computer Science & Web Engineering',
        designation: 'Senior Faculty Lead',
        qualification: 'M.S. Computer Science',
        bio: 'Dedicated educator specializing in full-stack web fundamentals, algorithmic thinking, and project-based STEM learning at FSD Web School.',
        avatar_url: '',
        two_factor_enabled: false,
        language: 'en',
        theme: 'light',
        created_at: '2020-08-01',
      },
    ],
    classes: [
      { id: 'c-9', name: 'Grade 9', grade: 9, room: 'Lab 204' },
      { id: 'c-10', name: 'Grade 10', grade: 10, room: 'Lab 301' },
    ],
    sections: [
      { id: 'sec-9a', class_id: 'c-9', name: 'Section A' },
      { id: 'sec-10a', class_id: 'c-10', name: 'Section A' },
    ],
    subjects: [
      {
        id: 'sub-cs9',
        code: 'CS-109',
        name: 'Computer Science',
        class_id: 'c-9',
        teacher_id: teacherId,
        description: 'Foundations of logic gates, algorithms, data representation, and structured problem solving.',
        syllabus_progress: 68,
        meet_link: 'https://meet.google.com/fsd-cs9-room',
        zoom_link: 'https://zoom.us/j/9012345678',
      },
      {
        id: 'sub-web9',
        code: 'WEB-109',
        name: 'Web Development',
        class_id: 'c-9',
        teacher_id: teacherId,
        description: 'Semantic HTML5, responsive CSS layouts, Tailwind fundamentals, and interactive JavaScript.',
        syllabus_progress: 74,
        meet_link: 'https://meet.google.com/fsd-web9-lab',
        zoom_link: 'https://zoom.us/j/9012345679',
      },
      {
        id: 'sub-web10',
        code: 'WEB-210',
        name: 'Web Development',
        class_id: 'c-10',
        teacher_id: teacherId,
        description: 'Component-driven frontend architecture, REST APIs, forms validation, and deployment workflows.',
        syllabus_progress: 62,
        meet_link: 'https://meet.google.com/fsd-web10-lab',
        zoom_link: 'https://zoom.us/j/9012345680',
      },
      {
        id: 'sub-cs10',
        code: 'CS-210',
        name: 'Computer Science',
        class_id: 'c-10',
        teacher_id: teacherId,
        description: 'Databases, networking basics, cybersecurity awareness, and senior capstone engineering.',
        syllabus_progress: 55,
        meet_link: 'https://meet.google.com/fsd-cs10-room',
        zoom_link: 'https://zoom.us/j/9012345681',
      },
    ],
    parents,
    students,
    class_students: students.map((s, idx) => ({
      id: `cs-${idx + 1}`,
      class_id: s.class_id,
      section_id: s.section_id,
      student_id: s.id,
    })),
    parent_student: students.map((s, idx) => ({
      id: `ps-${idx + 1}`,
      parent_id: parents[idx].id,
      student_id: s.id,
      relationship: idx % 2 === 0 ? 'Father' : 'Mother',
    })),
    attendance,
    homeworks: [
      {
        id: 'hw-1',
        teacher_id: teacherId,
        class_id: 'c-9',
        subject: 'Web Development',
        title: 'Build a Semantic Portfolio Header',
        description: 'Create an accessible HTML5 header and navigation bar using flexbox and responsive mobile spacing.',
        file: null,
        file_name: null,
        marks: 20,
        due_date: getTodayIso(3),
        status: 'Active',
        created_at: yesterday,
      },
      {
        id: 'hw-2',
        teacher_id: teacherId,
        class_id: 'c-10',
        subject: 'Computer Science',
        title: 'Flowchart for Binary Search Algorithm',
        description: 'Draw and explain the step-by-step flowchart for searching a sorted list of 16 integers.',
        file: null,
        file_name: null,
        marks: 15,
        due_date: getTodayIso(5),
        status: 'Active',
        created_at: twoDaysAgo,
      },
      {
        id: 'hw-3',
        teacher_id: teacherId,
        class_id: 'c-9',
        subject: 'Computer Science',
        title: 'Binary & Hexadecimal Conversion Sheet',
        description: 'Complete exercises 1–12 converting decimal numbers to 8-bit binary and hexadecimal values.',
        file: null,
        file_name: null,
        marks: 10,
        due_date: yesterday,
        status: 'Closed',
        created_at: fourDaysAgo,
      },
    ],
    assignments: [
      {
        id: 'asg-1',
        teacher_id: teacherId,
        class_id: 'c-10',
        subject: 'Web Development',
        title: 'Multi-Page School Showcase Website',
        description: 'Submit a PDF wireframe and final code screenshots for a responsive three-page website project.',
        file: null,
        file_name: 'project_brief.pdf',
        file_type: 'pdf',
        deadline: getTodayIso(7),
        marks: 50,
        created_at: twoDaysAgo,
      },
      {
        id: 'asg-2',
        teacher_id: teacherId,
        class_id: 'c-9',
        subject: 'Web Development',
        title: 'CSS Grid Photo Gallery Layout',
        description: 'Design a 4-column desktop / 2-column tablet photo gallery and attach an output screenshot.',
        file: null,
        file_name: 'grid_rubric.png',
        file_type: 'image',
        deadline: getTodayIso(4),
        marks: 30,
        created_at: threeDaysAgo,
      },
    ],
    assignment_submissions: [
      {
        id: 'sub-1',
        assignment_id: 'asg-1',
        student_id: 's-7',
        file: null,
        file_name: 'mariam_school_wireframe.pdf',
        submitted_at: yesterday,
        marks_obtained: 47,
        feedback: 'Clean typography hierarchy and well-labeled mobile breakpoints.',
        status: 'Graded',
      },
      {
        id: 'sub-2',
        assignment_id: 'asg-1',
        student_id: 's-9',
        file: null,
        file_name: 'hina_school_pages.pdf',
        submitted_at: today,
        marks_obtained: null,
        feedback: '',
        status: 'Submitted',
      },
      {
        id: 'sub-3',
        assignment_id: 'asg-2',
        student_id: 's-1',
        file: null,
        file_name: 'ayesha_grid_gallery.png',
        submitted_at: today,
        marks_obtained: 28,
        feedback: 'Responsive spacing works cleanly across all screen widths.',
        status: 'Graded',
      },
      {
        id: 'sub-4',
        assignment_id: 'asg-2',
        student_id: 's-5',
        file: null,
        file_name: 'fatima_gallery_layout.png',
        submitted_at: today,
        marks_obtained: null,
        feedback: '',
        status: 'Submitted',
      },
    ],
    exams: [
      {
        id: 'ex-1',
        teacher_id: teacherId,
        class_id: 'c-9',
        subject: 'Web Development',
        title: 'HTML5 & CSS Flexbox Quiz',
        exam_type: 'Quiz',
        exam_date: getTodayIso(4),
        duration_minutes: 30,
        total_marks: 25,
        status: 'Upcoming',
      },
      {
        id: 'ex-2',
        teacher_id: teacherId,
        class_id: 'c-10',
        subject: 'Computer Science',
        title: 'Databases & SQL Fundamentals Test',
        exam_type: 'Test',
        exam_date: getTodayIso(9),
        duration_minutes: 60,
        total_marks: 50,
        status: 'Upcoming',
      },
      {
        id: 'ex-3',
        teacher_id: teacherId,
        class_id: 'c-9',
        subject: 'Computer Science',
        title: 'Mid Term Logic & Algorithms',
        exam_type: 'Mid Term',
        exam_date: fourDaysAgo,
        duration_minutes: 90,
        total_marks: 100,
        status: 'Completed',
      },
    ],
    exam_results: [
      { id: 'er-1', exam_id: 'ex-3', student_id: 's-1', marks_obtained: 92, grade: 'A+', remarks: 'Excellent algorithmic clarity' },
      { id: 'er-2', exam_id: 'ex-3', student_id: 's-2', marks_obtained: 81, grade: 'A', remarks: 'Strong logic tables' },
      { id: 'er-3', exam_id: 'ex-3', student_id: 's-3', marks_obtained: 88, grade: 'A', remarks: 'Consistent effort' },
      { id: 'er-4', exam_id: 'ex-3', student_id: 's-4', marks_obtained: 74, grade: 'B+', remarks: 'Review loop edge cases' },
      { id: 'er-5', exam_id: 'ex-3', student_id: 's-5', marks_obtained: 95, grade: 'A+', remarks: 'Top score in section' },
      { id: 'er-6', exam_id: 'ex-3', student_id: 's-6', marks_obtained: 79, grade: 'B+', remarks: 'Good progress' },
    ],
    marks,
    timetable: [
      { id: 'tt-1', teacher_id: teacherId, class_id: 'c-9', section_id: 'sec-9a', subject: 'Web Development', day: 'Monday', start_time: '08:30', end_time: '09:15', room: 'Lab 204', meet_link: 'https://meet.google.com/fsd-web9-lab', zoom_link: 'https://zoom.us/j/9012345679' },
      { id: 'tt-2', teacher_id: teacherId, class_id: 'c-10', section_id: 'sec-10a', subject: 'Computer Science', day: 'Monday', start_time: '10:00', end_time: '10:45', room: 'Lab 301', meet_link: 'https://meet.google.com/fsd-cs10-room', zoom_link: 'https://zoom.us/j/9012345681' },
      { id: 'tt-3', teacher_id: teacherId, class_id: 'c-9', section_id: 'sec-9a', subject: 'Computer Science', day: 'Tuesday', start_time: '09:15', end_time: '10:00', room: 'Lab 204', meet_link: 'https://meet.google.com/fsd-cs9-room', zoom_link: 'https://zoom.us/j/9012345678' },
      { id: 'tt-4', teacher_id: teacherId, class_id: 'c-10', section_id: 'sec-10a', subject: 'Web Development', day: 'Tuesday', start_time: '11:30', end_time: '12:15', room: 'Lab 301', meet_link: 'https://meet.google.com/fsd-web10-lab', zoom_link: 'https://zoom.us/j/9012345680' },
      { id: 'tt-5', teacher_id: teacherId, class_id: 'c-9', section_id: 'sec-9a', subject: 'Web Development', day: 'Wednesday', start_time: '08:30', end_time: '09:15', room: 'Lab 204', meet_link: 'https://meet.google.com/fsd-web9-lab', zoom_link: 'https://zoom.us/j/9012345679' },
      { id: 'tt-6', teacher_id: teacherId, class_id: 'c-10', section_id: 'sec-10a', subject: 'Computer Science', day: 'Wednesday', start_time: '10:45', end_time: '11:30', room: 'Lab 301', meet_link: 'https://meet.google.com/fsd-cs10-room', zoom_link: 'https://zoom.us/j/9012345681' },
      { id: 'tt-7', teacher_id: teacherId, class_id: 'c-9', section_id: 'sec-9a', subject: 'Computer Science', day: 'Thursday', start_time: '09:15', end_time: '10:00', room: 'Lab 204', meet_link: 'https://meet.google.com/fsd-cs9-room', zoom_link: 'https://zoom.us/j/9012345678' },
      { id: 'tt-8', teacher_id: teacherId, class_id: 'c-10', section_id: 'sec-10a', subject: 'Web Development', day: 'Thursday', start_time: '12:15', end_time: '13:00', room: 'Lab 301', meet_link: 'https://meet.google.com/fsd-web10-lab', zoom_link: 'https://zoom.us/j/9012345680' },
      { id: 'tt-9', teacher_id: teacherId, class_id: 'c-9', section_id: 'sec-9a', subject: 'Web Development', day: 'Friday', start_time: '08:30', end_time: '09:15', room: 'Lab 204', meet_link: 'https://meet.google.com/fsd-web9-lab', zoom_link: 'https://zoom.us/j/9012345679' },
      { id: 'tt-10', teacher_id: teacherId, class_id: 'c-10', section_id: 'sec-10a', subject: 'Web Development', day: 'Friday', start_time: '10:00', end_time: '10:45', room: 'Lab 301', meet_link: 'https://meet.google.com/fsd-web10-lab', zoom_link: 'https://zoom.us/j/9012345680' },
    ],
    notices: [
      {
        id: 'not-1',
        teacher_id: teacherId,
        title: 'Web Engineering Lab Practical Schedule',
        content: 'Grade 9 and Grade 10 students should bring their lab notebooks and project flash drives for this Friday practical assessment.',
        audience: 'Students',
        priority: 'Important',
        created_at: yesterday,
        updated_at: yesterday,
      },
      {
        id: 'not-2',
        teacher_id: teacherId,
        title: 'Parent-Teacher Progress Briefing',
        content: 'Monthly term report cards are ready for review. Parents are invited to schedule a 15-minute slot on Saturday morning.',
        audience: 'Parents',
        priority: 'Normal',
        created_at: threeDaysAgo,
        updated_at: threeDaysAgo,
      },
    ],
    messages: [
      {
        id: 'msg-1',
        sender: 'Dr. Margaret Al-Mansoor (Principal)',
        sender_role: 'principal',
        receiver: 'Sara Khan',
        receiver_role: 'teacher',
        thread_id: 'principal-1',
        message: 'Sara, thank you for submitting the Grade 10 robotics exhibition outline. Please share the finalized lab budget by Thursday.',
        read: false,
        created_at: new Date(Date.now() - 3600_000 * 3).toISOString(),
      },
      {
        id: 'msg-2',
        sender: 'Tariq Rahman (Parent of Ayesha)',
        sender_role: 'parent',
        receiver: 'Sara Khan',
        receiver_role: 'teacher',
        thread_id: 'parent-1',
        message: 'Assalam-o-Alaikum Ms. Sara, Ayesha really enjoyed the CSS Grid exercise. Could we confirm the deadline for her portfolio draft?',
        read: false,
        created_at: new Date(Date.now() - 3600_000 * 6).toISOString(),
      },
      {
        id: 'msg-3',
        sender: 'Mariam Iqbal (Grade 10A)',
        sender_role: 'student',
        receiver: 'Sara Khan',
        receiver_role: 'teacher',
        thread_id: 'student-7',
        message: 'Ma’am, I uploaded my multi-page school wireframe PDF. Please let me know if I should add dark mode slides as well.',
        read: true,
        created_at: new Date(Date.now() - 3600_000 * 24).toISOString(),
      },
    ],
    notifications: [
      {
        id: 'nf-1',
        teacher_id: teacherId,
        type: 'homework',
        title: 'Assignment Submitted',
        body: 'Hina Chaudhry submitted Multi-Page School Showcase Website (Grade 10A).',
        read: false,
        created_at: new Date(Date.now() - 1800_000).toISOString(),
      },
      {
        id: 'nf-2',
        teacher_id: teacherId,
        type: 'message',
        title: 'New Message from Principal',
        body: 'Dr. Margaret Al-Mansoor sent a message regarding the robotics exhibition.',
        read: false,
        created_at: new Date(Date.now() - 3600_000 * 3).toISOString(),
      },
      {
        id: 'nf-3',
        teacher_id: teacherId,
        type: 'leave',
        title: 'Leave Request Approved',
        body: 'Your Academic Duty leave request for conference attendance was approved by Principal.',
        read: true,
        created_at: new Date(Date.now() - 3600_000 * 48).toISOString(),
      },
      {
        id: 'nf-4',
        teacher_id: teacherId,
        type: 'exam',
        title: 'Upcoming Quiz Reminder',
        body: 'HTML5 & CSS Flexbox Quiz for Grade 9A is scheduled in 4 days.',
        read: true,
        created_at: new Date(Date.now() - 3600_000 * 72).toISOString(),
      },
    ],
    resources: [
      {
        id: 'res-1',
        teacher_id: teacherId,
        class_id: 'c-9',
        subject: 'Web Development',
        title: 'HTML5 Semantic Tags Reference Guide',
        resource_type: 'PDF',
        description: 'Quick-reference sheet covering header, nav, main, article, section, and accessible forms.',
        file: null,
        file_name: 'html5_semantic_guide.pdf',
        external_url: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
        created_at: threeDaysAgo,
      },
      {
        id: 'res-2',
        teacher_id: teacherId,
        class_id: 'c-9',
        subject: 'Web Development',
        title: 'Responsive Flexbox & Grid Lecture Deck',
        resource_type: 'PPT',
        description: 'Week 6 classroom slides with live layout diagrams and breakpoint exercises.',
        file: null,
        file_name: 'flexbox_grid_week6.pptx',
        external_url: null,
        created_at: twoDaysAgo,
      },
      {
        id: 'res-3',
        teacher_id: teacherId,
        class_id: 'c-10',
        subject: 'Computer Science',
        title: 'Relational Databases Walkthrough',
        resource_type: 'Video',
        description: '20-minute recorded lecture explaining primary keys, foreign keys, and normalization.',
        file: null,
        file_name: null,
        external_url: 'https://meet.google.com/fsd-cs10-room',
        created_at: yesterday,
      },
      {
        id: 'res-4',
        teacher_id: teacherId,
        class_id: 'c-10',
        subject: 'Computer Science',
        title: 'Algorithm Complexity Study Notes',
        resource_type: 'Notes',
        description: 'Concise revision notes comparing linear search, binary search, and sorting passes.',
        file: null,
        file_name: 'algorithm_notes.txt',
        external_url: null,
        created_at: fourDaysAgo,
      },
    ],
    teacher_leave: [
      {
        id: 'lv-1',
        teacher_id: teacherId,
        leave_type: 'Academic Duty',
        start_date: getTodayIso(-12),
        end_date: getTodayIso(-11),
        reason: 'Attended Regional STEM Education Symposium as FSD Web School representative.',
        status: 'Approved',
        approved_by: 'Dr. Margaret Al-Mansoor',
        created_at: getTodayIso(-20),
      },
      {
        id: 'lv-2',
        teacher_id: teacherId,
        leave_type: 'Casual Leave',
        start_date: getTodayIso(10),
        end_date: getTodayIso(10),
        reason: 'Family commitment during afternoon session; substitute lesson plan prepared.',
        status: 'Pending',
        approved_by: null,
        created_at: yesterday,
      },
    ],
    admin_auth: {
      name: 'School Head / Principal',
      email: 'admin@fsdwebschool.edu',
      password_hash: process.env.ADMIN_PASSWORD?.trim()
        ? hashPassword(process.env.ADMIN_PASSWORD.trim())
        : null,
    },
    teacher_applications: [],
    admin_notifications: [],
    site_settings: structuredClone(DEFAULT_SITE_SETTINGS),
    head_announcements: [
      {
        id: 'ha-seed-1',
        title: 'Winter Vacation Schedule 2026–27',
        content:
          'All classes will remain closed for Winter Break from December 26, 2026 to January 3, 2027. Regular classes resume on Monday, January 4, 2027 at 8:00 AM.',
        audience: 'students',
        category: 'Holiday',
        event_date: '2026-12-26',
        attachment_url: null,
        attachment_name: null,
        created_by: 'School Head / Principal',
        created_at: new Date().toISOString(),
      },
      {
        id: 'ha-seed-2',
        title: 'Mid Term Exam Datesheet Released',
        content:
          'Mid Term examinations begin January 18, 2027. Students should arrive 15 minutes before reporting time with their school ID card and stationery.',
        audience: 'both',
        category: 'Datesheet',
        event_date: '2027-01-18',
        attachment_url: null,
        attachment_name: null,
        created_by: 'School Head / Principal',
        created_at: new Date().toISOString(),
      },
    ],
    class_incharges: [
      {
        id: 'inc-seed-1',
        teacher_id: teacherId,
        class_id: 'c-9',
        section_id: 'sec-9a',
        assigned_by: 'School Head / Principal',
        assigned_at: new Date().toISOString(),
      },
    ],
    published_results: [
      {
        id: 'res-seed-1',
        student_name: 'Ayesha Rahman',
        roll_number: 'FSD-09A-01',
        class_id: 'c-9',
        section_id: 'sec-9a',
        exam_title: 'Mid Term Examination 2026',
        exam_term: 'Mid Term',
        subjects: [
          { name: 'Computer Science', obtained: 92, total: 100 },
          { name: 'Web Development', obtained: 95, total: 100 },
          { name: 'Mathematics', obtained: 88, total: 100 },
          { name: 'English', obtained: 90, total: 100 },
        ],
        total_obtained: 365,
        total_marks: 400,
        percentage: 91,
        grade: 'A+',
        status: 'Pass',
        remarks: 'Outstanding academic performance.',
        published_by_teacher_id: teacherId,
        published_by_name: 'Sara Khan',
        published_at: new Date().toISOString(),
      },
    ],
    student_leaves: [],
  };
}

let cachedDb: SchoolDatabase | null = null;

export function getDb(): SchoolDatabase {
  if (cachedDb) return cachedDb;
  ensureDirectories();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<SchoolDatabase>;
      // Ensure newly added tables exist when loading an older DB file
      const seedFallback = createSeedDatabase();
      const needsMigration =
        !parsed.admin_auth ||
        !Array.isArray(parsed.teacher_applications) ||
        !Array.isArray(parsed.admin_notifications) ||
        !parsed.site_settings ||
        !Array.isArray(parsed.head_announcements) ||
        !Array.isArray(parsed.class_incharges) ||
        !Array.isArray(parsed.published_results) ||
        !Array.isArray(parsed.student_leaves);

      const classes = Array.isArray(parsed.classes) ? [...parsed.classes] : [...seedFallback.classes];
      const extraClasses: ClassRow[] = [
        { id: 'c-6', name: 'Grade 6', grade: 6, room: 'Room 101' },
        { id: 'c-7', name: 'Grade 7', grade: 7, room: 'Room 104' },
        { id: 'c-8', name: 'Grade 8', grade: 8, room: 'Room 108' },
      ];
      let classAdded = false;
      for (const ec of extraClasses) {
        if (!classes.some((c) => c.id === ec.id)) {
          classes.unshift(ec);
          classAdded = true;
        }
      }
      classes.sort((a, b) => a.grade - b.grade);

      const sections = Array.isArray(parsed.sections) ? [...parsed.sections] : [...seedFallback.sections];
      const extraSections: SectionRow[] = [
        { id: 'sec-6a', class_id: 'c-6', name: 'Section A' },
        { id: 'sec-6b', class_id: 'c-6', name: 'Section B' },
        { id: 'sec-7a', class_id: 'c-7', name: 'Section A' },
        { id: 'sec-7b', class_id: 'c-7', name: 'Section B' },
        { id: 'sec-8a', class_id: 'c-8', name: 'Section A' },
        { id: 'sec-8b', class_id: 'c-8', name: 'Section B' },
        { id: 'sec-9b', class_id: 'c-9', name: 'Section B' },
        { id: 'sec-10b', class_id: 'c-10', name: 'Section B' },
      ];
      for (const es of extraSections) {
        if (!sections.some((s) => s.id === es.id)) {
          sections.push(es);
          classAdded = true;
        }
      }

      cachedDb = {
        ...seedFallback,
        ...parsed,
        classes,
        sections,
        admin_auth: parsed.admin_auth || seedFallback.admin_auth,
        teacher_applications: Array.isArray(parsed.teacher_applications)
          ? parsed.teacher_applications
          : [],
        admin_notifications: Array.isArray(parsed.admin_notifications)
          ? parsed.admin_notifications
          : [],
        head_announcements: Array.isArray(parsed.head_announcements)
          ? parsed.head_announcements
          : seedFallback.head_announcements,
        class_incharges: Array.isArray(parsed.class_incharges)
          ? parsed.class_incharges
          : seedFallback.class_incharges,
        published_results: Array.isArray(parsed.published_results)
          ? parsed.published_results
          : seedFallback.published_results,
        student_leaves: Array.isArray(parsed.student_leaves)
          ? parsed.student_leaves
          : [],
        site_settings: parsed.site_settings
          ? {
              ...structuredClone(DEFAULT_SITE_SETTINGS),
              ...parsed.site_settings,
              images: {
                ...DEFAULT_SITE_SETTINGS.images,
                ...(parsed.site_settings.images || {}),
              },
            }
          : structuredClone(DEFAULT_SITE_SETTINGS),
      };
      if (needsMigration || classAdded) {
        saveDb(cachedDb);
      }
      return cachedDb;
    } catch {
      // Recreate clean seed if file corrupted
    }
  }
  cachedDb = createSeedDatabase();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: SchoolDatabase): void {
  ensureDirectories();
  cachedDb = db;
  const tmpPath = `${DB_PATH}.tmp`;
  const payload = JSON.stringify(db, null, 2);
  const fd = fs.openSync(tmpPath, 'w');
  try {
    fs.writeFileSync(fd, payload, 'utf8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpPath, DB_PATH);
}

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.txt',
  '.csv',
  '.mp4',
]);

export function saveBase64Upload(
  fileName: string,
  dataUrl: string
): { fileUrl: string; safeName: string } | null {
  if (!fileName || !dataUrl || typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;

  const baseName = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_');
  const ext = path.extname(baseName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) return null;

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 8 * 1024 * 1024) return null;

  ensureDirectories();
  const uniqueName = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, uniqueName);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) return null;

  fs.writeFileSync(targetPath, buffer);
  return { fileUrl: `/uploads/${uniqueName}`, safeName: baseName };
}

export function sanitizeExternalUrl(url: string | undefined | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeImageUrl(url: string | undefined | null): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  return sanitizeExternalUrl(trimmed);
}

export function sanitizeTeacher(t: TeacherRow): Omit<TeacherRow, 'password_hash'> & {
  has_password: boolean;
} {
  const { password_hash, ...rest } = t;
  return {
    ...rest,
    has_password: Boolean(password_hash),
  };
}

export function sanitizeApplication(
  a: TeacherApplicationRow
): Omit<TeacherApplicationRow, 'password_hash'> {
  const { password_hash: _omitted, ...rest } = a;
  return rest;
}

export function sanitizeStudent(
  s: StudentRow
): Omit<StudentRow, 'password_hash'> & { has_password: boolean } {
  const { password_hash, ...rest } = s;
  return {
    ...rest,
    has_password: Boolean(password_hash),
  };
}
