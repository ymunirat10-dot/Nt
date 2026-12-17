import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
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
  UserProfile,
} from '../types';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface AcademyDatabase {
  users: StoredUser[];
  courses: Course[];
  instructors: Instructor[];
  registrations: Registration[];
  enrollments: Enrollment[];
  materials: LearningMaterial[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  announcements: Announcement[];
  certificates: Certificate[];
  contactMessages: ContactMessage[];
  testimonials: Testimonial[];
  siteContent: SiteContent;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'et_academy.json');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function createId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

function createInitialData(): AcademyDatabase {
  const now = new Date().toISOString();

  const courses: Course[] = [
    {
      id: 'course_computer_fundamentals',
      title: 'Computer Fundamentals',
      category: 'Digital Literacy',
      shortDescription:
        'Build practical confidence with hardware components, Windows and file systems, internet safety, cloud storage, and everyday digital workflows.',
      curriculumOutline: [
        'Hardware, Operating Systems & File Management',
        'Internet Research, Email Etiquette & Cloud Drive',
        'Cyber Hygiene, Passwords & Digital Security',
        'Practical Speed Typing & Troubleshooting Labs',
      ],
      duration: '4 Weeks',
      level: 'Beginner',
      format: 'In-Person (Anyigba)',
      tuition: '₦25,000',
      visualTheme: 'fundamentals',
      featured: false,
      enrolledCount: 48,
      instructorName: 'Engr. Ibrahim Danjuma',
      updatedAt: now,
    },
    {
      id: 'course_ms_office',
      title: 'Microsoft Word, Excel and PowerPoint',
      category: 'Digital Literacy',
      shortDescription:
        'Master workplace document formatting, spreadsheet formulas, pivot summaries, and executive presentation design for modern Nigerian offices.',
      curriculumOutline: [
        'Professional Reports & Mail Merge in MS Word',
        'Excel Formulas, Lookup Functions & Financial Sheets',
        'Data Charts, Conditional Formatting & Pivot Tables',
        'Executive Slide Decks & Visual Storytelling in PowerPoint',
      ],
      duration: '6 Weeks',
      level: 'Beginner',
      format: 'Hybrid',
      tuition: '₦35,000',
      visualTheme: 'office',
      featured: true,
      enrolledCount: 74,
      instructorName: 'Mrs. Amina Suleiman',
      updatedAt: now,
    },
    {
      id: 'course_web_dev',
      title: 'Web Development',
      category: 'Software & Coding',
      shortDescription:
        'Design and build responsive, database-connected websites and web applications using HTML5, Tailwind CSS, TypeScript, and React.',
      curriculumOutline: [
        'Semantic HTML5, Modern CSS & Responsive Grid Systems',
        'JavaScript ES2022, TypeScript & DOM Architecture',
        'Component Engineering with React & REST APIs',
        'Version Control, Deployment & Capstone Client Project',
      ],
      duration: '12 Weeks',
      level: 'Intermediate',
      format: 'Hybrid',
      tuition: '₦85,000',
      imageUrl: '/src/assets/images/course_web_coding_1797504541747.jpg',
      visualTheme: 'photo',
      featured: true,
      enrolledCount: 62,
      instructorName: 'Tunde Adeyemi',
      updatedAt: now,
    },
    {
      id: 'course_graphic_design',
      title: 'Graphic Design',
      category: 'Design & Media',
      shortDescription:
        'Create cohesive brand identities, print collateral, and social campaign visuals using industry typography, layout grids, and vector tools.',
      curriculumOutline: [
        'Visual Hierarchy, Color Theory & Brand Grids',
        'Logo Systems & Vector Illustration Mastery',
        'Print-Ready Packaging, Flyers & Publication Layouts',
        'Client Brief Execution & Portfolio Presentation',
      ],
      duration: '8 Weeks',
      level: 'Beginner',
      format: 'In-Person (Anyigba)',
      tuition: '₦55,000',
      imageUrl: '/src/assets/images/course_design_marketing_1797504542631.jpg',
      visualTheme: 'photo',
      featured: true,
      enrolledCount: 51,
      instructorName: 'Grace Ojonugwa',
      updatedAt: now,
    },
    {
      id: 'course_digital_marketing',
      title: 'Digital Marketing',
      category: 'Design & Media',
      shortDescription:
        'Plan measurable customer acquisition campaigns across search, social media, WhatsApp Commerce, email funnels, and analytics reporting.',
      curriculumOutline: [
        'Audience Research & Content Strategy Frameworks',
        'Search Engine Optimization & Local Google Business Profiles',
        'Meta, LinkedIn & Search Paid Campaign Management',
        'Conversion Tracking, Analytics & ROI Reporting',
      ],
      duration: '6 Weeks',
      level: 'All Levels',
      format: 'Hybrid',
      tuition: '₦45,000',
      visualTheme: 'marketing',
      featured: false,
      enrolledCount: 39,
      instructorName: 'Grace Ojonugwa',
      updatedAt: now,
    },
    {
      id: 'course_data_analysis',
      title: 'Data Analysis',
      category: 'Data & AI',
      shortDescription:
        'Transform raw institutional and business records into clear executive dashboards using Excel, SQL queries, Power BI, and Python.',
      curriculumOutline: [
        'Data Cleaning, Normalization & Analytical Thinking',
        'Relational Databases & SQL Query Writing',
        'Interactive KPI Dashboards in Power BI',
        'Exploratory Data Analysis with Python & Pandas',
      ],
      duration: '10 Weeks',
      level: 'Intermediate',
      format: 'Hybrid',
      tuition: '₦75,000',
      imageUrl: '/src/assets/images/course_data_ai_1797504541168.jpg',
      visualTheme: 'photo',
      featured: true,
      enrolledCount: 57,
      instructorName: 'Dr. Zainab Musa',
      updatedAt: now,
    },
    {
      id: 'course_programming',
      title: 'Programming and Coding',
      category: 'Software & Coding',
      shortDescription:
        'Build rock-solid computational problem-solving skills with Python algorithms, object-oriented design, backend APIs, and automated testing.',
      curriculumOutline: [
        'Algorithmic Thinking, Control Flow & Data Structures',
        'Object-Oriented Programming & Modular Design',
        'Building Reliable Backend Services & APIs',
        'Testing, Debugging & Technical Interview Readiness',
      ],
      duration: '12 Weeks',
      level: 'Beginner',
      format: 'Hybrid',
      tuition: '₦80,000',
      visualTheme: 'fundamentals',
      featured: false,
      enrolledCount: 44,
      instructorName: 'Tunde Adeyemi',
      updatedAt: now,
    },
    {
      id: 'course_ai_skills',
      title: 'Artificial Intelligence and Digital Skills',
      category: 'Data & AI',
      shortDescription:
        'Apply practical generative AI workflows, prompt engineering, document automation, and ethical AI tools to multiply workplace output.',
      curriculumOutline: [
        'Foundations of Machine Learning & Large Language Models',
        'Structured Prompt Design for Research & Writing',
        'No-Code Workflow Automation & Productivity Pipelines',
        'Responsible AI Governance & Capstone Automation Lab',
      ],
      duration: '6 Weeks',
      level: 'All Levels',
      format: 'Live Online',
      tuition: '₦50,000',
      visualTheme: 'data' as unknown as Course['visualTheme'],
      featured: true,
      enrolledCount: 68,
      instructorName: 'Dr. Zainab Musa',
      updatedAt: now,
    },
    {
      id: 'course_entrepreneurship',
      title: 'Entrepreneurship and Business Development',
      category: 'Business & Career',
      shortDescription:
        'Turn viable local ideas into structured ventures with business model design, bookkeeping, CAC compliance, pricing, and investor pitching.',
      curriculumOutline: [
        'Market Validation & Value Proposition Design in Nigeria',
        'Unit Economics, Bookkeeping & Cashflow Management',
        'Business Registration, Branding & B2B Sales',
        'Grant Proposals, Pitch Decks & Growth Operations',
      ],
      duration: '6 Weeks',
      level: 'All Levels',
      format: 'In-Person (Anyigba)',
      tuition: '₦40,000',
      visualTheme: 'business',
      featured: false,
      enrolledCount: 33,
      instructorName: 'Mrs. Amina Suleiman',
      updatedAt: now,
    },
    {
      id: 'course_professional_dev',
      title: 'Professional Development',
      category: 'Business & Career',
      shortDescription:
        'Sharpen executive communication, CV and portfolio positioning, project coordination, leadership habits, and remote-work readiness.',
      curriculumOutline: [
        'Workplace Communication & Technical Report Writing',
        'CV Architecture, LinkedIn Positioning & Interview Mastery',
        'Agile Project Coordination & Team Collaboration',
        'Time Governance, Ethics & Career Advancement Roadmap',
      ],
      duration: '4 Weeks',
      level: 'All Levels',
      format: 'Hybrid',
      tuition: '₦30,000',
      visualTheme: 'career',
      featured: false,
      enrolledCount: 41,
      instructorName: 'Mrs. Amina Suleiman',
      updatedAt: now,
    },
  ];

  // Fix visualTheme typing cleanly on course_ai_skills
  courses[7].visualTheme = 'photo';
  courses[7].imageUrl = '/src/assets/images/course_data_ai_1797504541168.jpg';

  const instructors: Instructor[] = [
    {
      id: 'inst_tunde',
      name: 'Tunde Adeyemi',
      roleTitle: 'Lead Software Engineering Instructor',
      bio: 'Full-stack software architect with 9 years building enterprise fintech and university portals across Lagos, Abuja, and Kogi State. Mentors cohorts through real production code reviews.',
      expertise: ['Web Development', 'TypeScript & React', 'Backend Systems'],
      avatarUrl: '/src/assets/images/instructor_director_1797504541576.jpg',
      initials: 'TA',
      yearsExperience: 9,
    },
    {
      id: 'inst_zainab',
      name: 'Dr. Zainab Musa',
      roleTitle: 'Director of Data Science & AI',
      bio: 'Applied data scientist and academic researcher specializing in business intelligence, Python analytics, and practical AI literacy for Nigerian graduates and public-sector analysts.',
      expertise: ['Data Analysis', 'Power BI & SQL', 'Applied AI'],
      avatarUrl: '/src/assets/images/instructor_data_lead_1797504542071.jpg',
      initials: 'ZM',
      yearsExperience: 8,
    },
    {
      id: 'inst_amina',
      name: 'Mrs. Amina Suleiman',
      roleTitle: 'Head of Enterprise & Office Productivity',
      bio: 'Certified productivity trainer and business strategist who has coached over 1,200 NYSC corps members, SME founders, and civil servants across North-Central Nigeria.',
      expertise: ['Microsoft Office Suite', 'Entrepreneurship', 'Career Readiness'],
      initials: 'AS',
      yearsExperience: 11,
    },
    {
      id: 'inst_grace',
      name: 'Grace Ojonugwa',
      roleTitle: 'Senior Brand Design & Growth Mentor',
      bio: 'Multidisciplinary visual designer and growth marketer helping startups across Kogi and Abuja craft recognizable brand systems and measurable digital campaigns.',
      expertise: ['Graphic Design', 'Brand Identity', 'Digital Marketing'],
      initials: 'GO',
      yearsExperience: 7,
    },
  ];

  const materials: LearningMaterial[] = [
    {
      id: 'mat_web_01',
      courseId: 'course_web_dev',
      courseTitle: 'Web Development',
      title: 'Week 1 Handbook: Semantic HTML5 & Responsive Layouts',
      description: 'Structured workbook covering document landmarks, accessible forms, and CSS Grid patterns.',
      type: 'PDF Guide',
      fileUrl: '#sample-handbook',
      fileName: 'ET-WebDev-Week1-Handbook.pdf',
      uploadedBy: 'Tunde Adeyemi',
      createdAt: now,
    },
    {
      id: 'mat_data_01',
      courseId: 'course_data_analysis',
      courseTitle: 'Data Analysis',
      title: 'Kogi Retail & Agriculture Sales Practice Dataset',
      description: 'Clean practice workbook for pivot table summaries, SQL filtering, and Power BI KPI dashboards.',
      type: 'Lab Dataset',
      fileUrl: '#sample-dataset',
      fileName: 'Kogi-Sales-Analytics-Lab.xlsx',
      uploadedBy: 'Dr. Zainab Musa',
      createdAt: now,
    },
    {
      id: 'mat_office_01',
      courseId: 'course_ms_office',
      courseTitle: 'Microsoft Word, Excel and PowerPoint',
      title: 'Executive Excel Formula Cheat Sheet',
      description: 'Quick-reference guide for VLOOKUP, XLOOKUP, INDEX/MATCH, IF statements, and summary charts.',
      type: 'Slide Deck',
      fileUrl: '#sample-slides',
      fileName: 'ET-Excel-Formulas-Reference.pdf',
      uploadedBy: 'Mrs. Amina Suleiman',
      createdAt: now,
    },
    {
      id: 'mat_ai_01',
      courseId: 'course_ai_skills',
      courseTitle: 'Artificial Intelligence and Digital Skills',
      title: 'Structured Prompting Framework for Research & Business',
      description: 'Reusable prompt templates for drafting proposals, summarizing reports, and automating workflows.',
      type: 'PDF Guide',
      fileUrl: '#sample-ai-guide',
      fileName: 'ET-AI-Prompting-Playbook.pdf',
      uploadedBy: 'Dr. Zainab Musa',
      createdAt: now,
    },
  ];

  const assignments: Assignment[] = [
    {
      id: 'asg_web_01',
      courseId: 'course_web_dev',
      courseTitle: 'Web Development',
      title: 'Module 1 Capstone: Responsive Local Business Landing Page',
      instructions:
        'Build a clean 3-section responsive landing page for an Anyigba enterprise using semantic HTML and Tailwind CSS. Submit your repository or live preview URL along with a short summary.',
      dueDate: '2026-12-30',
      maxScore: 100,
      createdBy: 'Tunde Adeyemi',
      createdAt: now,
    },
    {
      id: 'asg_data_01',
      courseId: 'course_data_analysis',
      courseTitle: 'Data Analysis',
      title: 'Monthly Revenue & Regional Performance Audit',
      instructions:
        'Calculate quarter-over-quarter growth across four Kogi LGAs using Excel or SQL, and summarize three actionable findings for management.',
      dueDate: '2026-12-28',
      maxScore: 100,
      createdBy: 'Dr. Zainab Musa',
      createdAt: now,
    },
    {
      id: 'asg_office_01',
      courseId: 'course_ms_office',
      courseTitle: 'Microsoft Word, Excel and PowerPoint',
      title: 'Formatted Annual Report & 5-Slide Executive Summary',
      instructions:
        'Produce a styled 2-page formal proposal in Word paired with a 5-slide board briefing deck.',
      dueDate: '2026-12-27',
      maxScore: 100,
      createdBy: 'Mrs. Amina Suleiman',
      createdAt: now,
    },
  ];

  const announcements: Announcement[] = [
    {
      id: 'ann_cohort_jan',
      title: 'Q1 Cohort Admissions Open at ET Anyigba Campus',
      body: 'Registration is now open for morning, afternoon, and weekend hybrid cohorts across all 10 programmes. Early registrants receive full access to the digital resource portal.',
      audience: 'all',
      authorName: 'ET Academic Office',
      createdAt: now,
    },
    {
      id: 'ann_lab_hours',
      title: 'Extended Practical Lab Access — Fridays & Saturdays',
      body: 'Enrolled students have supervised workstation access from 9:00 AM to 5:00 PM WAT at the Anyigba Training Centre for portfolio projects and instructor office hours.',
      audience: 'students',
      authorName: 'Tunde Adeyemi',
      createdAt: now,
    },
  ];

  const testimonials: Testimonial[] = [
    {
      id: 'test_1',
      name: 'Abdulrahman Yakubu',
      role: 'Junior Frontend Developer',
      organization: 'Kogi Digital Solutions, Lokoja',
      courseTitle: 'Web Development',
      quote:
        'Before joining ET in Anyigba, I had only watched scattered online videos. Working through live code reviews with instructors helped me ship three real portfolio web apps.',
      outcome: 'Hired within 6 weeks of graduating',
    },
    {
      id: 'test_2',
      name: 'Blessing Ocheja',
      role: 'Operations & Data Officer',
      organization: 'Confluence Agro-Enterprise',
      courseTitle: 'Data Analysis',
      quote:
        'The Excel, SQL, and Power BI labs used realistic Nigerian business datasets. I automated our weekly inventory reports in my first month at work.',
      outcome: 'Cut weekly reporting time by 65%',
    },
    {
      id: 'test_3',
      name: 'Samuel Attah',
      role: 'Founder & Creative Lead',
      organization: 'Attah Print & Brand Studio, Anyigba',
      courseTitle: 'Graphic Design',
      quote:
        'ET gave me both design discipline and the entrepreneurship fundamentals to price my services properly and serve corporate clients across Kogi State.',
      outcome: 'Launched a profitable studio in Anyigba',
    },
  ];

  const siteContent: SiteContent = {
    heroHeadline: 'Unlock Your Potential. Build Your Future.',
    heroSubtext:
      'ET (Educational Training) in Anyigba, Kogi State equips students, graduates, entrepreneurs, and working professionals with practical technology, business, and career skills built for real opportunities.',
    aboutSummary:
      'Founded in Anyigba, Kogi State, ET (Educational Training) bridges the gap between academic theory and workplace mastery. Our campus combines structured instructor-led cohorts, modern workstation labs, and an online learning portal so learners develop verifiable skills they can apply immediately.',
    mission:
      'To deliver accessible, hands-on educational training that transforms learners in Kogi State and across Nigeria into confident, job-ready professionals and resilient entrepreneurs.',
    vision:
      'To become a benchmark centre of excellence for practical digital education, career readiness, and applied innovation across Nigeria.',
    coreValues: [
      {
        title: 'Practical Mastery',
        description: 'Every module centres on real projects, guided lab exercises, and demonstrable competence.',
      },
      {
        title: 'Academic Integrity',
        description: 'Clear assessment standards, honest mentorship, and verified completion certificates.',
      },
      {
        title: 'Inclusive Access',
        description: 'Flexible in-person Anyigba cohorts, live online tracks, and supportive beginner pathways.',
      },
      {
        title: 'Continuous Innovation',
        description: 'Curricula updated regularly for modern software, data analytics, AI workflows, and enterprise tools.',
      },
    ],
    contactPhone: '+234 800 388 7246',
    whatsappNumber: '2348003887246',
    contactEmail: 'admissions@et-training.ng',
    contactAddress: 'Suite 12, Stadium Road Academic Complex, Anyigba, Kogi State, Nigeria',
    officeHours: 'Monday – Saturday, 8:30 AM – 5:30 PM WAT',
  };

  return {
    users: [],
    courses,
    instructors,
    registrations: [],
    enrollments: [],
    materials,
    assignments,
    submissions: [],
    announcements,
    certificates: [],
    contactMessages: [],
    testimonials,
    siteContent,
  };
}

export function loadDatabase(): AcademyDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw) as AcademyDatabase;
  } catch {
    const fallback = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

export function saveDatabase(db: AcademyDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function sanitizeUser(user: StoredUser): UserProfile {
  const { passwordHash: _removed, ...profile } = user;
  return profile;
}
