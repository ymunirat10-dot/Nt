import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  createId,
  hashPassword,
  loadDatabase,
  sanitizeUser,
  saveDatabase,
  verifyPassword,
} from './src/server/store.ts';
import type {
  Course,
  CourseCategory,
  CourseLevel,
  Instructor,
  LearningMaterial,
  TrainingFormat,
  UserRole,
} from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.xls',
  '.xlsx',
  '.txt',
  '.md',
  '.csv',
  '.zip',
  '.png',
  '.jpg',
  '.jpeg',
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin';
      cb(null, `et-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error('Unsupported file type. Allowed: PDF, Office docs, CSV, ZIP, TXT, PNG, JPG.'));
      return;
    }
    cb(null, true);
  },
});

interface TokenPayload {
  uid: string;
  role: UserRole;
  exp: number;
}

function signToken(payload: TokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.uid || !parsed.role || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function isValidEmail(val: unknown): val is string {
  return typeof val === 'string' && val.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function isNonEmptyString(val: unknown, max = 500): val is string {
  return typeof val === 'string' && val.trim().length > 0 && val.trim().length <= max;
}

function isValidSafeUrl(url: string): boolean {
  if (url.startsWith('/uploads/') || url.startsWith('#')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

interface AuthenticatedRequest extends Request {
  authUser?: {
    id: string;
    role: UserRole;
    email: string;
    fullName: string;
  };
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    return;
  }
  const db = loadDatabase();
  const user = db.users.find((u) => u.id === payload.uid && u.active);
  if (!user) {
    res.status(401).json({ error: 'Account is inactive or unavailable.' });
    return;
  }
  req.authUser = {
    id: user.id,
    role: user.role,
    email: user.email,
    fullName: user.fullName,
  };
  next();
}

function requireRoles(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      res.status(403).json({ error: 'You do not have permission to perform this action.' });
      return;
    }
    next();
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Securely serve uploaded learning materials
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const safeName = path.basename(req.params.filename || '');
    const resolved = path.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const ext = path.extname(safeName).toLowerCase();
    if (!['.png', '.jpg', '.jpeg', '.pdf'].includes(ext)) {
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    }
    res.sendFile(resolved);
  });

  // ── Public Bootstrap ──────────────────────────────────────────────────────
  app.get('/api/public/bootstrap', (_req: Request, res: Response) => {
    const db = loadDatabase();
    res.json({
      courses: db.courses,
      instructors: db.instructors,
      announcements: db.announcements.filter((a) => a.audience === 'all'),
      testimonials: db.testimonials,
      siteContent: db.siteContent,
      stats: {
        totalCourses: db.courses.length,
        totalEnrollments: db.courses.reduce((sum, c) => sum + c.enrolledCount, 0) + db.enrollments.length,
        totalInstructors: db.instructors.length,
      },
    });
  });

  // ── Auth Routes ───────────────────────────────────────────────────────────
  app.get('/api/auth/admin-status', (_req: Request, res: Response) => {
    const db = loadDatabase();
    const hasAdmin = db.users.some((u) => u.role === 'admin' && u.active);
    const requiresSetupCode = Boolean(process.env.ADMIN_SETUP_CODE && process.env.ADMIN_SETUP_CODE.trim().length > 0);
    res.json({ hasAdmin, requiresSetupCode });
  });

  app.post('/api/auth/claim-admin', (req: Request, res: Response) => {
    const { fullName, email, password, setupCode } = req.body ?? {};
    const envCode = process.env.ADMIN_SETUP_CODE?.trim();
    const db = loadDatabase();
    const hasAdmin = db.users.some((u) => u.role === 'admin');
    if (hasAdmin) {
      res.status(403).json({ error: 'An administrator account has already been configured.' });
      return;
    }
    if (envCode && setupCode !== envCode) {
      res.status(403).json({ error: 'Invalid administrator setup code.' });
      return;
    }
    if (!isNonEmptyString(fullName, 120) || !isValidEmail(email) || !isNonEmptyString(password, 128) || password.length < 8) {
      res.status(400).json({ error: 'Provide a full name, valid email, and password (minimum 8 characters).' });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const adminUser = {
      id: createId('usr'),
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: db.siteContent.contactPhone,
      role: 'admin' as UserRole,
      qualification: 'Centre Administrator',
      bio: 'ET (Educational Training) Academic Administrator',
      active: true,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(adminUser);
    saveDatabase(db);
    const token = signToken({
      uid: adminUser.id,
      role: adminUser.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token, user: sanitizeUser(adminUser) });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { fullName, email, phone, password, qualification, courseId, preferredFormat } = req.body ?? {};
    if (!isNonEmptyString(fullName, 120)) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!isNonEmptyString(phone, 32)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (!isNonEmptyString(password, 128) || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const db = loadDatabase();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const now = new Date().toISOString();
    const newUser = {
      id: createId('usr'),
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      role: 'student' as UserRole,
      qualification: isNonEmptyString(qualification, 120) ? qualification.trim() : undefined,
      active: true,
      passwordHash: hashPassword(password),
      createdAt: now,
    };
    db.users.push(newUser);

    if (typeof courseId === 'string' && courseId) {
      const course = db.courses.find((c) => c.id === courseId);
      if (course) {
        db.enrollments.push({
          id: createId('enr'),
          userId: newUser.id,
          courseId: course.id,
          preferredFormat: (preferredFormat as TrainingFormat) || course.format,
          progress: 10,
          completedModules: course.curriculumOutline.slice(0, 1),
          status: 'active',
          enrolledAt: now,
          updatedAt: now,
        });
        course.enrolledCount += 1;
      }
    }

    saveDatabase(db);
    const token = signToken({
      uid: newUser.id,
      role: newUser.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body ?? {};
    if (!isValidEmail(email) || typeof password !== 'string' || password.length === 0) {
      res.status(400).json({ error: 'Please provide both email and password.' });
      return;
    }
    const db = loadDatabase();
    const normalizedEmail = email.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (!user.active) {
      res.status(403).json({ error: 'This account has been suspended. Please contact ET administration.' });
      return;
    }
    const token = signToken({
      uid: user.id,
      role: user.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.json({ token, user: sanitizeUser(user) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    const user = db.users.find((u) => u.id === req.authUser!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  });

  // ── Public Registration & Contact Submissions ─────────────────────────────
  app.post('/api/registrations', (req: Request, res: Response) => {
    const {
      fullName,
      email,
      phone,
      gender,
      courseId,
      preferredFormat,
      qualification,
      message,
      createPortalAccount,
      password,
    } = req.body ?? {};

    if (!isNonEmptyString(fullName, 120)) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }
    if (!isNonEmptyString(phone, 32)) {
      res.status(400).json({ error: 'Phone number is required.' });
      return;
    }

    const db = loadDatabase();
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) {
      res.status(400).json({ error: 'Please select a valid training course.' });
      return;
    }
    const validFormats: TrainingFormat[] = ['In-Person (Anyigba)', 'Live Online', 'Hybrid'];
    const safeFormat: TrainingFormat = validFormats.includes(preferredFormat)
      ? preferredFormat
      : course.format;

    const now = new Date().toISOString();
    const normalizedEmail = email.trim().toLowerCase();
    let createdUserId: string | undefined;
    let authToken: string | undefined;
    let userProfile = undefined;

    if (createPortalAccount) {
      if (!isNonEmptyString(password, 128) || password.length < 8) {
        res.status(400).json({ error: 'Portal password must be at least 8 characters long.' });
        return;
      }
      const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (existing) {
        res.status(409).json({
          error: 'An account with this email already exists. Uncheck "Create Portal Account" or sign in first.',
        });
        return;
      }
      const newUser = {
        id: createId('usr'),
        fullName: fullName.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        role: 'student' as UserRole,
        qualification: isNonEmptyString(qualification, 120) ? qualification.trim() : undefined,
        active: true,
        passwordHash: hashPassword(password),
        createdAt: now,
      };
      db.users.push(newUser);
      createdUserId = newUser.id;
      userProfile = sanitizeUser(newUser);
      authToken = signToken({
        uid: newUser.id,
        role: newUser.role,
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
      });

      db.enrollments.push({
        id: createId('enr'),
        userId: newUser.id,
        courseId: course.id,
        preferredFormat: safeFormat,
        progress: 10,
        completedModules: course.curriculumOutline.slice(0, 1),
        status: 'active',
        enrolledAt: now,
        updatedAt: now,
      });
      course.enrolledCount += 1;
    }

    const registration = {
      id: createId('reg'),
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      gender: isNonEmptyString(gender, 40) ? gender.trim() : undefined,
      courseId: course.id,
      courseTitle: course.title,
      preferredFormat: safeFormat,
      qualification: isNonEmptyString(qualification, 120) ? qualification.trim() : undefined,
      message: isNonEmptyString(message, 1200) ? message.trim() : undefined,
      status: createPortalAccount ? ('approved' as const) : ('pending' as const),
      userId: createdUserId,
      createdAt: now,
    };

    db.registrations.unshift(registration);
    saveDatabase(db);

    res.status(201).json({
      registration,
      token: authToken,
      user: userProfile,
    });
  });

  app.post('/api/contact', (req: Request, res: Response) => {
    const { name, email, phone, subject, message } = req.body ?? {};
    if (!isNonEmptyString(name, 120) || !isValidEmail(email) || !isNonEmptyString(subject, 160) || !isNonEmptyString(message, 2000)) {
      res.status(400).json({ error: 'Please complete your name, valid email, subject, and message.' });
      return;
    }
    const db = loadDatabase();
    const entry = {
      id: createId('msg'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: isNonEmptyString(phone, 32) ? phone.trim() : undefined,
      subject: subject.trim(),
      message: message.trim(),
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };
    db.contactMessages.unshift(entry);
    saveDatabase(db);
    res.status(201).json({ message: entry });
  });

  // ── Student Portal Routes ─────────────────────────────────────────────────
  app.get('/api/portal/dashboard', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    const uid = req.authUser!.id;
    const enrollments = db.enrollments.filter((e) => e.userId === uid);
    const enrolledCourseIds = new Set(enrollments.map((e) => e.courseId));
    const courses = db.courses;
    const materials = db.materials.filter((m) => enrolledCourseIds.has(m.courseId) || req.authUser!.role !== 'student');
    const assignments = db.assignments.filter((a) => enrolledCourseIds.has(a.courseId) || req.authUser!.role !== 'student');
    const submissions = db.submissions.filter((s) => s.userId === uid);
    const announcements = db.announcements.filter(
      (a) => a.audience === 'all' || a.audience === (req.authUser!.role === 'instructor' ? 'instructors' : 'students')
    );
    const certificates = db.certificates.filter((c) => c.userId === uid);

    res.json({
      enrollments,
      courses,
      materials,
      assignments,
      submissions,
      announcements,
      certificates,
    });
  });

  app.post('/api/portal/enroll', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { courseId, preferredFormat } = req.body ?? {};
    const db = loadDatabase();
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) {
      res.status(404).json({ error: 'Selected course was not found.' });
      return;
    }
    const uid = req.authUser!.id;
    const existing = db.enrollments.find((e) => e.userId === uid && e.courseId === course.id);
    if (existing) {
      res.status(409).json({ error: 'You are already enrolled in this course.' });
      return;
    }
    const now = new Date().toISOString();
    const enrollment = {
      id: createId('enr'),
      userId: uid,
      courseId: course.id,
      preferredFormat: (preferredFormat as TrainingFormat) || course.format,
      progress: 5,
      completedModules: [],
      status: 'active' as const,
      enrolledAt: now,
      updatedAt: now,
    };
    db.enrollments.push(enrollment);
    course.enrolledCount += 1;
    saveDatabase(db);
    res.status(201).json({ enrollment });
  });

  app.patch('/api/portal/progress', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { enrollmentId, completedModules } = req.body ?? {};
    const db = loadDatabase();
    const enrollment = db.enrollments.find((e) => e.id === enrollmentId && e.userId === req.authUser!.id);
    if (!enrollment) {
      res.status(404).json({ error: 'Enrollment record not found.' });
      return;
    }
    const course = db.courses.find((c) => c.id === enrollment.courseId);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    if (!Array.isArray(completedModules)) {
      res.status(400).json({ error: 'completedModules must be an array.' });
      return;
    }
    const validSet = new Set(course.curriculumOutline);
    const cleaned = completedModules.filter((m): m is string => typeof m === 'string' && validSet.has(m));
    const total = Math.max(course.curriculumOutline.length, 1);
    const progress = Math.min(100, Math.round((cleaned.length / total) * 100));

    enrollment.completedModules = cleaned;
    enrollment.progress = progress;
    enrollment.status = progress === 100 ? 'completed' : 'active';
    enrollment.updatedAt = new Date().toISOString();

    let issuedCertificate = null;
    if (progress === 100) {
      const alreadyHasCert = db.certificates.some(
        (c) => c.userId === req.authUser!.id && c.courseId === course.id
      );
      if (!alreadyHasCert) {
        issuedCertificate = {
          id: createId('cert'),
          certificateCode: `ET-KOGI-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
          userId: req.authUser!.id,
          studentName: req.authUser!.fullName,
          courseId: course.id,
          courseTitle: course.title,
          issuedAt: new Date().toISOString(),
          issuedBy: 'ET Academic Board, Anyigba',
        };
        db.certificates.push(issuedCertificate);
      }
    }

    saveDatabase(db);
    res.json({ enrollment, issuedCertificate });
  });

  app.post('/api/portal/assignments/:assignmentId/submit', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { submissionText, resourceLink } = req.body ?? {};
    if (!isNonEmptyString(submissionText, 3000)) {
      res.status(400).json({ error: 'Please include your assignment notes or solution summary.' });
      return;
    }
    if (resourceLink && (typeof resourceLink !== 'string' || !isValidSafeUrl(resourceLink.trim()))) {
      res.status(400).json({ error: 'Resource link must be a valid http(s) URL.' });
      return;
    }
    const db = loadDatabase();
    const assignment = db.assignments.find((a) => a.id === req.params.assignmentId);
    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found.' });
      return;
    }
    const submission = {
      id: createId('sub'),
      assignmentId: assignment.id,
      userId: req.authUser!.id,
      studentName: req.authUser!.fullName,
      studentEmail: req.authUser!.email,
      submissionText: submissionText.trim(),
      resourceLink: resourceLink ? resourceLink.trim() : undefined,
      status: 'submitted' as const,
      submittedAt: new Date().toISOString(),
    };
    db.submissions.unshift(submission);
    saveDatabase(db);
    res.status(201).json({ submission });
  });

  app.patch('/api/portal/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { fullName, phone, qualification, bio } = req.body ?? {};
    const db = loadDatabase();
    const user = db.users.find((u) => u.id === req.authUser!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (isNonEmptyString(fullName, 120)) user.fullName = fullName.trim();
    if (isNonEmptyString(phone, 32)) user.phone = phone.trim();
    if (typeof qualification === 'string' && qualification.length <= 120) user.qualification = qualification.trim();
    if (typeof bio === 'string' && bio.length <= 500) user.bio = bio.trim();
    saveDatabase(db);
    res.json({ user: sanitizeUser(user) });
  });

  // ── Admin & Instructor Management Routes ──────────────────────────────────
  app.get('/api/admin/overview', requireAuth, requireRoles('admin', 'instructor'), (_req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    res.json({
      courses: db.courses,
      instructors: db.instructors,
      registrations: db.registrations,
      users: db.users.map(sanitizeUser),
      enrollments: db.enrollments,
      materials: db.materials,
      assignments: db.assignments,
      submissions: db.submissions,
      announcements: db.announcements,
      certificates: db.certificates,
      contactMessages: db.contactMessages,
      siteContent: db.siteContent,
    });
  });

  app.post('/api/admin/courses', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const {
      title,
      category,
      shortDescription,
      curriculumOutline,
      duration,
      level,
      format,
      tuition,
      instructorName,
      featured,
    } = req.body ?? {};
    if (!isNonEmptyString(title, 120) || !isNonEmptyString(shortDescription, 500) || !isNonEmptyString(duration, 40)) {
      res.status(400).json({ error: 'Course title, short description, and duration are required.' });
      return;
    }
    const db = loadDatabase();
    const outline = Array.isArray(curriculumOutline)
      ? curriculumOutline.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 10)
      : ['Core Principles & Guided Setup', 'Hands-On Workshop Labs', 'Capstone Project'];

    const newCourse: Course = {
      id: createId('course'),
      title: title.trim(),
      category: (category as CourseCategory) || 'Digital Literacy',
      shortDescription: shortDescription.trim(),
      curriculumOutline: outline.length > 0 ? outline : ['Core Curriculum Module'],
      duration: duration.trim(),
      level: (level as CourseLevel) || 'Beginner',
      format: (format as TrainingFormat) || 'Hybrid',
      tuition: isNonEmptyString(tuition, 30) ? tuition.trim() : '₦45,000',
      visualTheme: 'career',
      featured: Boolean(featured),
      enrolledCount: 0,
      instructorName: isNonEmptyString(instructorName, 80) ? instructorName.trim() : 'ET Faculty',
      updatedAt: new Date().toISOString(),
    };
    db.courses.push(newCourse);
    saveDatabase(db);
    res.status(201).json({ course: newCourse });
  });

  app.put('/api/admin/courses/:id', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    const course = db.courses.find((c) => c.id === req.params.id);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    const {
      title,
      category,
      shortDescription,
      curriculumOutline,
      duration,
      level,
      format,
      tuition,
      instructorName,
      featured,
    } = req.body ?? {};
    if (isNonEmptyString(title, 120)) course.title = title.trim();
    if (category) course.category = category;
    if (isNonEmptyString(shortDescription, 500)) course.shortDescription = shortDescription.trim();
    if (Array.isArray(curriculumOutline)) {
      const cleaned = curriculumOutline.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 10);
      if (cleaned.length > 0) course.curriculumOutline = cleaned;
    }
    if (isNonEmptyString(duration, 40)) course.duration = duration.trim();
    if (level) course.level = level;
    if (format) course.format = format;
    if (isNonEmptyString(tuition, 30)) course.tuition = tuition.trim();
    if (isNonEmptyString(instructorName, 80)) course.instructorName = instructorName.trim();
    if (typeof featured === 'boolean') course.featured = featured;
    course.updatedAt = new Date().toISOString();
    saveDatabase(db);
    res.json({ course });
  });

  app.delete('/api/admin/courses/:id', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    const idx = db.courses.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    db.courses.splice(idx, 1);
    saveDatabase(db);
    res.json({ deleted: true });
  });

  app.patch('/api/admin/registrations/:id', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const { status } = req.body ?? {};
    if (!['pending', 'approved', 'contacted'].includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const db = loadDatabase();
    const reg = db.registrations.find((r) => r.id === req.params.id);
    if (!reg) {
      res.status(404).json({ error: 'Registration not found.' });
      return;
    }
    reg.status = status;
    if (status === 'approved') {
      const matchingUser = db.users.find((u) => u.email.toLowerCase() === reg.email.toLowerCase());
      if (matchingUser) {
        const hasEnrollment = db.enrollments.some(
          (e) => e.userId === matchingUser.id && e.courseId === reg.courseId
        );
        if (!hasEnrollment) {
          const now = new Date().toISOString();
          db.enrollments.push({
            id: createId('enr'),
            userId: matchingUser.id,
            courseId: reg.courseId,
            preferredFormat: reg.preferredFormat,
            progress: 5,
            completedModules: [],
            status: 'active',
            enrolledAt: now,
            updatedAt: now,
          });
          const c = db.courses.find((course) => course.id === reg.courseId);
          if (c) c.enrolledCount += 1;
        }
      }
    }
    saveDatabase(db);
    res.json({ registration: reg });
  });

  app.post('/api/admin/users', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const { fullName, email, phone, role, password, qualification } = req.body ?? {};
    if (!isNonEmptyString(fullName, 120) || !isValidEmail(email) || !isNonEmptyString(password, 128) || password.length < 8) {
      res.status(400).json({ error: 'Full name, valid email, and password (min 8 chars) are required.' });
      return;
    }
    if (!['student', 'instructor', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Role must be student, instructor, or admin.' });
      return;
    }
    const db = loadDatabase();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const newUser = {
      id: createId('usr'),
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: isNonEmptyString(phone, 32) ? phone.trim() : db.siteContent.contactPhone,
      role: role as UserRole,
      qualification: isNonEmptyString(qualification, 120) ? qualification.trim() : undefined,
      active: true,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDatabase(db);
    res.status(201).json({ user: sanitizeUser(newUser) });
  });

  app.patch('/api/admin/users/:id', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const { active, role } = req.body ?? {};
    const db = loadDatabase();
    const target = db.users.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.id === req.authUser!.id && active === false) {
      res.status(400).json({ error: 'You cannot suspend your own active admin account.' });
      return;
    }
    if (typeof active === 'boolean') target.active = active;
    if (role && ['student', 'instructor', 'admin'].includes(role)) target.role = role;
    saveDatabase(db);
    res.json({ user: sanitizeUser(target) });
  });

  app.post(
    '/api/admin/materials',
    requireAuth,
    requireRoles('admin', 'instructor'),
    upload.single('file'),
    (req: AuthenticatedRequest, res: Response) => {
      const { courseId, title, description, type, externalUrl } = req.body ?? {};
      if (!isNonEmptyString(title, 160) || !isNonEmptyString(description, 600)) {
        res.status(400).json({ error: 'Material title and description are required.' });
        return;
      }
      const db = loadDatabase();
      const course = db.courses.find((c) => c.id === courseId);
      if (!course) {
        res.status(400).json({ error: 'Please select a valid course.' });
        return;
      }
      let fileUrl = '#';
      let fileName = 'External Resource';
      if (req.file) {
        fileUrl = `/uploads/${req.file.filename}`;
        fileName = req.file.originalname;
      } else if (typeof externalUrl === 'string' && externalUrl.trim()) {
        if (!isValidSafeUrl(externalUrl.trim())) {
          res.status(400).json({ error: 'External URL must begin with http:// or https://.' });
          return;
        }
        fileUrl = externalUrl.trim();
        fileName = 'External Link';
      } else {
        res.status(400).json({ error: 'Please attach a file or provide a valid resource URL.' });
        return;
      }

      const material: LearningMaterial = {
        id: createId('mat'),
        courseId: course.id,
        courseTitle: course.title,
        title: title.trim(),
        description: description.trim(),
        type: type || 'Document',
        fileUrl,
        fileName,
        uploadedBy: req.authUser!.fullName,
        createdAt: new Date().toISOString(),
      };
      db.materials.unshift(material);
      saveDatabase(db);
      res.status(201).json({ material });
    }
  );

  app.delete('/api/admin/materials/:id', requireAuth, requireRoles('admin', 'instructor'), (req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    const idx = db.materials.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Material not found.' });
      return;
    }
    db.materials.splice(idx, 1);
    saveDatabase(db);
    res.json({ deleted: true });
  });

  app.post('/api/admin/assignments', requireAuth, requireRoles('admin', 'instructor'), (req: AuthenticatedRequest, res: Response) => {
    const { courseId, title, instructions, dueDate, maxScore } = req.body ?? {};
    if (!isNonEmptyString(title, 160) || !isNonEmptyString(instructions, 1500) || !isNonEmptyString(dueDate, 30)) {
      res.status(400).json({ error: 'Title, instructions, and due date are required.' });
      return;
    }
    const db = loadDatabase();
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) {
      res.status(400).json({ error: 'Please select a valid course.' });
      return;
    }
    const assignment = {
      id: createId('asg'),
      courseId: course.id,
      courseTitle: course.title,
      title: title.trim(),
      instructions: instructions.trim(),
      dueDate: dueDate.trim(),
      maxScore: Number(maxScore) > 0 && Number(maxScore) <= 1000 ? Number(maxScore) : 100,
      createdBy: req.authUser!.fullName,
      createdAt: new Date().toISOString(),
    };
    db.assignments.unshift(assignment);
    saveDatabase(db);
    res.status(201).json({ assignment });
  });

  app.patch('/api/admin/submissions/:id', requireAuth, requireRoles('admin', 'instructor'), (req: AuthenticatedRequest, res: Response) => {
    const { score, feedback } = req.body ?? {};
    const db = loadDatabase();
    const sub = db.submissions.find((s) => s.id === req.params.id);
    if (!sub) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    const numericScore = Number(score);
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > 1000) {
      res.status(400).json({ error: 'Score must be a valid number.' });
      return;
    }
    sub.score = numericScore;
    sub.feedback = typeof feedback === 'string' ? feedback.trim().slice(0, 1000) : '';
    sub.status = 'graded';
    saveDatabase(db);
    res.json({ submission: sub });
  });

  app.post('/api/admin/instructors', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const { name, roleTitle, bio, expertise, yearsExperience } = req.body ?? {};
    if (!isNonEmptyString(name, 100) || !isNonEmptyString(roleTitle, 120) || !isNonEmptyString(bio, 800)) {
      res.status(400).json({ error: 'Name, role title, and biography are required.' });
      return;
    }
    const db = loadDatabase();
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
    const instructor: Instructor = {
      id: createId('inst'),
      name: name.trim(),
      roleTitle: roleTitle.trim(),
      bio: bio.trim(),
      expertise: Array.isArray(expertise)
        ? expertise.filter((e): e is string => typeof e === 'string' && e.trim().length > 0).slice(0, 6)
        : ['Digital Training'],
      initials: initials || 'ET',
      yearsExperience: Number(yearsExperience) > 0 ? Number(yearsExperience) : 5,
    };
    db.instructors.push(instructor);
    saveDatabase(db);
    res.status(201).json({ instructor });
  });

  app.delete('/api/admin/instructors/:id', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    const idx = db.instructors.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Instructor not found.' });
      return;
    }
    db.instructors.splice(idx, 1);
    saveDatabase(db);
    res.json({ deleted: true });
  });

  app.post('/api/admin/announcements', requireAuth, requireRoles('admin', 'instructor'), (req: AuthenticatedRequest, res: Response) => {
    const { title, body, audience } = req.body ?? {};
    if (!isNonEmptyString(title, 160) || !isNonEmptyString(body, 2000)) {
      res.status(400).json({ error: 'Announcement title and message body are required.' });
      return;
    }
    const db = loadDatabase();
    const announcement = {
      id: createId('ann'),
      title: title.trim(),
      body: body.trim(),
      audience: ['all', 'students', 'instructors'].includes(audience) ? audience : 'all',
      authorName: req.authUser!.fullName,
      createdAt: new Date().toISOString(),
    };
    db.announcements.unshift(announcement);
    saveDatabase(db);
    res.status(201).json({ announcement });
  });

  app.delete('/api/admin/announcements/:id', requireAuth, requireRoles('admin', 'instructor'), (req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    const idx = db.announcements.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    db.announcements.splice(idx, 1);
    saveDatabase(db);
    res.json({ deleted: true });
  });

  app.post('/api/admin/certificates', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const { userId, courseId } = req.body ?? {};
    const db = loadDatabase();
    const user = db.users.find((u) => u.id === userId);
    const course = db.courses.find((c) => c.id === courseId);
    if (!user || !course) {
      res.status(400).json({ error: 'Select a valid student and course.' });
      return;
    }
    const certificate = {
      id: createId('cert'),
      certificateCode: `ET-KOGI-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      userId: user.id,
      studentName: user.fullName,
      courseId: course.id,
      courseTitle: course.title,
      issuedAt: new Date().toISOString(),
      issuedBy: req.authUser!.fullName,
    };
    db.certificates.unshift(certificate);
    saveDatabase(db);
    res.status(201).json({ certificate });
  });

  app.put('/api/admin/content', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    const body = req.body ?? {};
    const fields: (keyof typeof db.siteContent)[] = [
      'heroHeadline',
      'heroSubtext',
      'aboutSummary',
      'mission',
      'vision',
      'contactPhone',
      'whatsappNumber',
      'contactEmail',
      'contactAddress',
      'officeHours',
    ];
    for (const key of fields) {
      const val = body[key];
      if (typeof val === 'string' && val.trim().length > 0 && val.trim().length <= 1500) {
        (db.siteContent as unknown as Record<string, unknown>)[key] = val.trim();
      }
    }
    saveDatabase(db);
    res.json({ siteContent: db.siteContent });
  });

  app.patch('/api/admin/messages/:id', requireAuth, requireRoles('admin'), (req: AuthenticatedRequest, res: Response) => {
    const db = loadDatabase();
    const msg = db.contactMessages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    msg.status = msg.status === 'new' ? 'resolved' : 'new';
    saveDatabase(db);
    res.json({ message: msg });
  });

  // ── Vite Middleware / Production Static Serving ───────────────────────────
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Server error:', err.message);
    res.status(400).json({ error: err.message || 'An unexpected error occurred.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ET (Educational Training) server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
