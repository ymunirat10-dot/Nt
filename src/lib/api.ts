import type {
  Announcement,
  Assignment,
  AssignmentSubmission,
  Certificate,
  ContactMessage,
  Course,
  Enrollment,
  Instructor,
  LearningMaterial,
  Registration,
  SiteContent,
  Testimonial,
  TrainingFormat,
  UserProfile,
  UserRole,
} from '../types';

export interface PublicBootstrapResponse {
  courses: Course[];
  instructors: Instructor[];
  announcements: Announcement[];
  testimonials: Testimonial[];
  siteContent: SiteContent;
  stats: {
    totalCourses: number;
    totalEnrollments: number;
    totalInstructors: number;
  };
}

export interface PortalDashboardResponse {
  enrollments: Enrollment[];
  courses: Course[];
  materials: LearningMaterial[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  announcements: Announcement[];
  certificates: Certificate[];
}

export interface AdminOverviewResponse {
  courses: Course[];
  instructors: Instructor[];
  registrations: Registration[];
  users: UserProfile[];
  enrollments: Enrollment[];
  materials: LearningMaterial[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  announcements: Announcement[];
  certificates: Certificate[];
  contactMessages: ContactMessage[];
  siteContent: SiteContent;
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getBootstrap: () => apiRequest<PublicBootstrapResponse>('/api/public/bootstrap'),

  getAdminStatus: () =>
    apiRequest<{ hasAdmin: boolean; requiresSetupCode: boolean }>('/api/auth/admin-status'),

  claimAdmin: (payload: {
    fullName: string;
    email: string;
    password: string;
    setupCode?: string;
  }) =>
    apiRequest<{ token: string; user: UserProfile }>('/api/auth/claim-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  registerAccount: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    qualification?: string;
    courseId?: string;
    preferredFormat?: TrainingFormat;
  }) =>
    apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitRegistration: (payload: {
    fullName: string;
    email: string;
    phone: string;
    gender?: string;
    courseId: string;
    preferredFormat: TrainingFormat;
    qualification?: string;
    message?: string;
    createPortalAccount?: boolean;
    password?: string;
  }) =>
    apiRequest<{ registration: Registration; token?: string; user?: UserProfile }>(
      '/api/registrations',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  submitContact: (payload: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) =>
    apiRequest<{ message: ContactMessage }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getPortalDashboard: (token: string) =>
    apiRequest<PortalDashboardResponse>('/api/portal/dashboard', {}, token),

  enrollInCourse: (token: string, courseId: string, preferredFormat?: TrainingFormat) =>
    apiRequest<{ enrollment: Enrollment }>(
      '/api/portal/enroll',
      {
        method: 'POST',
        body: JSON.stringify({ courseId, preferredFormat }),
      },
      token
    ),

  updateCourseProgress: (token: string, enrollmentId: string, completedModules: string[]) =>
    apiRequest<{ enrollment: Enrollment; issuedCertificate: Certificate | null }>(
      '/api/portal/progress',
      {
        method: 'PATCH',
        body: JSON.stringify({ enrollmentId, completedModules }),
      },
      token
    ),

  submitAssignment: (
    token: string,
    assignmentId: string,
    payload: { submissionText: string; resourceLink?: string }
  ) =>
    apiRequest<{ submission: AssignmentSubmission }>(
      `/api/portal/assignments/${encodeURIComponent(assignmentId)}/submit`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  updateProfile: (
    token: string,
    payload: { fullName?: string; phone?: string; qualification?: string; bio?: string }
  ) =>
    apiRequest<{ user: UserProfile }>(
      '/api/portal/profile',
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      token
    ),

  getAdminOverview: (token: string) =>
    apiRequest<AdminOverviewResponse>('/api/admin/overview', {}, token),

  createCourse: (token: string, payload: Partial<Course>) =>
    apiRequest<{ course: Course }>(
      '/api/admin/courses',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updateCourse: (token: string, id: string, payload: Partial<Course>) =>
    apiRequest<{ course: Course }>(
      `/api/admin/courses/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),

  deleteCourse: (token: string, id: string) =>
    apiRequest<{ deleted: boolean }>(
      `/api/admin/courses/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  updateRegistrationStatus: (
    token: string,
    id: string,
    status: 'pending' | 'approved' | 'contacted'
  ) =>
    apiRequest<{ registration: Registration }>(
      `/api/admin/registrations/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    ),

  createUser: (
    token: string,
    payload: {
      fullName: string;
      email: string;
      phone: string;
      role: UserRole;
      password: string;
      qualification?: string;
    }
  ) =>
    apiRequest<{ user: UserProfile }>(
      '/api/admin/users',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updateUser: (token: string, id: string, payload: { active?: boolean; role?: UserRole }) =>
    apiRequest<{ user: UserProfile }>(
      `/api/admin/users/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  uploadMaterial: (token: string, formData: FormData) =>
    apiRequest<{ material: LearningMaterial }>(
      '/api/admin/materials',
      { method: 'POST', body: formData },
      token
    ),

  deleteMaterial: (token: string, id: string) =>
    apiRequest<{ deleted: boolean }>(
      `/api/admin/materials/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  createAssignment: (
    token: string,
    payload: {
      courseId: string;
      title: string;
      instructions: string;
      dueDate: string;
      maxScore: number;
    }
  ) =>
    apiRequest<{ assignment: Assignment }>(
      '/api/admin/assignments',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  gradeSubmission: (token: string, id: string, payload: { score: number; feedback: string }) =>
    apiRequest<{ submission: AssignmentSubmission }>(
      `/api/admin/submissions/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  createInstructor: (
    token: string,
    payload: {
      name: string;
      roleTitle: string;
      bio: string;
      expertise: string[];
      yearsExperience: number;
    }
  ) =>
    apiRequest<{ instructor: Instructor }>(
      '/api/admin/instructors',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  deleteInstructor: (token: string, id: string) =>
    apiRequest<{ deleted: boolean }>(
      `/api/admin/instructors/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  createAnnouncement: (
    token: string,
    payload: { title: string; body: string; audience: 'all' | 'students' | 'instructors' }
  ) =>
    apiRequest<{ announcement: Announcement }>(
      '/api/admin/announcements',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  deleteAnnouncement: (token: string, id: string) =>
    apiRequest<{ deleted: boolean }>(
      `/api/admin/announcements/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  issueCertificate: (token: string, payload: { userId: string; courseId: string }) =>
    apiRequest<{ certificate: Certificate }>(
      '/api/admin/certificates',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updateSiteContent: (token: string, payload: Partial<SiteContent>) =>
    apiRequest<{ siteContent: SiteContent }>(
      '/api/admin/content',
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),

  toggleMessageStatus: (token: string, id: string) =>
    apiRequest<{ message: ContactMessage }>(
      `/api/admin/messages/${encodeURIComponent(id)}`,
      { method: 'PATCH' },
      token
    ),
};
