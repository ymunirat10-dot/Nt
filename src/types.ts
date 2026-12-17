export type UserRole = 'student' | 'instructor' | 'admin';

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
export type TrainingFormat = 'In-Person (Anyigba)' | 'Live Online' | 'Hybrid';
export type CourseCategory =
  | 'Digital Literacy'
  | 'Software & Coding'
  | 'Data & AI'
  | 'Design & Media'
  | 'Business & Career';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  qualification?: string;
  bio?: string;
  active: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  title: string;
  category: CourseCategory;
  shortDescription: string;
  curriculumOutline: string[];
  duration: string;
  level: CourseLevel;
  format: TrainingFormat;
  tuition: string;
  imageUrl?: string;
  visualTheme: 'photo' | 'office' | 'fundamentals' | 'marketing' | 'business' | 'career';
  featured: boolean;
  enrolledCount: number;
  instructorName: string;
  updatedAt: string;
}

export interface Instructor {
  id: string;
  name: string;
  roleTitle: string;
  bio: string;
  expertise: string[];
  avatarUrl?: string;
  initials: string;
  yearsExperience: number;
}

export interface Registration {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  gender?: string;
  courseId: string;
  courseTitle: string;
  preferredFormat: TrainingFormat;
  qualification?: string;
  message?: string;
  status: 'pending' | 'approved' | 'contacted';
  userId?: string;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  preferredFormat: TrainingFormat;
  progress: number;
  completedModules: string[];
  status: 'active' | 'completed';
  enrolledAt: string;
  updatedAt: string;
}

export interface LearningMaterial {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  description: string;
  type: 'PDF Guide' | 'Slide Deck' | 'Lab Dataset' | 'Video Link' | 'Document';
  fileUrl: string;
  fileName: string;
  uploadedBy: string;
  createdAt: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  instructions: string;
  dueDate: string;
  maxScore: number;
  createdBy: string;
  createdAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  submissionText: string;
  resourceLink?: string;
  score?: number;
  feedback?: string;
  status: 'submitted' | 'graded';
  submittedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: 'all' | 'students' | 'instructors';
  authorName: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  certificateCode: string;
  userId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  issuedAt: string;
  issuedBy: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'resolved';
  createdAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  organization: string;
  courseTitle: string;
  quote: string;
  outcome: string;
}

export interface SiteContent {
  heroHeadline: string;
  heroSubtext: string;
  aboutSummary: string;
  mission: string;
  vision: string;
  coreValues: { title: string; description: string }[];
  contactPhone: string;
  whatsappNumber: string;
  contactEmail: string;
  contactAddress: string;
  officeHours: string;
}
