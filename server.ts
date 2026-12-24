import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import {
  DEFAULT_SITE_SETTINGS,
  UPLOADS_DIR,
  calculateGrade,
  ensureDirectories,
  getDb,
  hashPassword,
  sanitizeApplication,
  sanitizeExternalUrl,
  sanitizeImageUrl,
  sanitizeStudent,
  sanitizeTeacher,
  saveBase64Upload,
  saveDb,
  verifyPassword,
  type ResultSubjectEntry,
  type SiteImages,
  type StudentRow,
  type TeacherRow,
} from './server/db.js';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '12mb' }));

// Reject overly broad cross-origin access; preview runs same-origin.
app.disable('x-powered-by');

interface SessionRecord {
  teacherId: string;
  createdAt: number;
  expiresAt: number;
}

interface Pending2FARecord {
  teacherId: string;
  code: string;
  expiresAt: number;
}

const sessions = new Map<string, SessionRecord>();
const adminSessions = new Map<string, { email: string; expiresAt: number }>();
const studentSessions = new Map<string, { studentId: string; expiresAt: number }>();
const pending2FA = new Map<string, Pending2FARecord>();

const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const SESSION_TTL_REMEMBER_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function createSessionToken(teacherId: string, rememberMe = false): string {
  const token = crypto.randomBytes(32).toString('hex');
  const ttl = rememberMe ? SESSION_TTL_REMEMBER_MS : SESSION_TTL_MS;
  sessions.set(token, {
    teacherId,
    createdAt: Date.now(),
    expiresAt: Date.now() + ttl,
  });
  return token;
}

