export interface TeacherProfile {
  id: string;
  teacher_code: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  qualification: string;
  address?: string;
  applying_for?: string;
  bio: string;
  avatar_url: string;
  two_factor_enabled: boolean;
  language: 'en' | 'ur';
  theme: 'light' | 'dark';
  created_at: string;
  has_password: boolean;
}

// Keep session tokens strictly in JS memory (never in localStorage or sessionStorage).
let memoryToken: string | null = null;
let adminMemoryToken: string | null = null;
let studentMemoryToken: string | null = null;

export interface SchoolClassItem {
  id: string;
  name: string;
  grade: number;
  room: string;
}

export interface SchoolSectionItem {
  id: string;
  class_id: string;
  name: string;
}

export interface StudentAccount {
  id: string;
  roll_number: string;
  name: string;
  email: string;
  class_id: string;
  section_id: string;
  class_name?: string;
  section_name?: string;
  has_password?: boolean;
}

export interface HeadAnnouncement {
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

export interface ClassInchargeAssignment {
  id: string;
  teacher_id: string;
  teacher_name?: string;
  teacher_code?: string;
  teacher_email?: string;
  class_id: string;
  class_name: string;
  section_id: string;
  section_name: string;
  assigned_by: string;
  assigned_at: string;
}

export interface ResultSubjectEntry {
  name: string;
  obtained: number;
  total: number;
}

export interface PublishedResult {
  id: string;
  student_name: string;
  roll_number: string;
  class_id: string;
  class_name: string;
  section_id: string;
  section_name: string;
  exam_title: string;
  exam_term: 'Monthly Test' | 'Mid Term' | 'Final Term' | 'Quiz';
  subjects: ResultSubjectEntry[];
  total_obtained: number;
  total_marks: number;
  percentage: number;
  grade: string;
  status: 'Pass' | 'Fail';
  remarks: string;
  published_by_name: string;
  published_at: string;
}

export interface StudentLeaveRecord {
  id: string;
  student_id: string;
  student_name: string;
  roll_number: string;
  class_id: string;
  class_name?: string;
  section_id: string;
  section_name?: string;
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

export function setAuthToken(token: string | null): void {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

export function setAdminToken(token: string | null): void {
  adminMemoryToken = token;
}

export function getAdminToken(): string | null {
  return adminMemoryToken;
}

export function setStudentToken(token: string | null): void {
  studentMemoryToken = token;
}

export function getStudentToken(): string | null {
  return studentMemoryToken;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }
  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function adminRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (adminMemoryToken) {
    headers.Authorization = `Bearer ${adminMemoryToken}`;
  }
  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function studentRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (studentMemoryToken) {
    headers.Authorization = `Bearer ${studentMemoryToken}`;
  }
  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export function getSafeHref(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('/uploads/')) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
    return null;
  } catch {
    return null;
  }
}
