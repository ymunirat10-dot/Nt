import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FilePlus2,
  Globe,
  Loader2,
  LogOut,
  Mail,
  Trash2,
  Users,
} from 'lucide-react';
import { api, type AdminOverviewResponse } from '../lib/api';
import { isFirebaseConfigured } from '../lib/firebaseConfig';
import type {
  Course,
  CourseCategory,
  CourseLevel,
  TrainingFormat,
  UserProfile,
  UserRole,
} from '../types';
import type { ActiveRoute } from './Navbar';

interface AdminDashboardViewProps {
  token: string | null;
  user: UserProfile | null;
  onNavigate: (route: ActiveRoute) => void;
  onLogout: () => void;
  onRefreshPublic: () => void;
}

type AdminTab =
  | 'overview'
  | 'courses'
  | 'registrations'
  | 'users'
  | 'materials'
  | 'assignments'
  | 'instructors'
  | 'announcements'
  | 'content';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  token,
  user,
  onNavigate,
  onLogout,
  onRefreshPublic,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Course form
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [cTitle, setCTitle] = useState('');
  const [cCategory, setCCategory] = useState<CourseCategory>('Software & Coding');
  const [cDesc, setCDesc] = useState('');
  const [cDuration, setCDuration] = useState('8 Weeks');
  const [cLevel, setCLevel] = useState<CourseLevel>('Beginner');
  const [cFormat, setCFormat] = useState<TrainingFormat>('Hybrid');
  const [cTuition, setCTuition] = useState('₦50,000');
  const [cInstructor, setCInstructor] = useState('Tunde Adeyemi');
  const [cOutlineText, setCOutlineText] = useState(
    'Foundations & Tools\nHands-on Lab Exercises\nCapstone Project'
  );
  const [cFeatured, setCFeatured] = useState(true);

  // New user form
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPhone, setUPhone] = useState('');
  const [uRole, setURole] = useState<UserRole>('instructor');
  const [uPassword, setUPassword] = useState('');

  // Material upload form
  const [mCourseId, setMCourseId] = useState('');
  const [mTitle, setMTitle] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mType, setMType] = useState<'PDF Guide' | 'Slide Deck' | 'Lab Dataset' | 'Video Link' | 'Document'>('PDF Guide');
  const [mExternalUrl, setMExternalUrl] = useState('');
  const [mFile, setMFile] = useState<File | null>(null);

  // Assignment & grading state
  const [aCourseId, setACourseId] = useState('');
  const [aTitle, setATitle] = useState('');
  const [aInstructions, setAInstructions] = useState('');
  const [aDueDate, setADueDate] = useState('2026-12-30');
  const [gradeInputs, setGradeInputs] = useState<Record<string, { score: string; feedback: string }>>({});

  // Instructor form
  const [iName, setIName] = useState('');
  const [iRoleTitle, setIRoleTitle] = useState('');
  const [iBio, setIBio] = useState('');
  const [iExpertise, setIExpertise] = useState('Web Development, UI Engineering');
  const [iYears, setIYears] = useState('6');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annAudience, setAnnAudience] = useState<'all' | 'students' | 'instructors'>('all');

  // Certificate manual issuance
  const [certUserId, setCertUserId] = useState('');
  const [certCourseId, setCertCourseId] = useState('');

  // Site Content form
  const [siteHeroHeadline, setSiteHeroHeadline] = useState('');
  const [siteHeroSubtext, setSiteHeroSubtext] = useState('');
  const [siteAboutSummary, setSiteAboutSummary] = useState('');
  const [siteMission, setSiteMission] = useState('');
  const [siteVision, setSiteVision] = useState('');
  const [sitePhone, setSitePhone] = useState('');
  const [siteWhatsapp, setSiteWhatsapp] = useState('');
  const [siteEmail, setSiteEmail] = useState('');
  const [siteAddress, setSiteAddress] = useState('');

  const isStaff = user && (user.role === 'admin' || user.role === 'instructor');
  const isAdmin = user?.role === 'admin';

  const loadOverview = useCallback(async () => {
    if (!token || !isStaff) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminOverview(token);
      setData(res);
      if (!mCourseId && res.courses[0]) setMCourseId(res.courses[0].id);
      if (!aCourseId && res.courses[0]) setACourseId(res.courses[0].id);
      if (!certCourseId && res.courses[0]) setCertCourseId(res.courses[0].id);
      const firstStudent = res.users.find((u) => u.role === 'student');
      if (!certUserId && firstStudent) setCertUserId(firstStudent.id);

      setSiteHeroHeadline(res.siteContent.heroHeadline);
      setSiteHeroSubtext(res.siteContent.heroSubtext);
      setSiteAboutSummary(res.siteContent.aboutSummary);
      setSiteMission(res.siteContent.mission);
      setSiteVision(res.siteContent.vision);
      setSitePhone(res.siteContent.contactPhone);
      setSiteWhatsapp(res.siteContent.whatsappNumber);
      setSiteEmail(res.siteContent.contactEmail);
      setSiteAddress(res.siteContent.contactAddress);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, [token, isStaff, mCourseId, aCourseId, certCourseId, certUserId]);

  useEffect(() => {
    if (token && isStaff) {
      loadOverview();
    }
  }, [token, isStaff, loadOverview]);

  if (!token || !isStaff) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-800 bg-[#0A1120] p-8 sm:p-10">
          <h1 className="font-display text-2xl font-bold text-white">
            Administrator &amp; Instructor Access Required
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            Please sign in with an Administrator or Instructor account via the Portal to manage courses, student registrations, learning materials, and website content.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('portal')}
            className="mt-6 cursor-pointer rounded-lg bg-amber-400 px-6 py-2.5 text-sm font-semibold text-[#060B16] hover:bg-amber-300"
          >
            Go to Portal Sign In / Admin Claim
          </button>
        </div>
      </section>
    );
  }

  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    const payload: Partial<Course> = {
      title: cTitle,
      category: cCategory,
      shortDescription: cDesc,
      duration: cDuration,
      level: cLevel,
      format: cFormat,
      tuition: cTuition,
      instructorName: cInstructor,
      curriculumOutline: cOutlineText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      featured: cFeatured,
    };
    try {
      if (editingCourseId) {
        await api.updateCourse(token, editingCourseId, payload);
        setStatusMsg('Course updated successfully.');
      } else {
        await api.createCourse(token, payload);
        setStatusMsg('New course added to catalogue.');
      }
      setEditingCourseId(null);
      setCTitle('');
      setCDesc('');
      await loadOverview();
      onRefreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save course.');
    }
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourseId(course.id);
    setCTitle(course.title);
    setCCategory(course.category);
    setCDesc(course.shortDescription);
    setCDuration(course.duration);
    setCLevel(course.level);
    setCFormat(course.format);
    setCTuition(course.tuition);
    setCInstructor(course.instructorName);
    setCOutlineText(course.curriculumOutline.join('\n'));
    setCFeatured(course.featured);
  };

  const handleDeleteCourse = async (id: string) => {
    if (!token) return;
    try {
      await api.deleteCourse(token, id);
      setStatusMsg('Course deleted.');
      await loadOverview();
      onRefreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete course.');
    }
  };

  const handleRegStatus = async (id: string, status: 'pending' | 'approved' | 'contacted') => {
    if (!token) return;
    try {
      await api.updateRegistrationStatus(token, id, status);
      setStatusMsg(`Registration marked as ${status}.`);
      await loadOverview();
      onRefreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update registration.');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await api.createUser(token, {
        fullName: uName,
        email: uEmail,
        phone: uPhone,
        role: uRole,
        password: uPassword,
      });
      setUName('');
      setUEmail('');
      setUPhone('');
      setUPassword('');
      setStatusMsg('User account created.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create user.');
    }
  };

  const handleToggleUserActive = async (target: UserProfile) => {
    if (!token) return;
    try {
      await api.updateUser(token, target.id, { active: !target.active });
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user status.');
    }
  };

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const fd = new FormData();
    fd.append('courseId', mCourseId);
    fd.append('title', mTitle);
    fd.append('description', mDesc);
    fd.append('type', mType);
    if (mFile) fd.append('file', mFile);
    if (mExternalUrl.trim()) fd.append('externalUrl', mExternalUrl.trim());
    try {
      await api.uploadMaterial(token, fd);
      setMTitle('');
      setMDesc('');
      setMExternalUrl('');
      setMFile(null);
      setStatusMsg('Learning material uploaded and published to Student Portal.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Material upload failed.');
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await api.createAssignment(token, {
        courseId: aCourseId,
        title: aTitle,
        instructions: aInstructions,
        dueDate: aDueDate,
        maxScore: 100,
      });
      setATitle('');
      setAInstructions('');
      setStatusMsg('Assignment created.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create assignment.');
    }
  };

  const handleGradeSubmission = async (subId: string) => {
    if (!token) return;
    const entry = gradeInputs[subId] || { score: '85', feedback: '' };
    try {
      await api.gradeSubmission(token, subId, {
        score: Number(entry.score || 0),
        feedback: entry.feedback || '',
      });
      setStatusMsg('Submission graded.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to grade submission.');
    }
  };

  const handleCreateInstructor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await api.createInstructor(token, {
        name: iName,
        roleTitle: iRoleTitle,
        bio: iBio,
        expertise: iExpertise.split(',').map((s) => s.trim()).filter(Boolean),
        yearsExperience: Number(iYears) || 5,
      });
      setIName('');
      setIRoleTitle('');
      setIBio('');
      setStatusMsg('Instructor added.');
      await loadOverview();
      onRefreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add instructor.');
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await api.createAnnouncement(token, {
        title: annTitle,
        body: annBody,
        audience: annAudience,
      });
      setAnnTitle('');
      setAnnBody('');
      setStatusMsg('Announcement published.');
      await loadOverview();
      onRefreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish announcement.');
    }
  };

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !certUserId || !certCourseId) return;
    try {
      await api.issueCertificate(token, { userId: certUserId, courseId: certCourseId });
      setStatusMsg('Verified ET certificate issued to student.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to issue certificate.');
    }
  };

  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await api.updateSiteContent(token, {
        heroHeadline: siteHeroHeadline,
        heroSubtext: siteHeroSubtext,
        aboutSummary: siteAboutSummary,
        mission: siteMission,
        vision: siteVision,
        contactPhone: sitePhone,
        whatsappNumber: siteWhatsapp,
        contactEmail: siteEmail,
        contactAddress: siteAddress,
      });
      setStatusMsg('Website content updated across all public pages.');
      await loadOverview();
      onRefreshPublic();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save website content.');
    }
  };

  const tabs: { id: AdminTab; label: string; adminOnly?: boolean; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', Icon: Database },
    { id: 'courses', label: 'Courses', adminOnly: true, Icon: BookOpen },
    { id: 'registrations', label: 'Registrations', adminOnly: true, Icon: ClipboardCheck },
    { id: 'users', label: 'Accounts', adminOnly: true, Icon: Users },
    { id: 'materials', label: 'Materials', Icon: FilePlus2 },
    { id: 'assignments', label: 'Assignments', Icon: Award },
    { id: 'instructors', label: 'Instructors', adminOnly: true, Icon: Users },
    { id: 'announcements', label: 'Announcements', Icon: Bell },
    { id: 'content', label: 'Website & Inquiries', adminOnly: true, Icon: Globe },
  ];

  const visibleTabs = tabs.filter((t) => !t.adminOnly || isAdmin);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs text-slate-400">
            ET Management Console / <span className="capitalize text-amber-400">{user.role}</span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            ET Administration &amp; Academic Operations
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('portal')}
            className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-white hover:border-slate-500"
          >
            Student View
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="mt-5 flex items-center justify-between rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            {statusMsg}
          </span>
          <button type="button" onClick={() => setStatusMsg(null)} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav className="space-y-1 rounded-xl border border-slate-800 bg-[#0A1120] p-2">
            {visibleTabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  tab === id
                    ? 'bg-amber-400 text-[#060B16]'
                    : 'text-slate-300 hover:bg-[#101B33] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:col-span-9">
          {loading && !data ? (
            <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#0A1120] p-16">
              <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
              <span className="ml-3 text-sm text-slate-300">Loading management console...</span>
            </div>
          ) : (
            data && (
              <>
                {tab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-5">
                        <p className="text-xs text-slate-400">Courses</p>
                        <p className="mt-1 font-mono-tabular text-2xl font-bold text-white">
                          {data.courses.length}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-5">
                        <p className="text-xs text-slate-400">Registrations</p>
                        <p className="mt-1 font-mono-tabular text-2xl font-bold text-amber-400">
                          {data.registrations.length}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-5">
                        <p className="text-xs text-slate-400">Portal Users</p>
                        <p className="mt-1 font-mono-tabular text-2xl font-bold text-white">
                          {data.users.length}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-5">
                        <p className="text-xs text-slate-400">Certificates</p>
                        <p className="mt-1 font-mono-tabular text-2xl font-bold text-white">
                          {data.certificates.length}
                        </p>
                      </div>
                    </div>

                    {/* Enrolment Tracking */}
                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                      <h2 className="font-display text-lg font-semibold text-white">
                        Course Enrolment Tracking
                      </h2>
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-slate-800 text-slate-400">
                            <tr>
                              <th className="py-2.5 pr-4">Course</th>
                              <th className="py-2.5 pr-4">Format</th>
                              <th className="py-2.5 pr-4">Tuition</th>
                              <th className="py-2.5 text-right">Enrolled</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/80 text-slate-200">
                            {data.courses.map((c) => (
                              <tr key={c.id}>
                                <td className="py-2.5 pr-4 font-medium text-white">{c.title}</td>
                                <td className="py-2.5 pr-4 text-slate-400">{c.format}</td>
                                <td className="py-2.5 pr-4 font-mono-tabular">{c.tuition}</td>
                                <td className="py-2.5 text-right font-mono-tabular text-amber-400">
                                  {c.enrolledCount}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Prepared Firebase Configuration Status */}
                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6 text-xs text-slate-300">
                      <h2 className="font-display text-base font-semibold text-white">
                        Backend &amp; External Firebase Configuration Status
                      </h2>
                      <p className="mt-2 leading-relaxed text-slate-400">
                        Active Runtime Store: <strong className="text-emerald-400">Connected (Express Persistence &amp; Local Uploads)</strong>.
                        External Firebase SDK Status:{' '}
                        <strong className="text-amber-400">
                          {isFirebaseConfigured() ? 'Configured via VITE_FIREBASE_*' : 'Standby (Template Ready)'}
                        </strong>.
                      </p>
                      <p className="mt-2 text-slate-400">
                        To switch to external Firebase Auth/Firestore/Storage, configure{' '}
                        <code className="text-slate-200">VITE_FIREBASE_API_KEY</code>,{' '}
                        <code className="text-slate-200">VITE_FIREBASE_AUTH_DOMAIN</code>,{' '}
                        <code className="text-slate-200">VITE_FIREBASE_PROJECT_ID</code>,{' '}
                        <code className="text-slate-200">VITE_FIREBASE_STORAGE_BUCKET</code>, and{' '}
                        <code className="text-slate-200">VITE_FIREBASE_APP_ID</code> using the prepared{' '}
                        <code className="text-slate-200">firebase-blueprint.json</code> and{' '}
                        <code className="text-slate-200">firestore.rules.template</code>.
                      </p>
                    </div>
                  </div>
                )}

                {tab === 'courses' && isAdmin && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleCourseSubmit}
                      className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                    >
                      <h2 className="font-display text-lg font-semibold text-white">
                        {editingCourseId ? 'Edit Course' : 'Add New Training Course'}
                      </h2>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Course Title"
                          value={cTitle}
                          onChange={(e) => setCTitle(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <select
                          value={cCategory}
                          onChange={(e) => setCCategory(e.target.value as CourseCategory)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        >
                          <option value="Digital Literacy">Digital Literacy</option>
                          <option value="Software & Coding">Software &amp; Coding</option>
                          <option value="Data & AI">Data &amp; AI</option>
                          <option value="Design & Media">Design &amp; Media</option>
                          <option value="Business & Career">Business &amp; Career</option>
                        </select>
                        <input
                          type="text"
                          required
                          placeholder="Duration (e.g. 8 Weeks)"
                          value={cDuration}
                          onChange={(e) => setCDuration(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <select
                          value={cLevel}
                          onChange={(e) => setCLevel(e.target.value as CourseLevel)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="All Levels">All Levels</option>
                        </select>
                        <select
                          value={cFormat}
                          onChange={(e) => setCFormat(e.target.value as TrainingFormat)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        >
                          <option value="In-Person (Anyigba)">In-Person (Anyigba)</option>
                          <option value="Live Online">Live Online</option>
                          <option value="Hybrid">Hybrid</option>
                        </select>
                        <input
                          type="text"
                          required
                          placeholder="Tuition (e.g. ₦55,000)"
                          value={cTuition}
                          onChange={(e) => setCTuition(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Lead Instructor Name"
                          value={cInstructor}
                          onChange={(e) => setCInstructor(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white sm:col-span-2"
                        />
                        <textarea
                          rows={2}
                          required
                          placeholder="Short Description"
                          value={cDesc}
                          onChange={(e) => setCDesc(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white sm:col-span-2"
                        />
                        <textarea
                          rows={3}
                          placeholder="Curriculum modules (one per line)"
                          value={cOutlineText}
                          onChange={(e) => setCOutlineText(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white sm:col-span-2"
                        />
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                        <label className="flex items-center gap-2 text-xs text-slate-300">
                          <input
                            type="checkbox"
                            checked={cFeatured}
                            onChange={(e) => setCFeatured(e.target.checked)}
                          />
                          Feature on Homepage
                        </label>
                        <div className="flex gap-2">
                          {editingCourseId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCourseId(null);
                                setCTitle('');
                                setCDesc('');
                              }}
                              className="cursor-pointer rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300"
                            >
                              Cancel Edit
                            </button>
                          )}
                          <button
                            type="submit"
                            className="cursor-pointer rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-[#060B16]"
                          >
                            {editingCourseId ? 'Save Changes' : 'Add Course'}
                          </button>
                        </div>
                      </div>
                    </form>

                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                      <h3 className="font-display text-base font-semibold text-white">
                        Existing Courses ({data.courses.length})
                      </h3>
                      <div className="mt-4 divide-y divide-slate-800">
                        {data.courses.map((course) => (
                          <div
                            key={course.id}
                            className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                          >
                            <div>
                              <p className="text-sm font-semibold text-white">{course.title}</p>
                              <p className="text-xs text-slate-400">
                                {course.category} · {course.duration} · {course.tuition}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleEditCourse(course)}
                                className="cursor-pointer rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-400"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCourse(course.id)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-950/40"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'registrations' && isAdmin && (
                  <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                    <h2 className="font-display text-lg font-semibold text-white">
                      Student Programme Registrations ({data.registrations.length})
                    </h2>
                    {data.registrations.length === 0 ? (
                      <p className="mt-4 text-sm text-slate-400">
                        No registration submissions yet. New applications from the Register page appear here immediately.
                      </p>
                    ) : (
                      <div className="mt-4 divide-y divide-slate-800">
                        {data.registrations.map((reg) => (
                          <div
                            key={reg.id}
                            className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                          >
                            <div>
                              <p className="text-xs text-amber-400">
                                {reg.courseTitle} · {reg.preferredFormat} · Status: {reg.status}
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-white">
                                {reg.fullName} ({reg.email})
                              </p>
                              <p className="text-xs text-slate-400">
                                Phone: {reg.phone}
                                {reg.qualification ? ` · Qualification: ${reg.qualification}` : ''}
                              </p>
                              {reg.message && (
                                <p className="mt-1 text-xs text-slate-300">Note: {reg.message}</p>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleRegStatus(reg.id, 'approved')}
                                className="cursor-pointer rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRegStatus(reg.id, 'contacted')}
                                className="cursor-pointer rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
                              >
                                Mark Contacted
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {tab === 'users' && isAdmin && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleCreateUser}
                      className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                    >
                      <h2 className="font-display text-lg font-semibold text-white">
                        Create Student, Instructor, or Admin Account
                      </h2>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={uName}
                          onChange={(e) => setUName(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="email"
                          required
                          placeholder="Email Address"
                          value={uEmail}
                          onChange={(e) => setUEmail(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="tel"
                          required
                          placeholder="Phone Number"
                          value={uPhone}
                          onChange={(e) => setUPhone(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <select
                          value={uRole}
                          onChange={(e) => setURole(e.target.value as UserRole)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        >
                          <option value="student">Student</option>
                          <option value="instructor">Instructor</option>
                          <option value="admin">Administrator</option>
                        </select>
                        <input
                          type="password"
                          required
                          minLength={8}
                          placeholder="Initial Password (min 8 chars)"
                          value={uPassword}
                          onChange={(e) => setUPassword(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white sm:col-span-2"
                        />
                      </div>
                      <button
                        type="submit"
                        className="mt-4 cursor-pointer rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-[#060B16]"
                      >
                        Create Account
                      </button>
                    </form>

                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                      <h3 className="font-display text-base font-semibold text-white">
                        Managed Accounts ({data.users.length})
                      </h3>
                      <div className="mt-4 divide-y divide-slate-800">
                        {data.users.map((usr) => (
                          <div
                            key={usr.id}
                            className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                          >
                            <div>
                              <p className="text-sm font-semibold text-white">
                                {usr.fullName} · <span className="capitalize text-amber-400">{usr.role}</span>
                              </p>
                              <p className="text-xs text-slate-400">
                                {usr.email} · {usr.phone} · {usr.active ? 'Active' : 'Suspended'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleUserActive(usr)}
                              className="cursor-pointer rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-400"
                            >
                              {usr.active ? 'Suspend' : 'Activate'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'materials' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleUploadMaterial}
                      className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                    >
                      <h2 className="font-display text-lg font-semibold text-white">
                        Upload Course Learning Material
                      </h2>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <select
                          value={mCourseId}
                          onChange={(e) => setMCourseId(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        >
                          {data.courses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                        <select
                          value={mType}
                          onChange={(e) =>
                            setMType(
                              e.target.value as
                                | 'PDF Guide'
                                | 'Slide Deck'
                                | 'Lab Dataset'
                                | 'Video Link'
                                | 'Document'
                            )
                          }
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        >
                          <option value="PDF Guide">PDF Guide</option>
                          <option value="Slide Deck">Slide Deck</option>
                          <option value="Lab Dataset">Lab Dataset</option>
                          <option value="Video Link">Video Link</option>
                          <option value="Document">Document</option>
                        </select>
                        <input
                          type="text"
                          required
                          placeholder="Material Title"
                          value={mTitle}
                          onChange={(e) => setMTitle(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white sm:col-span-2"
                        />
                        <textarea
                          rows={2}
                          required
                          placeholder="Brief description of this material"
                          value={mDesc}
                          onChange={(e) => setMDesc(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white sm:col-span-2"
                        />
                        <div>
                          <label className="block text-xs text-slate-400">
                            Attach File (PDF, Office, ZIP, CSV, Image, max 10MB)
                          </label>
                          <input
                            type="file"
                            onChange={(e) => setMFile(e.target.files?.[0] || null)}
                            className="mt-1.5 block w-full text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-800 file:px-3 file:py-1.5 file:text-xs file:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400">
                            Or External Resource URL (https://...)
                          </label>
                          <input
                            type="url"
                            placeholder="https://..."
                            value={mExternalUrl}
                            onChange={(e) => setMExternalUrl(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="mt-4 cursor-pointer rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-[#060B16]"
                      >
                        Upload &amp; Publish Material
                      </button>
                    </form>

                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                      <h3 className="font-display text-base font-semibold text-white">
                        Published Learning Materials ({data.materials.length})
                      </h3>
                      <div className="mt-4 divide-y divide-slate-800">
                        {data.materials.map((mat) => (
                          <div
                            key={mat.id}
                            className="flex items-center justify-between gap-4 py-3"
                          >
                            <div>
                              <p className="text-sm font-semibold text-white">{mat.title}</p>
                              <p className="text-xs text-slate-400">
                                {mat.courseTitle} · {mat.fileName}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.deleteMaterial(token, mat.id);
                                await loadOverview();
                              }}
                              className="cursor-pointer rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-300"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'assignments' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleCreateAssignment}
                      className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                    >
                      <h2 className="font-display text-lg font-semibold text-white">
                        Create Course Assignment
                      </h2>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <select
                          value={aCourseId}
                          onChange={(e) => setACourseId(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        >
                          {data.courses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                        <input
                          type="date"
                          value={aDueDate}
                          onChange={(e) => setADueDate(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Assignment Title"
                          value={aTitle}
                          onChange={(e) => setATitle(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white sm:col-span-2"
                        />
                        <textarea
                          rows={2}
                          required
                          placeholder="Instructions for students"
                          value={aInstructions}
                          onChange={(e) => setAInstructions(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white sm:col-span-2"
                        />
                      </div>
                      <button
                        type="submit"
                        className="mt-4 cursor-pointer rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-[#060B16]"
                      >
                        Publish Assignment
                      </button>
                    </form>

                    {/* Submissions Grading */}
                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                      <h3 className="font-display text-base font-semibold text-white">
                        Student Submissions ({data.submissions.length})
                      </h3>
                      {data.submissions.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-400">No student submissions yet.</p>
                      ) : (
                        <div className="mt-4 divide-y divide-slate-800">
                          {data.submissions.map((sub) => (
                            <div key={sub.id} className="space-y-2 py-4 text-xs">
                              <p className="font-semibold text-white">
                                {sub.studentName} ({sub.studentEmail}) · Status: {sub.status}
                              </p>
                              <p className="text-slate-300">{sub.submissionText}</p>
                              <div className="flex flex-wrap items-center gap-2 pt-2">
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  placeholder="Score / 100"
                                  value={gradeInputs[sub.id]?.score ?? String(sub.score ?? '')}
                                  onChange={(e) =>
                                    setGradeInputs((prev) => ({
                                      ...prev,
                                      [sub.id]: {
                                        score: e.target.value,
                                        feedback: prev[sub.id]?.feedback ?? sub.feedback ?? '',
                                      },
                                    }))
                                  }
                                  className="w-28 rounded-lg border border-slate-700 bg-[#060B16] px-2.5 py-1.5 text-white"
                                />
                                <input
                                  type="text"
                                  placeholder="Instructor feedback"
                                  value={gradeInputs[sub.id]?.feedback ?? sub.feedback ?? ''}
                                  onChange={(e) =>
                                    setGradeInputs((prev) => ({
                                      ...prev,
                                      [sub.id]: {
                                        score: prev[sub.id]?.score ?? String(sub.score ?? '85'),
                                        feedback: e.target.value,
                                      },
                                    }))
                                  }
                                  className="flex-1 rounded-lg border border-slate-700 bg-[#060B16] px-2.5 py-1.5 text-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleGradeSubmission(sub.id)}
                                  className="cursor-pointer rounded-lg bg-amber-400 px-3 py-1.5 font-semibold text-[#060B16]"
                                >
                                  Save Grade
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Issue Certificate */}
                    {isAdmin && data.users.length > 0 && (
                      <form
                        onSubmit={handleIssueCertificate}
                        className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                      >
                        <h3 className="font-display text-base font-semibold text-white">
                          Issue Official ET Certificate
                        </h3>
                        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                          <select
                            value={certUserId}
                            onChange={(e) => setCertUserId(e.target.value)}
                            className="flex-1 rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-xs text-white"
                          >
                            {data.users.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.fullName} ({u.email})
                              </option>
                            ))}
                          </select>
                          <select
                            value={certCourseId}
                            onChange={(e) => setCertCourseId(e.target.value)}
                            className="flex-1 rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-xs text-white"
                          >
                            {data.courses.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                          <button
                            type="submit"
                            className="cursor-pointer rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#060B16]"
                          >
                            Issue Certificate
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}

                {tab === 'instructors' && isAdmin && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleCreateInstructor}
                      className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                    >
                      <h2 className="font-display text-lg font-semibold text-white">
                        Add Instructor Profile
                      </h2>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          required
                          placeholder="Instructor Full Name"
                          value={iName}
                          onChange={(e) => setIName(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Role Title"
                          value={iRoleTitle}
                          onChange={(e) => setIRoleTitle(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="text"
                          placeholder="Expertise (comma-separated)"
                          value={iExpertise}
                          onChange={(e) => setIExpertise(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <input
                          type="number"
                          min={1}
                          placeholder="Years of Experience"
                          value={iYears}
                          onChange={(e) => setIYears(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <textarea
                          rows={2}
                          required
                          placeholder="Professional Biography"
                          value={iBio}
                          onChange={(e) => setIBio(e.target.value)}
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white sm:col-span-2"
                        />
                      </div>
                      <button
                        type="submit"
                        className="mt-4 cursor-pointer rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-[#060B16]"
                      >
                        Save Instructor
                      </button>
                    </form>

                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                      <h3 className="font-display text-base font-semibold text-white">
                        Active Faculty ({data.instructors.length})
                      </h3>
                      <div className="mt-4 divide-y divide-slate-800">
                        {data.instructors.map((inst) => (
                          <div key={inst.id} className="flex items-center justify-between py-3">
                            <div>
                              <p className="text-sm font-semibold text-white">{inst.name}</p>
                              <p className="text-xs text-slate-400">{inst.roleTitle}</p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.deleteInstructor(token, inst.id);
                                await loadOverview();
                                onRefreshPublic();
                              }}
                              className="cursor-pointer rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-300"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'announcements' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleCreateAnnouncement}
                      className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                    >
                      <h2 className="font-display text-lg font-semibold text-white">
                        Publish Announcement
                      </h2>
                      <div className="mt-4 space-y-4">
                        <input
                          type="text"
                          required
                          placeholder="Announcement Title"
                          value={annTitle}
                          onChange={(e) => setAnnTitle(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                        <select
                          value={annAudience}
                          onChange={(e) =>
                            setAnnAudience(e.target.value as 'all' | 'students' | 'instructors')
                          }
                          className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        >
                          <option value="all">All Visitors &amp; Students</option>
                          <option value="students">Enrolled Students Only</option>
                          <option value="instructors">Instructors Only</option>
                        </select>
                        <textarea
                          rows={3}
                          required
                          placeholder="Announcement message body"
                          value={annBody}
                          onChange={(e) => setAnnBody(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="mt-4 cursor-pointer rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-[#060B16]"
                      >
                        Publish Announcement
                      </button>
                    </form>

                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                      <h3 className="font-display text-base font-semibold text-white">
                        Recent Announcements ({data.announcements.length})
                      </h3>
                      <div className="mt-4 divide-y divide-slate-800">
                        {data.announcements.map((ann) => (
                          <div key={ann.id} className="flex items-start justify-between gap-4 py-3">
                            <div>
                              <p className="text-xs text-amber-400">Audience: {ann.audience}</p>
                              <p className="text-sm font-semibold text-white">{ann.title}</p>
                              <p className="text-xs text-slate-400">{ann.body}</p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                await api.deleteAnnouncement(token, ann.id);
                                await loadOverview();
                                onRefreshPublic();
                              }}
                              className="cursor-pointer rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs text-rose-300"
                            >
                              Delete
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'content' && isAdmin && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleSaveSiteContent}
                      className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                    >
                      <h2 className="font-display text-lg font-semibold text-white">
                        Edit Website Copy &amp; Contact Information
                      </h2>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-slate-400">Hero Headline</label>
                          <input
                            type="text"
                            value={siteHeroHeadline}
                            onChange={(e) => setSiteHeroHeadline(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-slate-400">Hero Supporting Text</label>
                          <textarea
                            rows={2}
                            value={siteHeroSubtext}
                            onChange={(e) => setSiteHeroSubtext(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs text-slate-400">About Summary</label>
                          <textarea
                            rows={2}
                            value={siteAboutSummary}
                            onChange={(e) => setSiteAboutSummary(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400">Mission</label>
                          <textarea
                            rows={2}
                            value={siteMission}
                            onChange={(e) => setSiteMission(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400">Vision</label>
                          <textarea
                            rows={2}
                            value={siteVision}
                            onChange={(e) => setSiteVision(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400">Phone Number</label>
                          <input
                            type="text"
                            value={sitePhone}
                            onChange={(e) => setSitePhone(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400">WhatsApp Number</label>
                          <input
                            type="text"
                            value={siteWhatsapp}
                            onChange={(e) => setSiteWhatsapp(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400">Admissions Email</label>
                          <input
                            type="email"
                            value={siteEmail}
                            onChange={(e) => setSiteEmail(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400">Anyigba Address</label>
                          <input
                            type="text"
                            value={siteAddress}
                            onChange={(e) => setSiteAddress(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="mt-4 cursor-pointer rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-[#060B16]"
                      >
                        Publish Content Updates
                      </button>
                    </form>

                    {/* Contact Inquiries */}
                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-amber-400" />
                        <h3 className="font-display text-base font-semibold text-white">
                          Contact Us Inquiries ({data.contactMessages.length})
                        </h3>
                      </div>
                      {data.contactMessages.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-400">No contact inquiries yet.</p>
                      ) : (
                        <div className="mt-4 divide-y divide-slate-800">
                          {data.contactMessages.map((msg) => (
                            <div
                              key={msg.id}
                              className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                            >
                              <div>
                                <p className="text-xs text-amber-400">
                                  {msg.subject} · Status: {msg.status}
                                </p>
                                <p className="text-sm font-semibold text-white">
                                  {msg.name} ({msg.email})
                                </p>
                                <p className="mt-1 text-xs text-slate-300">{msg.message}</p>
                              </div>
                              <button
                                type="button"
                                onClick={async () => {
                                  await api.toggleMessageStatus(token, msg.id);
                                  await loadOverview();
                                }}
                                className="cursor-pointer rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
                              >
                                {msg.status === 'new' ? 'Mark Resolved' : 'Reopen'}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </div>
      </div>
    </section>
  );
};