function createAdminSessionToken(email: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, { email, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function isAdminRequest(req: Request): boolean {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const s = adminSessions.get(token);
  if (!s || s.expiresAt < Date.now()) {
    adminSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  if (!isAdminRequest(req)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function getAuthenticatedTeacher(req: Request): TeacherRow | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  const db = getDb();
  return db.teachers.find((t) => t.id === session.teacherId) || null;
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const teacher = getAuthenticatedTeacher(req);
  if (!teacher) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  (req as Request & { teacher: TeacherRow }).teacher = teacher;
  next();
}

function createStudentSessionToken(studentId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  studentSessions.set(token, { studentId, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function getAuthenticatedStudent(req: Request): StudentRow | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  const session = studentSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    studentSessions.delete(token);
    return null;
  }
  const db = getDb();
  return db.students.find((s) => s.id === session.studentId) || null;
}

function requireStudentAuth(req: Request, res: Response, next: NextFunction): void {
  const student = getAuthenticatedStudent(req);
  if (!student) {
    res.status(401).json({ error: 'Student login required. Please sign in.' });
    return;
  }
  (req as Request & { student: StudentRow }).student = student;
  next();
}

// Serve uploaded files safely with path confinement
ensureDirectories();
app.get('/uploads/:filename', (req: Request, res: Response) => {
  const safeFile = path.basename(req.params.filename);
  const resolved = path.resolve(UPLOADS_DIR, safeFile);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found' });
    return;
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(resolved);
});

const api = express.Router();

// Helper for HTML navigation passthrough on root-mounted routes that collide with SPA URLs
function isApiRequest(req: Request, isMountedUnderApi: boolean): boolean {
  if (isMountedUnderApi) return true;
  if (req.method !== 'GET') return true;
  const accept = req.headers.accept || '';
  if (req.headers.authorization?.startsWith('Bearer ')) return true;
  if (req.headers['x-requested-with'] === 'fetch') return true;
  return !accept.includes('text/html');
}

function registerRoutes(router: express.Router, isMountedUnderApi: boolean): void {
  // Public auth status check (used by Login screen for first-run setup)
  router.get('/teacher/auth-status', (_req: Request, res: Response) => {
    const db = getDb();
    const primary = db.teachers[0];
    const hasEnvOverride = Boolean(process.env.TEACHER_INITIAL_PASSWORD?.trim());
    res.json({
      hasPasswordSet: Boolean(primary?.password_hash) || hasEnvOverride,
      teacherCode: primary?.teacher_code || 'T-101',
      emailHint: primary?.email || 'sara.khan@fsdwebschool.edu',
      teacherName: primary?.name || 'Sara Khan',
    });
  });

  // One-time initial account setup / password claim when no password hash or env secret exists yet
  router.post('/teacher/setup-password', (req: Request, res: Response) => {
    const db = getDb();
    const teacher = db.teachers[0];
    if (!teacher) {
      res.status(404).json({ error: 'Teacher account record not found.' });
      return;
    }
    if (process.env.TEACHER_INITIAL_PASSWORD?.trim() || teacher.password_hash) {
      res.status(409).json({ error: 'Teacher password has already been initialized. Please sign in.' });
      return;
    }
    const { password } = req.body as { password?: string };
    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }
    teacher.password_hash = hashPassword(password);
    saveDb(db);
    const token = createSessionToken(teacher.id, false);
    res.status(201).json({
      token,
      teacher: sanitizeTeacher(teacher),
      message: 'Teacher account password initialized successfully.',
    });
  });

  // POST /teacher/login
  router.post('/teacher/login', (req: Request, res: Response) => {
    const { identifier, password, rememberMe, twoFactorToken, twoFactorCode } = req.body as {
      identifier?: string;
      password?: string;
      rememberMe?: boolean;
      twoFactorToken?: string;
      twoFactorCode?: string;
    };

    const db = getDb();

    // Handle 2FA step if completing verification
    if (twoFactorToken && twoFactorCode) {
      const challenge = pending2FA.get(twoFactorToken);
      if (!challenge || challenge.expiresAt < Date.now()) {
        pending2FA.delete(twoFactorToken);
        res.status(401).json({ error: 'Verification code expired. Please sign in again.' });
        return;
      }
      if (challenge.code !== String(twoFactorCode).trim()) {
        res.status(401).json({ error: 'Invalid 2FA verification code.' });
        return;
      }
      pending2FA.delete(twoFactorToken);
      const teacher = db.teachers.find((t) => t.id === challenge.teacherId);
      if (!teacher) {
        res.status(401).json({ error: 'Account not found.' });
        return;
      }
      const token = createSessionToken(teacher.id, Boolean(rememberMe));
      res.json({ token, teacher: sanitizeTeacher(teacher) });
      return;
    }

    if (!identifier || !password) {
      res.status(400).json({ error: 'Teacher ID/Email and password are required.' });
      return;
    }

    const normalized = String(identifier).trim().toLowerCase();
    const teacher = db.teachers.find(
      (t) => t.email.toLowerCase() === normalized || t.teacher_code.toLowerCase() === normalized
    );
    if (!teacher) {
      const pendingApp = db.teacher_applications.find(
        (a) => a.email.toLowerCase() === normalized && a.status === 'Pending'
      );
      if (pendingApp) {
        res.status(403).json({
          error:
            'Your teacher application has been sent to the Admin and is pending approval. Once agreed by the Admin, you will be able to log in.',
        });
        return;
      }
      const rejectedApp = db.teacher_applications.find(
        (a) => a.email.toLowerCase() === normalized && a.status === 'Rejected'
      );
      if (rejectedApp) {
        res.status(403).json({
          error: rejectedApp.admin_note
            ? `Your teacher application was not approved: ${rejectedApp.admin_note}`
            : 'Your teacher application was not approved by the Admin.',
        });
        return;
      }
      res.status(401).json({ error: 'Invalid Teacher ID/Email or password.' });
      return;
    }

    // Check env override only for the seeded T-101 account; approved applicants strictly use their own password hash
    const envPass = process.env.TEACHER_INITIAL_PASSWORD?.trim();
    const envMatched = Boolean(envPass && teacher.teacher_code === 'T-101' && password === envPass);
    const hashMatched = verifyPassword(password, teacher.password_hash);
    if (!envMatched && !hashMatched) {
      res.status(401).json({ error: 'Invalid Teacher ID/Email or password.' });
      return;
    }

    if (teacher.two_factor_enabled) {
      const code = String(crypto.randomInt(100000, 999999));
      const challengeId = crypto.randomBytes(20).toString('hex');
      pending2FA.set(challengeId, {
        teacherId: teacher.id,
        code,
        expiresAt: Date.now() + 1000 * 60 * 5,
      });
      res.json({
        requires2FA: true,
        twoFactorToken: challengeId,
        // Surface preview code only for local verification demo in UI notice
        previewCode: code,
        message: 'Enter the 6-digit verification code to complete login.',
      });
      return;
    }

    const token = createSessionToken(teacher.id, Boolean(rememberMe));
    res.json({ token, teacher: sanitizeTeacher(teacher) });
  });

  // POST /teacher/forgot-password (clean acknowledgement without leaking account existence)
  router.post('/teacher/forgot-password', (req: Request, res: Response) => {
    const { identifier } = req.body as { identifier?: string };
    if (!identifier || !String(identifier).trim()) {
      res.status(400).json({ error: 'Please enter your Teacher ID or school email.' });
      return;
    }
    res.json({
      message:
        'If a matching faculty account exists, a password reset link has been routed to the registered school email. For urgent access, contact the Principal office.',
    });
  });

  // POST /teacher/apply (Teacher registration/application requiring admin approval)
  router.post('/teacher/apply', (req: Request, res: Response) => {
    const {
      name,
      email,
      password,
      phone,
      address,
      degree,
      applying_for,
      bio,
      avatarFileName,
      avatarData,
      documentFileName,
      documentData,
    } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
      address?: string;
      degree?: string;
      applying_for?: string;
      bio?: string;
      avatarFileName?: string;
      avatarData?: string;
      documentFileName?: string;
      documentData?: string;
    };

    const trimmedName = (name || '').trim();
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedAddress = (address || '').trim();
    const trimmedDegree = (degree || '').trim();
    const trimmedApplyingFor = (applying_for || '').trim();

    if (
      !trimmedName ||
      !trimmedEmail ||
      !password ||
      !trimmedAddress ||
      !trimmedDegree ||
      !trimmedApplyingFor
    ) {
      res.status(400).json({
        error:
          'Full name, email, password, address, degree, and applying position/subject are all required.',
      });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }
    if (!avatarFileName || !avatarData) {
      res.status(400).json({ error: 'Please upload your profile photo to submit your application.' });
      return;
    }

    const db = getDb();
    if (db.teachers.some((t) => t.email.toLowerCase() === trimmedEmail)) {
      res.status(409).json({
        error: 'An approved teacher account already exists with this email. Please sign in.',
      });
      return;
    }
    if (
      db.teacher_applications.some(
        (a) => a.email.toLowerCase() === trimmedEmail && a.status === 'Pending'
      )
    ) {
      res.status(409).json({
        error: 'An application with this email is already pending Admin approval.',
      });
      return;
    }

    const avatarUpload = saveBase64Upload(avatarFileName, avatarData);
    if (!avatarUpload) {
      res.status(400).json({
        error: 'Profile image must be PNG, JPG, or WEBP and under 8 MB.',
      });
      return;
    }
    const avatarExt = path.extname(avatarUpload.safeName).toLowerCase();
    if (!['.png', '.jpg', '.jpeg', '.webp'].includes(avatarExt)) {
      res.status(400).json({ error: 'Profile image must be PNG, JPG, or WEBP.' });
      return;
    }

    let docUpload: { fileUrl: string; safeName: string } | null = null;
    if (documentFileName && documentData) {
      docUpload = saveBase64Upload(documentFileName, documentData);
      if (!docUpload) {
        res.status(400).json({ error: 'Degree/CV document format is invalid or exceeds 8 MB.' });
        return;
      }
    }

    const appId = `APP-${Date.now()}`;
    const application = {
      id: appId,
      name: trimmedName,
      email: trimmedEmail,
      password_hash: hashPassword(password),
      phone: (phone || '').trim(),
      address: trimmedAddress,
      degree: trimmedDegree,
      applying_for: trimmedApplyingFor,
      bio: (bio || '').trim(),
      avatar_url: avatarUpload.fileUrl,
      document_url: docUpload?.fileUrl || null,
      document_name: docUpload?.safeName || null,
      status: 'Pending' as const,
      admin_note: '',
      created_teacher_id: null,
      created_at: new Date().toISOString(),
      reviewed_at: null,
    };

    db.teacher_applications.unshift(application);
    db.admin_notifications.unshift({
      id: `anf-${Date.now()}`,
      application_id: appId,
      title: `New Teacher Application: ${trimmedName}`,
      message: `${trimmedName} (${trimmedEmail}) applied for "${trimmedApplyingFor}" · Degree: ${trimmedDegree} · Address: ${trimmedAddress}. Open the Admin Approval Panel to Agree or Reject.`,
      read: false,
      created_at: new Date().toISOString(),
    });

    saveDb(db);
    res.status(201).json({
      application: sanitizeApplication(application),
      message:
        'Your request has been sent to the FSD Web School Admin Panel. You can log in once the Admin approves your application.',
    });
  });

  // POST /teacher/logout
  router.post('/teacher/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      sessions.delete(authHeader.slice(7).trim());
    }
    res.json({ message: 'Logged out successfully.' });
  });

  // ===== ADMIN BACKEND APPROVAL PANEL APIS =====
  router.get('/admin/auth-status', (_req: Request, res: Response) => {
    const db = getDb();
    const hasEnv = Boolean(process.env.ADMIN_PASSWORD?.trim());
    res.json({
      hasPasswordSet: Boolean(db.admin_auth?.password_hash) || hasEnv,
      emailHint: db.admin_auth?.email || 'admin@fsdwebschool.edu',
      name: db.admin_auth?.name || 'Principal / School Admin',
      pendingCount: db.teacher_applications.filter((a) => a.status === 'Pending').length,
      unreadAlerts: db.admin_notifications.filter((n) => !n.read).length,
    });
  });

  router.post('/admin/setup-password', (req: Request, res: Response) => {
    const db = getDb();
    if (process.env.ADMIN_PASSWORD?.trim() || db.admin_auth?.password_hash) {
      res.status(409).json({ error: 'Admin password is already set. Please sign in.' });
      return;
    }
    const { password } = req.body as { password?: string };
    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Admin password must be at least 6 characters long.' });
      return;
    }
    db.admin_auth.password_hash = hashPassword(password);
    saveDb(db);
    const token = createAdminSessionToken(db.admin_auth.email);
    res.status(201).json({
      token,
      admin: { name: db.admin_auth.name, email: db.admin_auth.email },
      message: 'Admin panel password created successfully.',
    });
  });

  router.post('/admin/login', (req: Request, res: Response) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }
    const db = getDb();
    const targetEmail = (email || db.admin_auth.email).trim().toLowerCase();
    if (targetEmail !== db.admin_auth.email.toLowerCase()) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }
    const envPass = process.env.ADMIN_PASSWORD?.trim();
    const envMatched = envPass ? password === envPass : false;
    const hashMatched = verifyPassword(password, db.admin_auth.password_hash);
    if (!envMatched && !hashMatched) {
      res.status(401).json({ error: 'Invalid admin email or password.' });
      return;
    }
    const token = createAdminSessionToken(db.admin_auth.email);
    res.json({ token, admin: { name: db.admin_auth.name, email: db.admin_auth.email } });
  });

  router.post('/admin/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      adminSessions.delete(authHeader.slice(7).trim());
    }
    res.json({ message: 'Admin signed out.' });
  });

  router.get('/admin/dashboard', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAdminAuth(req, res, () => {
      const db = getDb();
      const applications = db.teacher_applications
        .map(sanitizeApplication)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
      res.json({
        admin: { name: db.admin_auth.name, email: db.admin_auth.email },
        summary: {
          pending: applications.filter((a) => a.status === 'Pending').length,
          approved: applications.filter((a) => a.status === 'Approved').length,
          rejected: applications.filter((a) => a.status === 'Rejected').length,
          totalTeachers: db.teachers.length,
          unreadMessages: db.admin_notifications.filter((n) => !n.read).length,
        },
        applications,
        teachers: db.teachers.map(sanitizeTeacher),
        notifications: db.admin_notifications.sort((a, b) =>
          b.created_at.localeCompare(a.created_at)
        ),
      });
    });
  });

  router.get('/admin/applications', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const applications = db.teacher_applications
      .filter((a) => !status || status === 'All' || a.status === status)
      .map(sanitizeApplication)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    res.json({ applications });
  });

  router.post('/admin/applications/:id/approve', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    const appRow = db.teacher_applications.find((a) => a.id === req.params.id);
    if (!appRow) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    if (appRow.status === 'Approved') {
      res.status(409).json({ error: 'This teacher application has already been approved.' });
      return;
    }
    const { admin_note } = req.body as { admin_note?: string };

    // Prevent duplicates
    if (db.teachers.some((t) => t.email.toLowerCase() === appRow.email.toLowerCase())) {
      res.status(409).json({ error: 'A teacher with this email already exists.' });
      return;
    }

    const nextNum = 101 + db.teachers.length;
    const teacherCode = `T-${nextNum}`;
    const newTeacherId = `t-${nextNum}`;
    const newTeacher: TeacherRow = {
      id: newTeacherId,
      teacher_code: teacherCode,
      name: appRow.name,
      email: appRow.email,
      password_hash: appRow.password_hash,
      phone: appRow.phone || '—',
      department: appRow.applying_for,
      designation: appRow.applying_for,
      qualification: appRow.degree,
      bio: appRow.bio || `${appRow.degree} educator teaching ${appRow.applying_for} at FSD Web School.`,
      avatar_url: appRow.avatar_url,
      address: appRow.address,
      applying_for: appRow.applying_for,
      two_factor_enabled: false,
      language: 'en',
      theme: 'light',
      created_at: new Date().toISOString().slice(0, 10),
    };

    db.teachers.push(newTeacher);
    appRow.status = 'Approved';
    appRow.admin_note = (admin_note || 'Approved by Admin').trim();
    appRow.created_teacher_id = newTeacherId;
    appRow.reviewed_at = new Date().toISOString();

    // Mark related admin notification as read
    db.admin_notifications.forEach((n) => {
      if (n.application_id === appRow.id) n.read = true;
    });

    // Send welcome notification to the newly approved teacher
    db.notifications.unshift({
      id: `nf-${Date.now()}`,
      teacher_id: newTeacherId,
      type: 'system',
      title: 'Welcome to FSD Web School!',
      body: `Your teacher application for "${appRow.applying_for}" was approved. Your Teacher ID is ${teacherCode}.`,
      read: false,
      created_at: new Date().toISOString(),
    });

    saveDb(db);
    res.json({
      application: sanitizeApplication(appRow),
      teacher: sanitizeTeacher(newTeacher),
      message: `${appRow.name} has been approved and added as ${teacherCode}. They can now log in.`,
    });
  });

  router.post('/admin/applications/:id/reject', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    const appRow = db.teacher_applications.find((a) => a.id === req.params.id);
    if (!appRow) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    if (appRow.status === 'Approved') {
      res.status(409).json({ error: 'Approved teachers cannot be rejected here.' });
      return;
    }
    const { admin_note } = req.body as { admin_note?: string };
    appRow.status = 'Rejected';
    appRow.admin_note = (admin_note || 'Application declined by Admin').trim();
    appRow.reviewed_at = new Date().toISOString();

    db.admin_notifications.forEach((n) => {
      if (n.application_id === appRow.id) n.read = true;
    });

    saveDb(db);
    res.json({
      application: sanitizeApplication(appRow),
      message: `${appRow.name}'s application was rejected and was NOT added to teachers.`,
    });
  });

  router.put('/admin/notifications/mark-read', requireAdminAuth, (_req: Request, res: Response) => {
    const db = getDb();
    db.admin_notifications.forEach((n) => {
      n.read = true;
    });
    saveDb(db);
    res.json({ message: 'All admin notifications marked as read.' });
  });

  router.get('/admin/teachers', requireAdminAuth, (_req: Request, res: Response) => {
    const db = getDb();
    res.json({ teachers: db.teachers.map(sanitizeTeacher) });
  });

  // ===== PUBLIC & ADMIN WEBSITE CMS / BRANDING & IMAGES APIS =====
  const IMAGE_SLOT_KEYS = new Set<keyof SiteImages>([
    'heroStudents',
    'campusBuilding',
    'programEarlyYears',
    'programPrimary',
    'programMiddle',
    'programHigh',
    'programCocurricular',
    'admissionsStudents',
  ]);
  const SAFE_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

  router.get('/site-settings', (_req: Request, res: Response) => {
    const db = getDb();
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.json({
      settings: db.site_settings,
      defaults: DEFAULT_SITE_SETTINGS,
    });
  });

  router.put('/admin/site-settings', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    const body = req.body as Partial<typeof DEFAULT_SITE_SETTINGS>;
    const current = db.site_settings;

    const cleanText = (val: unknown, fallback: string, maxLen = 240): string => {
      if (typeof val !== 'string') return fallback;
      return val.trim().slice(0, maxLen);
    };

    const nextLogo =
      body.logoUrl !== undefined ? sanitizeImageUrl(body.logoUrl) : current.logoUrl;
    if (body.logoUrl !== undefined && body.logoUrl.trim() !== '' && nextLogo === null) {
      res.status(400).json({ error: 'Logo URL must be an uploaded image path or valid http/https URL.' });
      return;
    }

    const nextImages: SiteImages = { ...current.images };
    if (body.images && typeof body.images === 'object') {
      for (const [k, rawVal] of Object.entries(body.images)) {
        if (!IMAGE_SLOT_KEYS.has(k as keyof SiteImages)) continue;
        if (typeof rawVal !== 'string') continue;
        const trimmed = rawVal.trim();
        if (!trimmed) {
          nextImages[k as keyof SiteImages] = DEFAULT_SITE_SETTINGS.images[k as keyof SiteImages];
          continue;
        }
        const safeUrl = sanitizeImageUrl(trimmed);
        if (!safeUrl) {
          res.status(400).json({ error: `Invalid URL for image "${k}". Use https://, http://, or upload a file.` });
          return;
        }
        nextImages[k as keyof SiteImages] = safeUrl;
      }
    }

    const nextName = cleanText(body.schoolName, current.schoolName, 80) || DEFAULT_SITE_SETTINGS.schoolName;
    const nextCrest = (cleanText(body.crestLetter, current.crestLetter, 2) || nextName.charAt(0) || 'F').toUpperCase();
    const validPresets = new Set(['fade-up', 'slide-left', 'zoom-in', 'soft-bounce', 'none']);
    const validSpeeds = new Set(['fast', 'normal', 'slow']);
    const nextPreset = validPresets.has(String(body.animationPreset))
      ? (body.animationPreset as typeof DEFAULT_SITE_SETTINGS.animationPreset)
      : current.animationPreset || DEFAULT_SITE_SETTINGS.animationPreset;
    const nextSpeed = validSpeeds.has(String(body.animationSpeed))
      ? (body.animationSpeed as typeof DEFAULT_SITE_SETTINGS.animationSpeed)
      : current.animationSpeed || DEFAULT_SITE_SETTINGS.animationSpeed;
    const rawDuration = Number(body.welcomeDurationMs);
    const nextDuration = Number.isFinite(rawDuration)
      ? Math.min(5000, Math.max(800, Math.round(rawDuration)))
      : current.welcomeDurationMs || DEFAULT_SITE_SETTINGS.welcomeDurationMs;

    db.site_settings = {
      schoolName: nextName,
      campusLabel: cleanText(body.campusLabel, current.campusLabel, 80),
      crestLetter: nextCrest,
      logoUrl: nextLogo ?? current.logoUrl,
      address: cleanText(body.address, current.address, 180),
      phone: cleanText(body.phone, current.phone, 40),
      email: cleanText(body.email, current.email, 120),
      officeHours: cleanText(body.officeHours, current.officeHours, 100),
      headerApplyButton: cleanText(body.headerApplyButton, current.headerApplyButton || DEFAULT_SITE_SETTINGS.headerApplyButton, 40),
      heroEyebrow: cleanText(body.heroEyebrow, current.heroEyebrow ?? DEFAULT_SITE_SETTINGS.heroEyebrow, 100),
      heroTitleLine1: cleanText(body.heroTitleLine1, current.heroTitleLine1, 80),
      heroTitleLine2: cleanText(body.heroTitleLine2, current.heroTitleLine2, 80),
      heroTagline: cleanText(body.heroTagline, current.heroTagline ?? DEFAULT_SITE_SETTINGS.heroTagline, 120),
      heroSubtitle: cleanText(body.heroSubtitle, current.heroSubtitle, 280),
      heroPrimaryButton: cleanText(body.heroPrimaryButton, current.heroPrimaryButton || DEFAULT_SITE_SETTINGS.heroPrimaryButton, 40),
      heroSecondaryButton: cleanText(body.heroSecondaryButton, current.heroSecondaryButton || DEFAULT_SITE_SETTINGS.heroSecondaryButton, 40),
      exploreEyebrow: cleanText(body.exploreEyebrow, current.exploreEyebrow || DEFAULT_SITE_SETTINGS.exploreEyebrow, 60),
      exploreTitle: cleanText(body.exploreTitle, current.exploreTitle || DEFAULT_SITE_SETTINGS.exploreTitle, 100),
      aboutEyebrow: cleanText(body.aboutEyebrow, current.aboutEyebrow || DEFAULT_SITE_SETTINGS.aboutEyebrow, 60),
      aboutTitleLine1: cleanText(body.aboutTitleLine1, current.aboutTitleLine1 || DEFAULT_SITE_SETTINGS.aboutTitleLine1, 80),
      aboutTitleLine2: cleanText(body.aboutTitleLine2, current.aboutTitleLine2 || DEFAULT_SITE_SETTINGS.aboutTitleLine2, 80),
      aboutDescription: cleanText(body.aboutDescription, current.aboutDescription || DEFAULT_SITE_SETTINGS.aboutDescription, 320),
      academicsEyebrow: cleanText(body.academicsEyebrow, current.academicsEyebrow || DEFAULT_SITE_SETTINGS.academicsEyebrow, 60),
      academicsTitle: cleanText(body.academicsTitle, current.academicsTitle || DEFAULT_SITE_SETTINGS.academicsTitle, 100),
      academicsSubtitle: cleanText(body.academicsSubtitle, current.academicsSubtitle || DEFAULT_SITE_SETTINGS.academicsSubtitle, 220),
      admissionsEyebrow: cleanText(body.admissionsEyebrow, current.admissionsEyebrow || DEFAULT_SITE_SETTINGS.admissionsEyebrow, 60),
      admissionsTitle: cleanText(body.admissionsTitle, current.admissionsTitle || DEFAULT_SITE_SETTINGS.admissionsTitle, 120),
      admissionsSubtitle: cleanText(body.admissionsSubtitle, current.admissionsSubtitle || DEFAULT_SITE_SETTINGS.admissionsSubtitle, 320),
      admissionsPrimaryButton: cleanText(body.admissionsPrimaryButton, current.admissionsPrimaryButton || DEFAULT_SITE_SETTINGS.admissionsPrimaryButton, 40),
      admissionsSecondaryButton: cleanText(body.admissionsSecondaryButton, current.admissionsSecondaryButton || DEFAULT_SITE_SETTINGS.admissionsSecondaryButton, 40),
      footerTagline: cleanText(body.footerTagline, current.footerTagline, 320),
      copyrightText: cleanText(body.copyrightText, current.copyrightText, 120),
      welcomeEnabled:
        typeof body.welcomeEnabled === 'boolean'
          ? body.welcomeEnabled
          : (current.welcomeEnabled ?? DEFAULT_SITE_SETTINGS.welcomeEnabled),
      welcomePrefix: cleanText(body.welcomePrefix, current.welcomePrefix || DEFAULT_SITE_SETTINGS.welcomePrefix, 60),
      welcomeSubtext: cleanText(body.welcomeSubtext, current.welcomeSubtext ?? DEFAULT_SITE_SETTINGS.welcomeSubtext, 120),
      welcomeDurationMs: nextDuration,
      animationPreset: nextPreset,
      animationSpeed: nextSpeed,
      images: nextImages,
      updated_at: new Date().toISOString(),
    };
    saveDb(db);
    res.json({
      settings: db.site_settings,
      message: 'Website changes saved and published live across the site.',
    });
  });

  router.post('/admin/site-settings/upload-image', requireAdminAuth, (req: Request, res: Response) => {
    const { target, fileName, fileData } = req.body as {
      target?: string;
      fileName?: string;
      fileData?: string;
    };
    if (!target || (target !== 'logoUrl' && !IMAGE_SLOT_KEYS.has(target as keyof SiteImages))) {
      res.status(400).json({ error: 'Invalid image target slot.' });
      return;
    }
    if (!fileName || !fileData) {
      res.status(400).json({ error: 'Please select an image file to upload.' });
      return;
    }
    const ext = path.extname(fileName).toLowerCase();
    if (!SAFE_IMAGE_EXTS.has(ext)) {
      res.status(400).json({ error: 'Only PNG, JPG, JPEG, or WEBP images are allowed.' });
      return;
    }
    const uploaded = saveBase64Upload(fileName, fileData);
    if (!uploaded) {
      res.status(400).json({ error: 'Image upload failed. Ensure it is PNG/JPG/WEBP and under 8 MB.' });
      return;
    }

    const db = getDb();
    if (target === 'logoUrl') {
      db.site_settings.logoUrl = uploaded.fileUrl;
    } else {
      db.site_settings.images[target as keyof SiteImages] = uploaded.fileUrl;
    }
    db.site_settings.updated_at = new Date().toISOString();
    saveDb(db);
    res.status(201).json({
      fileUrl: uploaded.fileUrl,
      settings: db.site_settings,
      message: target === 'logoUrl' ? 'School logo updated across the website.' : 'Image uploaded and updated live.',
    });
  });

  router.post('/admin/site-settings/reset', requireAdminAuth, (_req: Request, res: Response) => {
    const db = getDb();
    db.site_settings = {
      ...structuredClone(DEFAULT_SITE_SETTINGS),
      updated_at: new Date().toISOString(),
    };
    saveDb(db);
    res.json({
      settings: db.site_settings,
      message: 'Website branding and images restored to defaults.',
    });
  });

  // GET /teacher/dashboard
  router.get('/teacher/dashboard', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAuth(req, res, () => {
      const teacher = (req as Request & { teacher: TeacherRow }).teacher;
      const db = getDb();
      const todayIso = new Date().toISOString().slice(0, 10);
      const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

      const todayClasses = db.timetable.filter(
        (slot) => slot.teacher_id === teacher.id && (slot.day === dayName || slot.day === 'Monday')
      );
      const effectiveTodayClasses = db.timetable.filter(
        (slot) => slot.teacher_id === teacher.id && slot.day === dayName
      );
      const classesToShow = effectiveTodayClasses.length > 0 ? effectiveTodayClasses : todayClasses.slice(0, 3);

      const todayAttendance = db.attendance.filter((a) => a.date === todayIso);
      const presentCount = todayAttendance.filter((a) => a.status === 'Present').length;
      const absentCount = todayAttendance.filter((a) => a.status === 'Absent').length;
      const lateCount = todayAttendance.filter((a) => a.status === 'Late').length;
      const leaveCount = todayAttendance.filter((a) => a.status === 'Leave').length;

      const pendingHomeworks = db.homeworks.filter(
        (h) => h.teacher_id === teacher.id && h.status === 'Active'
      );
      const upcomingExams = db.exams.filter(
        (e) => e.teacher_id === teacher.id && e.status === 'Upcoming'
      );
      const unreadNotifications = db.notifications.filter(
        (n) => n.teacher_id === teacher.id && !n.read
      ).length;

      res.json({
        teacher: sanitizeTeacher(teacher),
        summary: {
          totalStudents: db.students.length,
          todayClassesCount: classesToShow.length,
          todayAttendance: {
            date: todayIso,
            present: presentCount,
            absent: absentCount,
            late: lateCount,
            leave: leaveCount,
            totalMarked: todayAttendance.length,
            rate: todayAttendance.length
              ? Math.round(((presentCount + lateCount) / todayAttendance.length) * 100)
              : 0,
          },
          pendingHomeworkCount: pendingHomeworks.length,
          upcomingExamsCount: upcomingExams.length,
          unreadNotifications,
        },
        todayClasses: classesToShow.map((c) => ({
          ...c,
          className: db.classes.find((cls) => cls.id === c.class_id)?.name || c.class_id,
          sectionName: db.sections.find((sec) => sec.id === c.section_id)?.name || '',
        })),
        pendingHomeworks,
        upcomingExams,
        notifications: db.notifications
          .filter((n) => n.teacher_id === teacher.id)
          .sort((a, b) => b.created_at.localeCompare(a.created_at))
          .slice(0, 6),
        classes: db.classes,
        sections: db.sections,
        subjects: db.subjects.filter((s) => s.teacher_id === teacher.id),
      });
    });
  });

  // GET /students
  router.get('/students', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAuth(req, res, () => {
      const db = getDb();
      const classId = typeof req.query.class_id === 'string' ? req.query.class_id : '';
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

      const students = db.students
        .filter((s) => (!classId || s.class_id === classId))
        .filter(
          (s) =>
            !search ||
            s.name.toLowerCase().includes(search) ||
            s.roll_number.toLowerCase().includes(search) ||
            s.email.toLowerCase().includes(search)
        )
        .map((s) => {
          const cls = db.classes.find((c) => c.id === s.class_id);
          const sec = db.sections.find((sc) => sc.id === s.section_id);
          const ps = db.parent_student.find((rel) => rel.student_id === s.id);
          const parent = ps ? db.parents.find((p) => p.id === ps.parent_id) : null;
          const attRows = db.attendance.filter((a) => a.student_id === s.id);
          const present = attRows.filter((a) => a.status === 'Present' || a.status === 'Late').length;
          const attendanceRate = attRows.length ? Math.round((present / attRows.length) * 100) : 0;
          const markRows = db.marks.filter((m) => m.student_id === s.id);
          const avgMarks = markRows.length
            ? Math.round(markRows.reduce((sum, m) => sum + (m.marks / m.total_marks) * 100, 0) / markRows.length)
            : 0;

          return {
            ...s,
            class_name: cls?.name || s.class_id,
            section_name: sec?.name || '',
            parent,
            relationship: ps?.relationship || 'Guardian',
            attendance_rate: attendanceRate,
            average_marks: avgMarks,
            grade: calculateGrade(avgMarks),
          };
        });

      res.json({ students, classes: db.classes, sections: db.sections });
    });
  });

  // GET /student/:id
  router.get('/student/:id', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAuth(req, res, () => {
      const db = getDb();
      const student = db.students.find((s) => s.id === req.params.id);
      if (!student) {
        res.status(404).json({ error: 'Student not found.' });
        return;
      }
      const cls = db.classes.find((c) => c.id === student.class_id);
      const sec = db.sections.find((sc) => sc.id === student.section_id);
      const ps = db.parent_student.find((rel) => rel.student_id === student.id);
      const parent = ps ? db.parents.find((p) => p.id === ps.parent_id) : null;
      const attendanceHistory = db.attendance
        .filter((a) => a.student_id === student.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      const marksHistory = db.marks.filter((m) => m.student_id === student.id);
      const submissions = db.assignment_submissions
        .filter((sub) => sub.student_id === student.id)
        .map((sub) => ({
          ...sub,
          assignmentTitle:
            db.assignments.find((a) => a.id === sub.assignment_id)?.title || sub.assignment_id,
        }));

      res.json({
        student: {
          ...student,
          class_name: cls?.name || student.class_id,
          section_name: sec?.name || '',
        },
        parent,
        relationship: ps?.relationship || 'Guardian',
        attendanceHistory,
        marksHistory,
        submissions,
      });
    });
  });

  // GET /attendance
  router.get('/attendance', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAuth(req, res, () => {
      const db = getDb();
      const date =
        typeof req.query.date === 'string' && req.query.date
          ? req.query.date
          : new Date().toISOString().slice(0, 10);
      const classId = typeof req.query.class_id === 'string' ? req.query.class_id : '';

      const rows = db.attendance.filter(
        (a) => (!date || a.date === date) && (!classId || a.class_id === classId)
      );
      const students = db.students.filter((s) => !classId || s.class_id === classId);
      res.json({ date, class_id: classId, records: rows, students, classes: db.classes });
    });
  });

  // POST /attendance (supports single or bulk records)
  router.post('/attendance', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const { date, class_id, records, student_id, status, note } = req.body as {
      date?: string;
      class_id?: string;
      records?: Array<{ student_id: string; status: 'Present' | 'Absent' | 'Leave' | 'Late'; note?: string }>;
      student_id?: string;
      status?: 'Present' | 'Absent' | 'Leave' | 'Late';
      note?: string;
    };

    const allowedStatuses = new Set(['Present', 'Absent', 'Leave', 'Late']);
    const targetDate = date || new Date().toISOString().slice(0, 10);
    const items = Array.isArray(records)
      ? records
      : student_id && status
        ? [{ student_id, status, note }]
        : [];

    if (items.length === 0) {
      res.status(400).json({ error: 'Provide at least one attendance entry.' });
      return;
    }

    for (const item of items) {
      if (!allowedStatuses.has(item.status)) continue;
      const student = db.students.find((s) => s.id === item.student_id);
      if (!student) continue;
      const existing = db.attendance.find(
        (a) => a.student_id === item.student_id && a.date === targetDate
      );
      if (existing) {
        existing.status = item.status;
        existing.teacher_id = teacher.id;
        existing.note = item.note ?? existing.note ?? '';
      } else {
        db.attendance.push({
          id: `att-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
          student_id: item.student_id,
          teacher_id: teacher.id,
          class_id: class_id || student.class_id,
          date: targetDate,
          status: item.status,
          note: item.note || '',
        });
      }
    }

    saveDb(db);
    res.status(201).json({ message: `Saved attendance for ${items.length} student(s) on ${targetDate}.` });
  });

  // GET /homework
  router.get('/homework', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAuth(req, res, () => {
      const db = getDb();
      const homeworks = db.homeworks
        .map((h) => ({
          ...h,
          class_name: db.classes.find((c) => c.id === h.class_id)?.name || h.class_id,
        }))
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
      res.json({ homeworks, classes: db.classes, subjects: db.subjects });
    });
  });

  // POST /homework
  router.post('/homework', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const { title, subject, class_id, description, due_date, marks, fileName, fileData } = req.body as {
      title?: string;
      subject?: string;
      class_id?: string;
      description?: string;
      due_date?: string;
      marks?: number;
      fileName?: string;
      fileData?: string;
    };

    if (!title?.trim() || !subject?.trim() || !class_id || !due_date) {
      res.status(400).json({ error: 'Title, subject, class, and due date are required.' });
      return;
    }

    let uploaded: { fileUrl: string; safeName: string } | null = null;
    if (fileName && fileData) {
      uploaded = saveBase64Upload(fileName, fileData);
      if (!uploaded) {
        res.status(400).json({ error: 'Unsupported or oversized attachment file (max 8 MB).' });
        return;
      }
    }

    const row = {
      id: `hw-${Date.now()}`,
      teacher_id: teacher.id,
      class_id,
      subject: subject.trim(),
      title: title.trim(),
      description: (description || '').trim(),
      file: uploaded?.fileUrl || null,
      file_name: uploaded?.safeName || null,
      marks: Number(marks) || 20,
      due_date,
      status: 'Active' as const,
      created_at: new Date().toISOString().slice(0, 10),
    };
    db.homeworks.unshift(row);
    db.notifications.unshift({
      id: `nf-${Date.now()}`,
      teacher_id: teacher.id,
      type: 'homework',
      title: 'Homework Published',
      body: `"${row.title}" assigned to ${db.classes.find((c) => c.id === class_id)?.name || class_id}.`,
      read: false,
      created_at: new Date().toISOString(),
    });
    saveDb(db);
    res.status(201).json({ homework: row });
  });

  // DELETE /homework/:id
  router.delete('/homework/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.homeworks = db.homeworks.filter((h) => h.id !== req.params.id);
    saveDb(db);
    res.json({ message: 'Homework removed.' });
  });

  // GET /assignment
  router.get('/assignment', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAuth(req, res, () => {
      const db = getDb();
      const assignments = db.assignments
        .map((a) => ({
          ...a,
          class_name: db.classes.find((c) => c.id === a.class_id)?.name || a.class_id,
          submissions: db.assignment_submissions
            .filter((s) => s.assignment_id === a.id)
            .map((s) => ({
              ...s,
              student_name: db.students.find((st) => st.id === s.student_id)?.name || s.student_id,
              roll_number: db.students.find((st) => st.id === s.student_id)?.roll_number || '',
            })),
        }))
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
      res.json({ assignments, classes: db.classes, subjects: db.subjects });
    });
  });

  // POST /assignment
  router.post('/assignment', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const { title, subject, class_id, description, deadline, marks, fileName, fileData } = req.body as {
      title?: string;
      subject?: string;
      class_id?: string;
      description?: string;
      deadline?: string;
      marks?: number;
      fileName?: string;
      fileData?: string;
    };

    if (!title?.trim() || !subject?.trim() || !class_id || !deadline) {
      res.status(400).json({ error: 'Title, subject, class, and deadline are required.' });
      return;
    }

    let uploaded: { fileUrl: string; safeName: string } | null = null;
    let fileType: 'pdf' | 'image' | 'doc' | null = null;
    if (fileName && fileData) {
      uploaded = saveBase64Upload(fileName, fileData);
      if (!uploaded) {
        res.status(400).json({ error: 'Invalid file type or file too large (PDF/PNG/JPG/DOC, max 8 MB).' });
        return;
      }
      const ext = path.extname(uploaded.safeName).toLowerCase();
      fileType = ext === '.pdf' ? 'pdf' : ['.png', '.jpg', '.jpeg', '.webp'].includes(ext) ? 'image' : 'doc';
    }

    const row = {
      id: `asg-${Date.now()}`,
      teacher_id: teacher.id,
      class_id,
      subject: subject.trim(),
      title: title.trim(),
      description: (description || '').trim(),
      file: uploaded?.fileUrl || null,
      file_name: uploaded?.safeName || null,
      file_type: fileType,
      deadline,
      marks: Number(marks) || 50,
      created_at: new Date().toISOString().slice(0, 10),
    };
    db.assignments.unshift(row);
    saveDb(db);
    res.status(201).json({ assignment: row });
  });

  // PUT /assignment-submission/:id (grade student submission)
  router.put('/assignment-submission/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const sub = db.assignment_submissions.find((s) => s.id === req.params.id);
    if (!sub) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    const { marks_obtained, feedback } = req.body as { marks_obtained?: number; feedback?: string };
    sub.marks_obtained = Number(marks_obtained);
    sub.feedback = (feedback || '').trim();
    sub.status = 'Graded';
    saveDb(db);
    res.json({ submission: sub });
  });

  // GET /subjects & PUT /subject/:id (update online Meet/Zoom links)
  router.get('/subjects', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    res.json({
      subjects: db.subjects.map((s) => ({
        ...s,
        class_name: db.classes.find((c) => c.id === s.class_id)?.name || s.class_id,
      })),
    });
  });

  router.put('/subject/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const subject = db.subjects.find((s) => s.id === req.params.id);
    if (!subject) {
      res.status(404).json({ error: 'Subject not found.' });
      return;
    }
    const { meet_link, zoom_link, syllabus_progress } = req.body as {
      meet_link?: string;
      zoom_link?: string;
      syllabus_progress?: number;
    };
    if (meet_link !== undefined) {
      subject.meet_link = sanitizeExternalUrl(meet_link) || '';
    }
    if (zoom_link !== undefined) {
      subject.zoom_link = sanitizeExternalUrl(zoom_link) || '';
    }
    if (syllabus_progress !== undefined) {
      subject.syllabus_progress = Math.min(100, Math.max(0, Number(syllabus_progress) || 0));
    }
    saveDb(db);
    res.json({ subject });
  });

  // GET /exams & POST /exams & POST /exam-results
  router.get('/exams', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    const exams = db.exams.map((e) => ({
      ...e,
      class_name: db.classes.find((c) => c.id === e.class_id)?.name || e.class_id,
      results: db.exam_results
        .filter((r) => r.exam_id === e.id)
        .map((r) => ({
          ...r,
          student_name: db.students.find((s) => s.id === r.student_id)?.name || r.student_id,
          roll_number: db.students.find((s) => s.id === r.student_id)?.roll_number || '',
        })),
    }));
    res.json({ exams, classes: db.classes, students: db.students });
  });

  router.post('/exams', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const { title, subject, class_id, exam_type, exam_date, duration_minutes, total_marks } = req.body as {
      title?: string;
      subject?: string;
      class_id?: string;
      exam_type?: 'Test' | 'Quiz' | 'Mid Term' | 'Final Term';
      exam_date?: string;
      duration_minutes?: number;
      total_marks?: number;
    };

    if (!title?.trim() || !subject?.trim() || !class_id || !exam_date) {
      res.status(400).json({ error: 'Title, subject, class, and exam date are required.' });
      return;
    }

    const exam = {
      id: `ex-${Date.now()}`,
      teacher_id: teacher.id,
      class_id,
      subject: subject.trim(),
      title: title.trim(),
      exam_type: exam_type || 'Test',
      exam_date,
      duration_minutes: Number(duration_minutes) || 45,
      total_marks: Number(total_marks) || 50,
      status: 'Upcoming' as const,
    };
    db.exams.unshift(exam);
    db.notifications.unshift({
      id: `nf-${Date.now()}`,
      teacher_id: teacher.id,
      type: 'exam',
      title: 'Exam Created',
      body: `${exam.exam_type}: "${exam.title}" scheduled for ${exam.exam_date}.`,
      read: false,
      created_at: new Date().toISOString(),
    });
    saveDb(db);
    res.status(201).json({ exam });
  });

  router.post('/exam-results', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const { exam_id, results } = req.body as {
      exam_id?: string;
      results?: Array<{ student_id: string; marks_obtained: number; remarks?: string }>;
    };
    const exam = db.exams.find((e) => e.id === exam_id);
    if (!exam || !Array.isArray(results)) {
      res.status(400).json({ error: 'Valid exam_id and results array are required.' });
      return;
    }
    for (const r of results) {
      const score = Math.min(exam.total_marks, Math.max(0, Number(r.marks_obtained) || 0));
      const pct = exam.total_marks ? (score / exam.total_marks) * 100 : 0;
      const existing = db.exam_results.find(
        (er) => er.exam_id === exam.id && er.student_id === r.student_id
      );
      if (existing) {
        existing.marks_obtained = score;
        existing.grade = calculateGrade(pct);
        existing.remarks = (r.remarks || '').trim();
      } else {
        db.exam_results.push({
          id: `er-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          exam_id: exam.id,
          student_id: r.student_id,
          marks_obtained: score,
          grade: calculateGrade(pct),
          remarks: (r.remarks || '').trim(),
        });
      }
    }
    exam.status = 'Completed';
    saveDb(db);
    res.status(201).json({ message: 'Exam results saved successfully.' });
  });

  // GET /marks & POST /marks
  router.get('/marks', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAuth(req, res, () => {
      const db = getDb();
      const classId = typeof req.query.class_id === 'string' ? req.query.class_id : '';
      const subject = typeof req.query.subject === 'string' ? req.query.subject : '';
      const term = typeof req.query.term === 'string' ? req.query.term : '';

      const marks = db.marks
        .filter((m) => (!classId || m.class_id === classId))
        .filter((m) => (!subject || m.subject === subject))
        .filter((m) => (!term || m.term === term))
        .map((m) => ({
          ...m,
          student_name: db.students.find((s) => s.id === m.student_id)?.name || m.student_id,
          roll_number: db.students.find((s) => s.id === m.student_id)?.roll_number || '',
          grade: calculateGrade((m.marks / (m.total_marks || 100)) * 100),
        }));

      res.json({ marks, students: db.students, classes: db.classes, subjects: db.subjects });
    });
  });

  router.post('/marks', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const { entries, class_id, subject, term, total_marks } = req.body as {
      class_id?: string;
      subject?: string;
      term?: 'Mid Term' | 'Final Term' | 'Monthly Test';
      total_marks?: number;
      entries?: Array<{ student_id: string; marks: number }>;
    };

    if (!class_id || !subject || !term || !Array.isArray(entries)) {
      res.status(400).json({ error: 'Class, subject, term, and marks entries are required.' });
      return;
    }

    const maxMarks = Number(total_marks) || 100;
    const nowDate = new Date().toISOString().slice(0, 10);

    for (const entry of entries) {
      const value = Math.min(maxMarks, Math.max(0, Number(entry.marks) || 0));
      const existing = db.marks.find(
        (m) => m.student_id === entry.student_id && m.subject === subject && m.term === term
      );
      if (existing) {
        existing.marks = value;
        existing.total_marks = maxMarks;
        existing.updated_at = nowDate;
      } else {
        db.marks.push({
          id: `m-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          student_id: entry.student_id,
          teacher_id: teacher.id,
          class_id,
          subject,
          term,
          marks: value,
          total_marks: maxMarks,
          updated_at: nowDate,
        });
      }
    }

    saveDb(db);
    res.status(201).json({ message: `Marks saved for ${entries.length} student(s).` });
  });

  // GET /timetable
  router.get('/timetable', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAuth(req, res, () => {
      const teacher = (req as Request & { teacher: TeacherRow }).teacher;
      const db = getDb();
      const timetable = db.timetable
        .filter((slot) => slot.teacher_id === teacher.id)
        .map((slot) => ({
          ...slot,
          class_name: db.classes.find((c) => c.id === slot.class_id)?.name || slot.class_id,
          section_name: db.sections.find((s) => s.id === slot.section_id)?.name || '',
        }));
      res.json({ timetable });
    });
  });

  // Notices: GET /notices, POST /notice, PUT /notice/:id, DELETE /notice/:id
  router.get('/notices', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    res.json({ notices: db.notices.sort((a, b) => b.updated_at.localeCompare(a.updated_at)) });
  });

  router.post('/notice', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const { title, content, audience, priority } = req.body as {
      title?: string;
      content?: string;
      audience?: 'All' | 'Students' | 'Parents' | 'Grade 9' | 'Grade 10';
      priority?: 'Normal' | 'Important';
    };
    if (!title?.trim() || !content?.trim()) {
      res.status(400).json({ error: 'Notice title and content are required.' });
      return;
    }
    const now = new Date().toISOString().slice(0, 10);
    const notice = {
      id: `not-${Date.now()}`,
      teacher_id: teacher.id,
      title: title.trim(),
      content: content.trim(),
      audience: audience || 'All',
      priority: priority || 'Normal',
      created_at: now,
      updated_at: now,
    };
    db.notices.unshift(notice);
    saveDb(db);
    res.status(201).json({ notice });
  });

  router.put('/notice/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    const notice = db.notices.find((n) => n.id === req.params.id);
    if (!notice) {
      res.status(404).json({ error: 'Notice not found.' });
      return;
    }
    const { title, content, audience, priority } = req.body as {
      title?: string;
      content?: string;
      audience?: 'All' | 'Students' | 'Parents' | 'Grade 9' | 'Grade 10';
      priority?: 'Normal' | 'Important';
    };
    if (title?.trim()) notice.title = title.trim();
    if (content?.trim()) notice.content = content.trim();
    if (audience) notice.audience = audience;
    if (priority) notice.priority = priority;
    notice.updated_at = new Date().toISOString().slice(0, 10);
    saveDb(db);
    res.json({ notice });
  });

  router.delete('/notice/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.notices = db.notices.filter((n) => n.id !== req.params.id);
    saveDb(db);
    res.json({ message: 'Notice deleted.' });
  });

  // Messages: GET /messages, POST /message
  router.get('/messages', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    res.json({
      messages: db.messages.sort((a, b) => a.created_at.localeCompare(b.created_at)),
      contacts: [
        { thread_id: 'principal-1', name: 'Dr. Margaret Al-Mansoor (Principal)', role: 'principal' },
        { thread_id: 'parent-1', name: 'Tariq Rahman (Parent of Ayesha)', role: 'parent' },
        { thread_id: 'parent-2', name: 'Nadia Ahmed (Parent of Bilal)', role: 'parent' },
        { thread_id: 'student-7', name: 'Mariam Iqbal (Grade 10A)', role: 'student' },
        { thread_id: 'student-1', name: 'Ayesha Rahman (Grade 9A)', role: 'student' },
      ],
    });
  });

  router.post('/message', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const { thread_id, receiver, receiver_role, message } = req.body as {
      thread_id?: string;
      receiver?: string;
      receiver_role?: 'principal' | 'parent' | 'student';
      message?: string;
    };
    if (!receiver?.trim() || !message?.trim()) {
      res.status(400).json({ error: 'Receiver and message text are required.' });
      return;
    }
    const row = {
      id: `msg-${Date.now()}`,
      sender: teacher.name,
      sender_role: 'teacher' as const,
      receiver: receiver.trim(),
      receiver_role: receiver_role || 'parent',
      thread_id: thread_id || `thread-${Date.now()}`,
      message: message.trim(),
      read: true,
      created_at: new Date().toISOString(),
    };
    db.messages.push(row);
    saveDb(db);
    res.status(201).json({ message: row });
  });

  // Resources: GET /resources, POST /resource, DELETE /resource/:id
  router.get('/resources', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    res.json({
      resources: db.resources.map((r) => ({
        ...r,
        class_name: db.classes.find((c) => c.id === r.class_id)?.name || r.class_id,
      })),
      classes: db.classes,
    });
  });

  router.post('/resource', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const { title, subject, class_id, resource_type, description, external_url, fileName, fileData } =
      req.body as {
        title?: string;
        subject?: string;
        class_id?: string;
        resource_type?: 'PDF' | 'Notes' | 'Video' | 'PPT';
        description?: string;
        external_url?: string;
        fileName?: string;
        fileData?: string;
      };
    if (!title?.trim() || !subject?.trim() || !class_id) {
      res.status(400).json({ error: 'Title, subject, and class are required.' });
      return;
    }
    let uploaded: { fileUrl: string; safeName: string } | null = null;
    if (fileName && fileData) {
      uploaded = saveBase64Upload(fileName, fileData);
      if (!uploaded) {
        res.status(400).json({ error: 'Unsupported or oversized resource file (max 8 MB).' });
        return;
      }
    }
    const row = {
      id: `res-${Date.now()}`,
      teacher_id: teacher.id,
      class_id,
      subject: subject.trim(),
      title: title.trim(),
      resource_type: resource_type || 'PDF',
      description: (description || '').trim(),
      file: uploaded?.fileUrl || null,
      file_name: uploaded?.safeName || null,
      external_url: sanitizeExternalUrl(external_url),
      created_at: new Date().toISOString().slice(0, 10),
    };
    db.resources.unshift(row);
    saveDb(db);
    res.status(201).json({ resource: row });
  });

  router.delete('/resource/:id', requireAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.resources = db.resources.filter((r) => r.id !== req.params.id);
    saveDb(db);
    res.json({ message: 'Resource deleted.' });
  });

  // Leave management: GET /leaves, POST /leave
  router.get('/leaves', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    res.json({
      leaves: db.teacher_leave
        .filter((l) => l.teacher_id === teacher.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    });
  });

  router.post('/leave', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const { leave_type, start_date, end_date, reason } = req.body as {
      leave_type?: 'Sick Leave' | 'Casual Leave' | 'Academic Duty' | 'Emergency';
      start_date?: string;
      end_date?: string;
      reason?: string;
    };
    if (!start_date || !end_date || !reason?.trim()) {
      res.status(400).json({ error: 'Start date, end date, and reason are required.' });
      return;
    }
    const row = {
      id: `lv-${Date.now()}`,
      teacher_id: teacher.id,
      leave_type: leave_type || 'Casual Leave',
      start_date,
      end_date,
      reason: reason.trim(),
      status: 'Pending' as const,
      approved_by: null,
      created_at: new Date().toISOString().slice(0, 10),
    };
    db.teacher_leave.unshift(row);
    saveDb(db);
    res.status(201).json({ leave: row });
  });

  // Notifications
  router.get('/notifications', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    res.json({
      notifications: db.notifications
        .filter((n) => n.teacher_id === teacher.id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    });
  });

  router.put('/notifications/mark-read', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    db.notifications.forEach((n) => {
      if (n.teacher_id === teacher.id) n.read = true;
    });
    saveDb(db);
    res.json({ message: 'All notifications marked as read.' });
  });

  // Reports
  router.get('/reports', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    // Attendance trend by date
    const dates = [...new Set(db.attendance.map((a) => a.date))].sort();
    const attendanceReport = dates.map((date) => {
      const dayRows = db.attendance.filter((a) => a.date === date);
      return {
        date: date.slice(5),
        Present: dayRows.filter((a) => a.status === 'Present').length,
        Late: dayRows.filter((a) => a.status === 'Late').length,
        Leave: dayRows.filter((a) => a.status === 'Leave').length,
        Absent: dayRows.filter((a) => a.status === 'Absent').length,
      };
    });

    // Result report by subject
    const subjects = [...new Set(db.marks.map((m) => m.subject))];
    const resultReport = subjects.map((subject) => {
      const rows = db.marks.filter((m) => m.subject === subject);
      const avg = rows.length
        ? Math.round(rows.reduce((s, m) => s + (m.marks / m.total_marks) * 100, 0) / rows.length)
        : 0;
      const midAvg = (() => {
        const subRows = rows.filter((m) => m.term === 'Mid Term');
        return subRows.length ? Math.round(subRows.reduce((s, m) => s + m.marks, 0) / subRows.length) : 0;
      })();
      const monthlyAvg = (() => {
        const subRows = rows.filter((m) => m.term === 'Monthly Test');
        return subRows.length ? Math.round(subRows.reduce((s, m) => s + m.marks, 0) / subRows.length) : 0;
      })();
      return { subject, Average: avg, 'Mid Term': midAvg, 'Monthly Test': monthlyAvg };
    });

    // Homework & assignment report
    const homeworkReport = db.homeworks.map((h) => ({
      title: h.title.slice(0, 26),
      class_name: db.classes.find((c) => c.id === h.class_id)?.name || h.class_id,
      subject: h.subject,
      due_date: h.due_date,
      marks: h.marks,
      status: h.status,
    }));

    // Student performance leaderboard
    const performanceReport = db.students
      .map((s) => {
        const mRows = db.marks.filter((m) => m.student_id === s.id);
        const avg = mRows.length
          ? Math.round(mRows.reduce((sum, m) => sum + (m.marks / m.total_marks) * 100, 0) / mRows.length)
          : 0;
        const aRows = db.attendance.filter((a) => a.student_id === s.id);
        const attRate = aRows.length
          ? Math.round(
              (aRows.filter((a) => a.status === 'Present' || a.status === 'Late').length / aRows.length) *
                100
            )
          : 0;
        return {
          name: s.name,
          roll_number: s.roll_number,
          class_name: db.classes.find((c) => c.id === s.class_id)?.name || s.class_id,
          average: avg,
          attendance: attRate,
          grade: calculateGrade(avg),
        };
      })
      .sort((a, b) => b.average - a.average);

    res.json({ attendanceReport, resultReport, homeworkReport, performanceReport });
  });

  // Profile: GET /profile, PUT /profile
  router.get('/profile', (req: Request, res: Response, next: NextFunction) => {
    if (!isApiRequest(req, isMountedUnderApi)) {
      next();
      return;
    }
    requireAuth(req, res, () => {
      const teacher = (req as Request & { teacher: TeacherRow }).teacher;
      res.json({ profile: sanitizeTeacher(teacher) });
    });
  });

  router.put('/profile', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const row = db.teachers.find((t) => t.id === teacher.id);
    if (!row) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }
    const {
      name,
      phone,
      department,
      designation,
      qualification,
      bio,
      two_factor_enabled,
      language,
      theme,
      avatarFileName,
      avatarData,
    } = req.body as Partial<TeacherRow> & { avatarFileName?: string; avatarData?: string };

    if (name?.trim()) row.name = name.trim();
    if (phone !== undefined) row.phone = String(phone).trim();
    if (department?.trim()) row.department = department.trim();
    if (designation?.trim()) row.designation = designation.trim();
    if (qualification?.trim()) row.qualification = qualification.trim();
    if (bio !== undefined) row.bio = String(bio).trim();
    if (typeof two_factor_enabled === 'boolean') row.two_factor_enabled = two_factor_enabled;
    if (language === 'en' || language === 'ur') row.language = language;
    if (theme === 'light' || theme === 'dark') row.theme = theme;

    if (avatarFileName && avatarData) {
      const uploaded = saveBase64Upload(avatarFileName, avatarData);
      if (!uploaded) {
        res.status(400).json({ error: 'Invalid profile picture format or size.' });
        return;
      }
      row.avatar_url = uploaded.fileUrl;
    }

    saveDb(db);
    res.json({ profile: sanitizeTeacher(row), message: 'Profile updated successfully.' });
  });

  // PUT /password
  router.put('/password', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const row = db.teachers.find((t) => t.id === teacher.id);
    if (!row) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      res.status(400).json({ error: 'Current password and a new password (min 6 chars) are required.' });
      return;
    }
    const envPass = process.env.TEACHER_INITIAL_PASSWORD?.trim();
    const validCurrent =
      (envPass ? currentPassword === envPass : false) || verifyPassword(currentPassword, row.password_hash);
    if (!validCurrent) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    row.password_hash = hashPassword(newPassword);
    saveDb(db);
    res.json({ message: 'Password changed successfully.' });
  });

  // =========================================================================
  // PUBLIC: CLASSES/SECTIONS, STUDENT UPDATES (HOLIDAYS/DATESHEETS) & RESULTS
  // =========================================================================
  router.get('/classes-sections', (_req: Request, res: Response) => {
    const db = getDb();
    res.json({ classes: db.classes, sections: db.sections });
  });

  router.get('/student-updates', (_req: Request, res: Response) => {
    const db = getDb();
    const updates = db.head_announcements
      .filter((a) => a.audience === 'students' || a.audience === 'both')
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    res.json({ updates });
  });

  router.get('/results/lookup', (req: Request, res: Response) => {
    const rollNumber = typeof req.query.roll_number === 'string' ? req.query.roll_number.trim().toLowerCase() : '';
    const classId = typeof req.query.class_id === 'string' ? req.query.class_id.trim() : '';
    const sectionId = typeof req.query.section_id === 'string' ? req.query.section_id.trim() : '';
    const examTerm = typeof req.query.exam_term === 'string' ? req.query.exam_term.trim() : '';

    if (!rollNumber || !classId || !sectionId) {
      res.status(400).json({ error: 'Please enter Roll Number, Class, and Section to check your result.' });
      return;
    }

    const db = getDb();
    const matches = db.published_results
      .filter(
        (r) =>
          r.roll_number.trim().toLowerCase() === rollNumber &&
          r.class_id === classId &&
          r.section_id === sectionId &&
          (!examTerm || examTerm === 'All' || r.exam_term === examTerm)
      )
      .sort((a, b) => b.published_at.localeCompare(a.published_at))
      .map((r) => ({
        id: r.id,
        student_name: r.student_name,
        roll_number: r.roll_number,
        class_id: r.class_id,
        class_name: db.classes.find((c) => c.id === r.class_id)?.name || r.class_id,
        section_id: r.section_id,
        section_name: db.sections.find((s) => s.id === r.section_id)?.name || r.section_id,
        exam_title: r.exam_title,
        exam_term: r.exam_term,
        subjects: r.subjects,
        total_obtained: r.total_obtained,
        total_marks: r.total_marks,
        percentage: r.percentage,
        grade: r.grade,
        status: r.status,
        remarks: r.remarks,
        published_by_name: r.published_by_name,
        published_at: r.published_at,
      }));

    if (matches.length === 0) {
      res.status(404).json({
        error: 'No published result found for that Roll Number, Class, and Section. Please double-check your details.',
      });
      return;
    }

    res.json({ results: matches });
  });

  // =========================================================================
  // STUDENT AUTH & DASHBOARD PORTAL
  // =========================================================================
  router.post('/student/register', (req: Request, res: Response) => {
    const { name, roll_number, class_id, section_id, email, password } = req.body as {
      name?: string;
      roll_number?: string;
      class_id?: string;
      section_id?: string;
      email?: string;
      password?: string;
    };
    const trimmedName = (name || '').trim();
    const trimmedRoll = (roll_number || '').trim().toUpperCase();
    const trimmedEmail = (email || '').trim().toLowerCase();

    if (!trimmedName || !trimmedRoll || !class_id || !section_id || !password) {
      res.status(400).json({ error: 'Name, Roll Number, Class, Section, and Password are required.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const db = getDb();
    if (!db.classes.some((c) => c.id === class_id)) {
      res.status(400).json({ error: 'Selected class is invalid.' });
      return;
    }
    if (!db.sections.some((s) => s.id === section_id && s.class_id === class_id)) {
      res.status(400).json({ error: 'Selected section does not belong to this class.' });
      return;
    }

    const duplicate = db.students.some(
      (s) =>
        s.roll_number.trim().toUpperCase() === trimmedRoll &&
        s.class_id === class_id &&
        s.section_id === section_id
    );
    if (duplicate) {
      res.status(409).json({
        error: 'A student with this Roll Number already exists in this Class & Section. Please sign in or contact your Class Incharge / School Head.',
      });
      return;
    }
    if (trimmedEmail && db.students.some((s) => s.email.toLowerCase() === trimmedEmail)) {
      res.status(409).json({ error: 'This email is already registered with another student account.' });
      return;
    }

    const newStudent: StudentRow = {
      id: `s-${Date.now()}`,
      roll_number: trimmedRoll,
      name: trimmedName,
      email: trimmedEmail || `${trimmedRoll.toLowerCase().replace(/[^a-z0-9]/g, '')}@student.fsdwebschool.edu`,
      gender: '—',
      date_of_birth: '',
      address: '',
      class_id,
      section_id,
      admission_date: new Date().toISOString().slice(0, 10),
      password_hash: hashPassword(password),
    };
    db.students.push(newStudent);
    db.class_students.push({
      id: `cs-${Date.now()}`,
      class_id,
      section_id,
      student_id: newStudent.id,
    });
    saveDb(db);

    const token = createStudentSessionToken(newStudent.id);
    res.status(201).json({
      token,
      student: {
        ...sanitizeStudent(newStudent),
        class_name: db.classes.find((c) => c.id === class_id)?.name || class_id,
        section_name: db.sections.find((s) => s.id === section_id)?.name || section_id,
      },
      message: 'Student account created successfully.',
    });
  });

  router.post('/student/login', (req: Request, res: Response) => {
    const { identifier, class_id, section_id, password } = req.body as {
      identifier?: string;
      class_id?: string;
      section_id?: string;
      password?: string;
    };
    if (!identifier?.trim() || !password) {
      res.status(400).json({ error: 'Roll Number/Email and password are required.' });
      return;
    }
    const db = getDb();
    const norm = identifier.trim().toLowerCase();
    const student = db.students.find((s) => {
      const idMatch =
        s.roll_number.trim().toLowerCase() === norm ||
        (s.email && s.email.trim().toLowerCase() === norm);
      if (!idMatch) return false;
      if (class_id && s.class_id !== class_id) return false;
      if (section_id && s.section_id !== section_id) return false;
      return true;
    });

    if (!student || !student.password_hash) {
      res.status(401).json({
        error: student && !student.password_hash
          ? 'No password is set for this student yet. Ask your School Head to set a password, or create a new student account.'
          : 'Invalid Roll Number/Email or password.',
      });
      return;
    }
    if (!verifyPassword(password, student.password_hash)) {
      res.status(401).json({ error: 'Invalid Roll Number/Email or password.' });
      return;
    }

    const token = createStudentSessionToken(student.id);
    res.json({
      token,
      student: {
        ...sanitizeStudent(student),
        class_name: db.classes.find((c) => c.id === student.class_id)?.name || student.class_id,
        section_name: db.sections.find((s) => s.id === student.section_id)?.name || student.section_id,
      },
    });
  });

  router.post('/student/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      studentSessions.delete(authHeader.slice(7).trim());
    }
    res.json({ message: 'Signed out.' });
  });

  router.get('/student-portal/dashboard', requireStudentAuth, (req: Request, res: Response) => {
    const student = (req as Request & { student: StudentRow }).student;
    const db = getDb();
    const cls = db.classes.find((c) => c.id === student.class_id);
    const sec = db.sections.find((s) => s.id === student.section_id);
    const assignment = db.class_incharges.find(
      (i) => i.class_id === student.class_id && i.section_id === student.section_id
    );
    const inchargeTeacher = assignment
      ? db.teachers.find((t) => t.id === assignment.teacher_id)
      : null;

    const announcements = db.head_announcements
      .filter((a) => a.audience === 'students' || a.audience === 'both')
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    const leaves = db.student_leaves
      .filter((l) => l.student_id === student.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    const results = db.published_results
      .filter(
        (r) =>
          r.roll_number.trim().toLowerCase() === student.roll_number.trim().toLowerCase() &&
          r.class_id === student.class_id &&
          r.section_id === student.section_id
      )
      .sort((a, b) => b.published_at.localeCompare(a.published_at))
      .map((r) => ({
        ...r,
        class_name: cls?.name || r.class_id,
        section_name: sec?.name || r.section_id,
      }));

    res.json({
      student: {
        ...sanitizeStudent(student),
        class_name: cls?.name || student.class_id,
        section_name: sec?.name || student.section_id,
      },
      incharge: inchargeTeacher
        ? {
            name: inchargeTeacher.name,
            teacher_code: inchargeTeacher.teacher_code,
            department: inchargeTeacher.department,
            email: inchargeTeacher.email,
          }
        : null,
      announcements,
      leaves,
      results,
    });
  });

  router.post('/student-portal/leave', requireStudentAuth, (req: Request, res: Response) => {
    const student = (req as Request & { student: StudentRow }).student;
    const { send_to, start_date, end_date, reason } = req.body as {
      send_to?: 'incharge' | 'head' | 'both';
      start_date?: string;
      end_date?: string;
      reason?: string;
    };
    const validTargets = new Set(['incharge', 'head', 'both']);
    const target = validTargets.has(String(send_to)) ? (send_to as 'incharge' | 'head' | 'both') : 'incharge';

    if (!start_date || !end_date || !reason?.trim()) {
      res.status(400).json({ error: 'From date, To date, and leave reason are required.' });
      return;
    }

    const db = getDb();
    const clsName = db.classes.find((c) => c.id === student.class_id)?.name || student.class_id;
    const secName = db.sections.find((s) => s.id === student.section_id)?.name || student.section_id;

    const leaveRow = {
      id: `slv-${Date.now()}`,
      student_id: student.id,
      student_name: student.name,
      roll_number: student.roll_number,
      class_id: student.class_id,
      section_id: student.section_id,
      send_to: target,
      start_date,
      end_date,
      reason: reason.trim().slice(0, 600),
      status: 'Pending' as const,
      reviewed_by: null,
      reviewer_note: '',
      created_at: new Date().toISOString(),
      reviewed_at: null,
    };
    db.student_leaves.unshift(leaveRow);

    if (target === 'incharge' || target === 'both') {
      const assignment = db.class_incharges.find(
        (i) => i.class_id === student.class_id && i.section_id === student.section_id
      );
      if (assignment) {
        db.notifications.unshift({
          id: `nf-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          teacher_id: assignment.teacher_id,
          type: 'leave',
          title: `Student Leave Request: ${student.name}`,
          body: `${student.name} (${student.roll_number}, ${clsName} ${secName}) requested leave (${start_date} to ${end_date}). Open Class Incharge to review.`,
          read: false,
          created_at: new Date().toISOString(),
        });
      }
    }

    if (target === 'head' || target === 'both') {
      db.admin_notifications.unshift({
        id: `anf-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        application_id: null,
        title: `Student Leave Request: ${student.name}`,
        message: `${student.name} (${student.roll_number}, ${clsName} ${secName}) requested leave from ${start_date} to ${end_date}. Reason: ${leaveRow.reason}`,
        read: false,
        created_at: new Date().toISOString(),
      });
    }

    saveDb(db);
    res.status(201).json({
      leave: leaveRow,
      message:
        target === 'both'
          ? 'Leave application sent to both your Class Incharge and School Head.'
          : target === 'head'
            ? 'Leave application sent to the School Head.'
            : 'Leave application sent to your Class Incharge.',
    });
  });

  // =========================================================================
  // TEACHER: HEAD ANNOUNCEMENTS & CLASS INCHARGE BACKEND (RESULTS & LEAVES)
  // =========================================================================
  router.get('/teacher/head-announcements', requireAuth, (_req: Request, res: Response) => {
    const db = getDb();
    const announcements = db.head_announcements
      .filter((a) => a.audience === 'teachers' || a.audience === 'both')
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    res.json({ announcements });
  });

  router.get('/incharge/overview', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const myAssignments = db.class_incharges
      .filter((i) => i.teacher_id === teacher.id)
      .map((i) => ({
        ...i,
        class_name: db.classes.find((c) => c.id === i.class_id)?.name || i.class_id,
        section_name: db.sections.find((s) => s.id === i.section_id)?.name || i.section_id,
      }));

    const isAssigned = (classId: string, sectionId: string) =>
      myAssignments.some((a) => a.class_id === classId && a.section_id === sectionId);

    const students = db.students
      .filter((s) => isAssigned(s.class_id, s.section_id))
      .map((s) => ({
        ...sanitizeStudent(s),
        class_name: db.classes.find((c) => c.id === s.class_id)?.name || s.class_id,
        section_name: db.sections.find((sec) => sec.id === s.section_id)?.name || s.section_id,
      }));

    const results = db.published_results
      .filter((r) => isAssigned(r.class_id, r.section_id) || r.published_by_teacher_id === teacher.id)
      .sort((a, b) => b.published_at.localeCompare(a.published_at))
      .map((r) => ({
        ...r,
        class_name: db.classes.find((c) => c.id === r.class_id)?.name || r.class_id,
        section_name: db.sections.find((sec) => sec.id === r.section_id)?.name || r.section_id,
      }));

    const leaves = db.student_leaves
      .filter((l) => isAssigned(l.class_id, l.section_id) && (l.send_to === 'incharge' || l.send_to === 'both'))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((l) => ({
        ...l,
        class_name: db.classes.find((c) => c.id === l.class_id)?.name || l.class_id,
        section_name: db.sections.find((sec) => sec.id === l.section_id)?.name || l.section_id,
      }));

    res.json({ assignments: myAssignments, students, results, leaves });
  });

  router.post('/incharge/results', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const {
      student_name,
      roll_number,
      class_id,
      section_id,
      exam_title,
      exam_term,
      subjects,
      remarks,
    } = req.body as {
      student_name?: string;
      roll_number?: string;
      class_id?: string;
      section_id?: string;
      exam_title?: string;
      exam_term?: 'Monthly Test' | 'Mid Term' | 'Final Term' | 'Quiz';
      subjects?: ResultSubjectEntry[];
      remarks?: string;
    };

    const trimmedName = (student_name || '').trim();
    const trimmedRoll = (roll_number || '').trim().toUpperCase();
    if (!trimmedName || !trimmedRoll || !class_id || !section_id || !exam_title?.trim()) {
      res.status(400).json({ error: 'Student name, roll number, class, section, and exam title are required.' });
      return;
    }

    const assigned = db.class_incharges.some(
      (i) => i.teacher_id === teacher.id && i.class_id === class_id && i.section_id === section_id
    );
    if (!assigned) {
      res.status(403).json({
        error: 'You are not assigned as Class Incharge for this Class & Section. Ask the School Head to assign you first.',
      });
      return;
    }

    const cleanSubjects: ResultSubjectEntry[] = Array.isArray(subjects)
      ? subjects
          .map((sub) => ({
            name: String(sub.name || '').trim().slice(0, 60),
            obtained: Math.max(0, Number(sub.obtained) || 0),
            total: Math.max(1, Number(sub.total) || 100),
          }))
          .filter((sub) => sub.name.length > 0)
      : [];

    if (cleanSubjects.length === 0) {
      res.status(400).json({ error: 'Add at least one subject with marks.' });
      return;
    }
    for (const s of cleanSubjects) {
      if (s.obtained > s.total) {
        res.status(400).json({ error: `Obtained marks for "${s.name}" cannot exceed total marks (${s.total}).` });
        return;
      }
    }

    const totalObtained = cleanSubjects.reduce((sum, s) => sum + s.obtained, 0);
    const totalMarks = cleanSubjects.reduce((sum, s) => sum + s.total, 0);
    const percentage = totalMarks > 0 ? Math.round((totalObtained / totalMarks) * 100) : 0;
    const allowedTerms = new Set(['Monthly Test', 'Mid Term', 'Final Term', 'Quiz']);
    const safeTerm = allowedTerms.has(String(exam_term))
      ? (exam_term as 'Monthly Test' | 'Mid Term' | 'Final Term' | 'Quiz')
      : 'Mid Term';

    const row = {
      id: `pubres-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      student_name: trimmedName,
      roll_number: trimmedRoll,
      class_id,
      section_id,
      exam_title: exam_title.trim().slice(0, 100),
      exam_term: safeTerm,
      subjects: cleanSubjects,
      total_obtained: totalObtained,
      total_marks: totalMarks,
      percentage,
      grade: calculateGrade(percentage),
      status: (percentage >= 40 ? 'Pass' : 'Fail') as 'Pass' | 'Fail',
      remarks: (remarks || '').trim().slice(0, 240),
      published_by_teacher_id: teacher.id,
      published_by_name: teacher.name,
      published_at: new Date().toISOString(),
    };

    db.published_results.unshift(row);
    saveDb(db);
    res.status(201).json({
      result: row,
      message: `Result published for ${trimmedName} (${trimmedRoll}). Students can now view it on the Results page.`,
    });
  });

  router.delete('/incharge/results/:id', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const row = db.published_results.find((r) => r.id === req.params.id);
    if (!row) {
      res.status(404).json({ error: 'Result not found.' });
      return;
    }
    const allowed =
      row.published_by_teacher_id === teacher.id ||
      db.class_incharges.some(
        (i) => i.teacher_id === teacher.id && i.class_id === row.class_id && i.section_id === row.section_id
      );
    if (!allowed) {
      res.status(403).json({ error: 'You are not permitted to delete this result.' });
      return;
    }
    db.published_results = db.published_results.filter((r) => r.id !== row.id);
    saveDb(db);
    res.json({ message: 'Published result deleted.' });
  });

  router.post('/incharge/leaves/:id/decision', requireAuth, (req: Request, res: Response) => {
    const teacher = (req as Request & { teacher: TeacherRow }).teacher;
    const db = getDb();
    const leave = db.student_leaves.find((l) => l.id === req.params.id);
    if (!leave) {
      res.status(404).json({ error: 'Leave request not found.' });
      return;
    }
    const assigned = db.class_incharges.some(
      (i) => i.teacher_id === teacher.id && i.class_id === leave.class_id && i.section_id === leave.section_id
    );
    if (!assigned || leave.send_to === 'head') {
      res.status(403).json({ error: 'You are not authorized to review this leave request.' });
      return;
    }
    const { decision, note } = req.body as { decision?: 'Approved' | 'Rejected'; note?: string };
    if (decision !== 'Approved' && decision !== 'Rejected') {
      res.status(400).json({ error: 'Decision must be Approved or Rejected.' });
      return;
    }
    leave.status = decision;
    leave.reviewed_by = `${teacher.name} (Class Incharge)`;
    leave.reviewer_note = (note || '').trim().slice(0, 240);
    leave.reviewed_at = new Date().toISOString();
    saveDb(db);
    res.json({ leave, message: `Leave request marked as ${decision}.` });
  });

  // =========================================================================
  // SCHOOL HEAD / ADMIN CONTROL PANEL APIS
  // =========================================================================
  router.get('/head/overview', requireAdminAuth, (_req: Request, res: Response) => {
    const db = getDb();
    const announcements = [...db.head_announcements].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
    const incharges = db.class_incharges.map((inc) => {
      const t = db.teachers.find((tr) => tr.id === inc.teacher_id);
      const cls = db.classes.find((c) => c.id === inc.class_id);
      const sec = db.sections.find((s) => s.id === inc.section_id);
      return {
        ...inc,
        teacher_name: t?.name || inc.teacher_id,
        teacher_code: t?.teacher_code || '',
        teacher_email: t?.email || '',
        class_name: cls?.name || inc.class_id,
        section_name: sec?.name || inc.section_id,
      };
    });
    const studentLeaves = [...db.student_leaves]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((l) => ({
        ...l,
        class_name: db.classes.find((c) => c.id === l.class_id)?.name || l.class_id,
        section_name: db.sections.find((s) => s.id === l.section_id)?.name || l.section_id,
      }));
    const publishedResults = [...db.published_results]
      .sort((a, b) => b.published_at.localeCompare(a.published_at))
      .map((r) => ({
        ...r,
        class_name: db.classes.find((c) => c.id === r.class_id)?.name || r.class_id,
        section_name: db.sections.find((s) => s.id === r.section_id)?.name || r.section_id,
      }));
    const students = db.students.map((s) => ({
      ...sanitizeStudent(s),
      class_name: db.classes.find((c) => c.id === s.class_id)?.name || s.class_id,
      section_name: db.sections.find((sec) => sec.id === s.section_id)?.name || s.section_id,
    }));

    res.json({
      announcements,
      incharges,
      classes: db.classes,
      sections: db.sections,
      teachers: db.teachers.map(sanitizeTeacher),
      studentLeaves,
      publishedResults,
      students,
    });
  });

  router.post('/head/announcements', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    const { title, content, audience, category, event_date, fileName, fileData } = req.body as {
      title?: string;
      content?: string;
      audience?: 'teachers' | 'students' | 'both';
      category?: 'General' | 'Holiday' | 'Datesheet' | 'Exam' | 'Event';
      event_date?: string;
      fileName?: string;
      fileData?: string;
    };

    if (!title?.trim() || !content?.trim()) {
      res.status(400).json({ error: 'Announcement title and message are required.' });
      return;
    }

    const validAudiences = new Set(['teachers', 'students', 'both']);
    const safeAudience = validAudiences.has(String(audience))
      ? (audience as 'teachers' | 'students' | 'both')
      : 'both';
    const validCategories = new Set(['General', 'Holiday', 'Datesheet', 'Exam', 'Event']);
    const safeCategory = validCategories.has(String(category))
      ? (category as 'General' | 'Holiday' | 'Datesheet' | 'Exam' | 'Event')
      : 'General';

    let uploaded: { fileUrl: string; safeName: string } | null = null;
    if (fileName && fileData) {
      uploaded = saveBase64Upload(fileName, fileData);
      if (!uploaded) {
        res.status(400).json({ error: 'Attachment format is invalid or exceeds 8 MB.' });
        return;
      }
    }

    const row = {
      id: `ha-${Date.now()}`,
      title: title.trim().slice(0, 140),
      content: content.trim().slice(0, 2000),
      audience: safeAudience,
      category: safeCategory,
      event_date: event_date?.trim() || null,
      attachment_url: uploaded?.fileUrl || null,
      attachment_name: uploaded?.safeName || null,
      created_by: db.admin_auth.name || 'School Head',
      created_at: new Date().toISOString(),
    };
    db.head_announcements.unshift(row);

    // Push real notifications to all teachers when audience includes teachers
    if (safeAudience === 'teachers' || safeAudience === 'both') {
      const nowIso = new Date().toISOString();
      db.teachers.forEach((t) => {
        db.notifications.unshift({
          id: `nf-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          teacher_id: t.id,
          type: 'system',
          title: `School Head (${safeCategory}): ${row.title}`,
          body: row.content.slice(0, 180),
          read: false,
          created_at: nowIso,
        });
      });
    }

    saveDb(db);
    res.status(201).json({
      announcement: row,
      message:
        safeAudience === 'teachers'
          ? 'Notice sent directly to all Teachers.'
          : safeAudience === 'students'
            ? 'Notice published live on Student Updates page & Student Dashboards.'
            : 'Notice sent to both Teachers and Students.',
    });
  });

  router.delete('/head/announcements/:id', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.head_announcements = db.head_announcements.filter((a) => a.id !== req.params.id);
    saveDb(db);
    res.json({ message: 'Announcement removed.' });
  });

  router.post('/head/incharges', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    const { teacher_id, class_id, section_id } = req.body as {
      teacher_id?: string;
      class_id?: string;
      section_id?: string;
    };
    if (!teacher_id || !class_id || !section_id) {
      res.status(400).json({ error: 'Select a teacher, class, and section.' });
      return;
    }
    const teacher = db.teachers.find((t) => t.id === teacher_id);
    const cls = db.classes.find((c) => c.id === class_id);
    const sec = db.sections.find((s) => s.id === section_id && s.class_id === class_id);
    if (!teacher || !cls || !sec) {
      res.status(400).json({ error: 'Invalid teacher, class, or section selection.' });
      return;
    }

    // One active Class Incharge per (class_id, section_id)
    db.class_incharges = db.class_incharges.filter(
      (i) => !(i.class_id === class_id && i.section_id === section_id)
    );
    const entry = {
      id: `inc-${Date.now()}`,
      teacher_id,
      class_id,
      section_id,
      assigned_by: db.admin_auth.name || 'School Head',
      assigned_at: new Date().toISOString(),
    };
    db.class_incharges.unshift(entry);

    db.notifications.unshift({
      id: `nf-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      teacher_id,
      type: 'system',
      title: 'Assigned as Class Incharge',
      body: `The School Head assigned you as Class Incharge of ${cls.name} (${sec.name}). You can now publish results and manage student leave requests.`,
      read: false,
      created_at: new Date().toISOString(),
    });

    saveDb(db);
    res.status(201).json({
      incharge: entry,
      message: `${teacher.name} is now Class Incharge of ${cls.name} (${sec.name}).`,
    });
  });

  router.delete('/head/incharges/:id', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.class_incharges = db.class_incharges.filter((i) => i.id !== req.params.id);
    saveDb(db);
    res.json({ message: 'Class Incharge assignment removed.' });
  });

  router.post('/head/leaves/:id/decision', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    const leave = db.student_leaves.find((l) => l.id === req.params.id);
    if (!leave) {
      res.status(404).json({ error: 'Student leave request not found.' });
      return;
    }
    const { decision, note } = req.body as { decision?: 'Approved' | 'Rejected'; note?: string };
    if (decision !== 'Approved' && decision !== 'Rejected') {
      res.status(400).json({ error: 'Decision must be Approved or Rejected.' });
      return;
    }
    leave.status = decision;
    leave.reviewed_by = `${db.admin_auth.name || 'School Head'}`;
    leave.reviewer_note = (note || '').trim().slice(0, 240);
    leave.reviewed_at = new Date().toISOString();
    saveDb(db);
    res.json({ leave, message: `Leave for ${leave.student_name} marked as ${decision}.` });
  });

  router.delete('/head/results/:id', requireAdminAuth, (req: Request, res: Response) => {
    const db = getDb();
    db.published_results = db.published_results.filter((r) => r.id !== req.params.id);
    saveDb(db);
    res.json({ message: 'Published result deleted.' });
  });

  router.post('/head/students/set-password', requireAdminAuth, (req: Request, res: Response) => {
    const { student_id, password } = req.body as { student_id?: string; password?: string };
    if (!student_id || !password || password.length < 6) {
      res.status(400).json({ error: 'Student and a password (min 6 chars) are required.' });
      return;
    }
    const db = getDb();
    const student = db.students.find((s) => s.id === student_id);
    if (!student) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    student.password_hash = hashPassword(password);
    saveDb(db);
    res.json({ message: `Login password updated for ${student.name} (${student.roll_number}).` });
  });
}

// Mount under /api/* (used by React frontend) AND exact root paths from spec
registerRoutes(api, true);
app.use('/api', api);

const rootCompat = express.Router();
registerRoutes(rootCompat, false);
app.use('/', rootCompat);

async function startServer(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`FSD Web School server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
