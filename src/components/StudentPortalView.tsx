import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Loader2,
  LogOut,
  Shield,
  User,
} from 'lucide-react';
import { api, type PortalDashboardResponse } from '../lib/api';
import type { Course, TrainingFormat, UserProfile } from '../types';
import type { ActiveRoute } from './Navbar';

interface StudentPortalViewProps {
  token: string | null;
  user: UserProfile | null;
  courses: Course[];
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onUserUpdate: (user: UserProfile) => void;
  onLogout: () => void;
  onNavigate: (route: ActiveRoute) => void;
  onRefreshPublic: () => void;
}

type PortalTab = 'courses' | 'materials' | 'assignments' | 'announcements' | 'certificates' | 'profile';

export const StudentPortalView: React.FC<StudentPortalViewProps> = ({
  token,
  user,
  courses,
  onAuthSuccess,
  onUserUpdate,
  onLogout,
  onNavigate,
  onRefreshPublic,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'claim-admin'>('login');
  const [hasAdmin, setHasAdmin] = useState<boolean>(true);
  const [requiresSetupCode, setRequiresSetupCode] = useState<boolean>(false);

  // Auth form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [qualification, setQualification] = useState('');
  const [startingCourseId, setStartingCourseId] = useState(courses[0]?.id || '');
  const [setupCode, setSetupCode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard states
  const [activeTab, setActiveTab] = useState<PortalTab>('courses');
  const [dashboard, setDashboard] = useState<PortalDashboardResponse | null>(null);
  const [loadingDash, setLoadingDash] = useState(false);
  const [dashError, setDashError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Assignment submission state
  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(null);
  const [submissionText, setSubmissionText] = useState('');
  const [resourceLink, setResourceLink] = useState('');
  const [submittingWork, setSubmittingWork] = useState(false);

  // Enroll additional course state
  const [enrollCourseId, setEnrollCourseId] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  // Profile form state
  const [profileName, setProfileName] = useState(user?.fullName || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileQual, setProfileQual] = useState(user?.qualification || '');
  const [profileBio, setProfileBio] = useState(user?.bio || '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!token) {
      api
        .getAdminStatus()
        .then((res) => {
          setHasAdmin(res.hasAdmin);
          setRequiresSetupCode(res.requiresSetupCode);
        })
        .catch(() => {});
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      setProfileName(user.fullName);
      setProfilePhone(user.phone);
      setProfileQual(user.qualification || '');
      setProfileBio(user.bio || '');
    }
  }, [user]);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoadingDash(true);
    setDashError(null);
    try {
      const data = await api.getPortalDashboard(token);
      setDashboard(data);
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to load portal data.');
    } finally {
      setLoadingDash(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadDashboard();
    }
  }, [token, loadDashboard]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        const res = await api.login({ email: email.trim(), password });
        onAuthSuccess(res.token, res.user);
      } else if (authMode === 'register') {
        const res = await api.registerAccount({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          qualification: qualification.trim() || undefined,
          courseId: startingCourseId || undefined,
        });
        onAuthSuccess(res.token, res.user);
        onRefreshPublic();
      } else {
        const res = await api.claimAdmin({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          setupCode: setupCode.trim() || undefined,
        });
        onAuthSuccess(res.token, res.user);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleToggleModule = async (enrollmentId: string, currentModules: string[], moduleName: string) => {
    if (!token) return;
    const exists = currentModules.includes(moduleName);
    const updated = exists
      ? currentModules.filter((m) => m !== moduleName)
      : [...currentModules, moduleName];
    try {
      const res = await api.updateCourseProgress(token, enrollmentId, updated);
      if (res.issuedCertificate) {
        setNotice(
          `Congratulations! You completed ${res.issuedCertificate.courseTitle} and earned certificate ${res.issuedCertificate.certificateCode}.`
        );
      }
      await loadDashboard();
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to update progress.');
    }
  };

  const handleEnrollExtra = async () => {
    if (!token || !enrollCourseId) return;
    setEnrolling(true);
    setDashError(null);
    try {
      const targetCourse = courses.find((c) => c.id === enrollCourseId);
      await api.enrollInCourse(
        token,
        enrollCourseId,
        (targetCourse?.format || 'Hybrid') as TrainingFormat
      );
      setNotice(`Enrolled in ${targetCourse?.title || 'selected course'}.`);
      setEnrollCourseId('');
      await loadDashboard();
      onRefreshPublic();
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Unable to enroll in course.');
    } finally {
      setEnrolling(false);
    }
  };

  const handleAssignmentSubmit = async (e: React.FormEvent, assignmentId: string) => {
    e.preventDefault();
    if (!token) return;
    setSubmittingWork(true);
    setDashError(null);
    try {
      await api.submitAssignment(token, assignmentId, {
        submissionText,
        resourceLink: resourceLink.trim() || undefined,
      });
      setActiveAssignmentId(null);
      setSubmissionText('');
      setResourceLink('');
      setNotice('Assignment submitted successfully.');
      await loadDashboard();
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Failed to submit assignment.');
    } finally {
      setSubmittingWork(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingProfile(true);
    setDashError(null);
    try {
      const res = await api.updateProfile(token, {
        fullName: profileName,
        phone: profilePhone,
        qualification: profileQual,
        bio: profileBio,
      });
      onUserUpdate(res.user);
      setNotice('Student profile updated.');
    } catch (err) {
      setDashError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleMaterialAccess = (title: string, fileName: string, fileUrl: string) => {
    if (fileUrl.startsWith('/uploads/') || fileUrl.startsWith('http')) {
      const a = document.createElement('a');
      a.href = fileUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.download = fileName;
      a.click();
      return;
    }
    // Generate clean downloadable study guide text for sample materials
    const content = `ET (Educational Training) — Anyigba, Kogi State, Nigeria\nResource: ${title}\nFile: ${fileName}\n\nPrepared for enrolled ET students. Learn · Develop · Succeed.`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName.replace(/\.\w+$/, '.txt');
    link.click();
    URL.revokeObjectURL(url);
  };

  // Unauthenticated View
  if (!token || !user) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-amber-400">
              ET Digital Campus
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
              Student &amp; Faculty Learning Portal
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Sign in to access your enrolled courses, study materials, practical assignments, announcements, and ET completion certificates.
            </p>

            {!hasAdmin && (
              <div className="mt-6 rounded-xl border border-amber-400/35 bg-[#0D1935] p-4">
                <div className="flex items-center gap-2 text-amber-300">
                  <Shield className="h-4 w-4 shrink-0" />
                  <p className="text-xs font-semibold">First-Run Administrator Setup</p>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  No administrator account has been claimed yet. Switch to &ldquo;Claim Admin&rdquo; to establish your primary centre administrator credentials.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0A1120] p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                }}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  authMode === 'login'
                    ? 'bg-amber-400 text-[#060B16]'
                    : 'bg-[#0F1930] text-slate-300 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError(null);
                }}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  authMode === 'register'
                    ? 'bg-amber-400 text-[#060B16]'
                    : 'bg-[#0F1930] text-slate-300 hover:text-white'
                }`}
              >
                Create Student Account
              </button>
              {!hasAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('claim-admin');
                    setAuthError(null);
                  }}
                  className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    authMode === 'claim-admin'
                      ? 'bg-amber-400 text-[#060B16]'
                      : 'bg-[#0F1930] text-slate-300 hover:text-white'
                  }`}
                >
                  Claim Admin
                </button>
              )}
            </div>

            {authError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/40 p-3.5 text-sm text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              {authMode !== 'login' && (
                <div>
                  <label htmlFor="auth-fullname" className="block text-xs font-medium text-slate-300">
                    Full Name *
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter full name"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300">
                  Email Address *
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              {authMode === 'register' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="auth-phone" className="block text-xs font-medium text-slate-300">
                        Phone Number *
                      </label>
                      <input
                        id="auth-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+234 ..."
                        className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-qual" className="block text-xs font-medium text-slate-300">
                        Qualification (Optional)
                      </label>
                      <input
                        id="auth-qual"
                        type="text"
                        value={qualification}
                        onChange={(e) => setQualification(e.target.value)}
                        placeholder="e.g. B.Sc., HND, Student"
                        className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="auth-course" className="block text-xs font-medium text-slate-300">
                      Starting Course
                    </label>
                    <select
                      id="auth-course"
                      value={startingCourseId}
                      onChange={(e) => setStartingCourseId(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {authMode === 'claim-admin' && requiresSetupCode && (
                <div>
                  <label htmlFor="auth-setup-code" className="block text-xs font-medium text-slate-300">
                    Admin Setup Code *
                  </label>
                  <input
                    id="auth-setup-code"
                    type="password"
                    required
                    value={setupCode}
                    onChange={(e) => setSetupCode(e.target.value)}
                    placeholder="Enter server ADMIN_SETUP_CODE"
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300">
                  Password {authMode !== 'login' ? '(min. 8 characters)' : ''} *
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 py-3 text-sm font-semibold text-[#060B16] transition-colors hover:bg-amber-300 disabled:opacity-60"
              >
                {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>
                  {authMode === 'login'
                    ? 'Sign In to Portal'
                    : authMode === 'register'
                      ? 'Create Account & Enter Portal'
                      : 'Claim Administrator Account'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  // Authenticated Student Learning Portal
  const enrolledIds = new Set((dashboard?.enrollments || []).map((e) => e.courseId));
  const availableToAdd = courses.filter((c) => !enrolledIds.has(c.id));

  const navItems: { id: PortalTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'courses', label: 'My Courses & Progress', Icon: BookOpen },
    { id: 'materials', label: 'Course Materials', Icon: FileText },
    { id: 'assignments', label: 'Assignments', Icon: ClipboardList },
    { id: 'announcements', label: 'Announcements', Icon: Bell },
    { id: 'certificates', label: 'Certificates', Icon: Award },
    { id: 'profile', label: 'Student Profile', Icon: User },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Top Breadcrumb & Account Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs text-slate-400">
            Student Learning Portal / <span className="capitalize text-amber-400">{user.role}</span>
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            Welcome back, {user.fullName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {(user.role === 'admin' || user.role === 'instructor') && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="cursor-pointer rounded-lg border border-amber-400/50 bg-[#0D1A35] px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400 hover:text-[#060B16]"
            >
              Open {user.role === 'admin' ? 'Admin' : 'Instructor'} Console
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between gap-3 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-medium text-emerald-300 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {dashError && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{dashError}</span>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav className="space-y-1 rounded-xl border border-slate-800 bg-[#0A1120] p-2">
            {navItems.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  activeTab === id
                    ? 'bg-amber-400 text-[#060B16]'
                    : 'text-slate-300 hover:bg-[#101B33] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          {/* Portal Quick Stats */}
          <div className="mt-4 rounded-xl border border-slate-800 bg-[#0A1120] p-4 text-xs">
            <div className="flex items-center justify-between py-1.5">
              <span className="text-slate-400">Enrolled Courses</span>
              <span className="font-mono-tabular font-semibold text-white">
                {dashboard?.enrollments.length ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-800 py-1.5">
              <span className="text-slate-400">Materials Available</span>
              <span className="font-mono-tabular font-semibold text-white">
                {dashboard?.materials.length ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-800 py-1.5">
              <span className="text-slate-400">Earned Certificates</span>
              <span className="font-mono-tabular font-semibold text-amber-400">
                {dashboard?.certificates.length ?? 0}
              </span>
            </div>
          </div>
        </aside>

        {/* Main Viewport */}
        <div className="lg:col-span-9">
          {loadingDash && !dashboard ? (
            <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-[#0A1120] p-16">
              <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
              <span className="ml-3 text-sm text-slate-300">Loading your learning workspace...</span>
            </div>
          ) : (
            <>
              {activeTab === 'courses' && (
                <div className="space-y-6">
                  {/* Enroll in new course bar */}
                  {availableToAdd.length > 0 && (
                    <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#0A1120] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">Enroll in Another Course</p>
                        <p className="text-xs text-slate-400">
                          Add another ET training track to your learning dashboard.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={enrollCourseId}
                          onChange={(e) => setEnrollCourseId(e.target.value)}
                          aria-label="Select additional course"
                          className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                        >
                          <option value="">Choose a course...</option>
                          {availableToAdd.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={!enrollCourseId || enrolling}
                          onClick={handleEnrollExtra}
                          className="cursor-pointer whitespace-nowrap rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#060B16] disabled:opacity-50"
                        >
                          {enrolling ? 'Adding...' : 'Enroll'}
                        </button>
                      </div>
                    </div>
                  )}

                  {(dashboard?.enrollments || []).length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-10 text-center">
                      <BookOpen className="mx-auto h-10 w-10 text-slate-500" />
                      <h2 className="mt-3 font-display text-lg font-semibold text-white">
                        No Active Course Enrolments Yet
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Select a course above to start tracking modules, materials, and certificates.
                      </p>
                    </div>
                  ) : (
                    (dashboard?.enrollments || []).map((enr) => {
                      const course = courses.find((c) => c.id === enr.courseId);
                      if (!course) return null;
                      return (
                        <div
                          key={enr.id}
                          className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                              <p className="text-xs text-slate-400">
                                {course.category} · {enr.preferredFormat} · Mentor: {course.instructorName}
                              </p>
                              <h2 className="mt-1 font-display text-xl font-semibold text-white">
                                {course.title}
                              </h2>
                            </div>
                            <div className="text-left sm:text-right">
                              <span className="font-mono-tabular text-lg font-semibold text-amber-400">
                                {enr.progress}%
                              </span>
                              <p className="text-xs capitalize text-slate-400">{enr.status}</p>
                            </div>
                          </div>

                          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full bg-amber-400 transition-all duration-300"
                              style={{ width: `${enr.progress}%` }}
                            />
                          </div>

                          <div className="mt-5">
                            <p className="text-xs font-medium text-slate-400">
                              Check off completed modules to track progress (100% awards your ET certificate):
                            </p>
                            <div className="mt-3 space-y-2">
                              {course.curriculumOutline.map((mod) => {
                                const done = enr.completedModules.includes(mod);
                                return (
                                  <label
                                    key={mod}
                                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-800 bg-[#070D1C] px-3.5 py-2.5 text-sm text-slate-200 hover:border-slate-700"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={done}
                                      onChange={() =>
                                        handleToggleModule(enr.id, enr.completedModules, mod)
                                      }
                                      className="h-4 w-4 rounded border-slate-600 bg-[#060B16] text-amber-400 focus:ring-amber-400"
                                    />
                                    <span className={done ? 'text-slate-400 line-through' : ''}>
                                      {mod}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === 'materials' && (
                <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                  <h2 className="font-display text-xl font-semibold text-white">
                    Course Learning Materials
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Study handbooks, practice datasets, and lecture slides for your enrolled courses.
                  </p>
                  {(dashboard?.materials || []).length === 0 ? (
                    <p className="mt-6 text-sm text-slate-400">
                      Enroll in a course or check back soon for instructor-uploaded study materials.
                    </p>
                  ) : (
                    <div className="mt-6 divide-y divide-slate-800">
                      {dashboard!.materials.map((mat) => (
                        <div
                          key={mat.id}
                          className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="text-xs text-amber-400">
                              {mat.courseTitle} · {mat.type}
                            </p>
                            <h3 className="mt-0.5 font-display text-base font-semibold text-white">
                              {mat.title}
                            </h3>
                            <p className="mt-1 text-xs text-slate-400">{mat.description}</p>
                            <p className="mt-1 text-xs text-slate-500">
                              Uploaded by {mat.uploadedBy} · {mat.fileName}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleMaterialAccess(mat.title, mat.fileName, mat.fileUrl)
                            }
                            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-[#060B16] px-4 py-2 text-xs font-semibold text-white hover:border-amber-400"
                          >
                            <Download className="h-3.5 w-3.5 text-amber-400" />
                            <span>Open / Download</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'assignments' && (
                <div className="space-y-4">
                  {(dashboard?.assignments || []).length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-8 text-sm text-slate-400">
                      No assignments posted for your active courses yet.
                    </div>
                  ) : (
                    dashboard!.assignments.map((asg) => {
                      const existingSub = dashboard!.submissions.find(
                        (s) => s.assignmentId === asg.id
                      );
                      return (
                        <div
                          key={asg.id}
                          className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                        >
                          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                            <div>
                              <p className="text-xs text-amber-400">
                                {asg.courseTitle} · Due {asg.dueDate}
                              </p>
                              <h3 className="mt-1 font-display text-lg font-semibold text-white">
                                {asg.title}
                              </h3>
                            </div>
                            <span className="font-mono-tabular text-xs text-slate-400">
                              Max Score: {asg.maxScore}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-slate-300">{asg.instructions}</p>

                          {existingSub ? (
                            <div className="mt-4 rounded-lg border border-slate-800 bg-[#070D1C] p-4 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-emerald-400">
                                  Status: {existingSub.status === 'graded' ? 'Graded' : 'Submitted'}
                                </span>
                                {existingSub.status === 'graded' && (
                                  <span className="font-mono-tabular font-semibold text-amber-400">
                                    Score: {existingSub.score} / {asg.maxScore}
                                  </span>
                                )}
                              </div>
                              <p className="mt-2 text-slate-300">{existingSub.submissionText}</p>
                              {existingSub.feedback && (
                                <p className="mt-2 text-slate-400">
                                  Instructor Feedback: {existingSub.feedback}
                                </p>
                              )}
                            </div>
                          ) : activeAssignmentId === asg.id ? (
                            <form
                              onSubmit={(e) => handleAssignmentSubmit(e, asg.id)}
                              className="mt-4 space-y-3 border-t border-slate-800 pt-4"
                            >
                              <textarea
                                rows={3}
                                required
                                value={submissionText}
                                onChange={(e) => setSubmissionText(e.target.value)}
                                placeholder="Summarize your work, approach, or answer..."
                                className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                              />
                              <input
                                type="url"
                                value={resourceLink}
                                onChange={(e) => setResourceLink(e.target.value)}
                                placeholder="Optional project/Drive/GitHub link (https://...)"
                                className="w-full rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="submit"
                                  disabled={submittingWork}
                                  className="cursor-pointer rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#060B16]"
                                >
                                  {submittingWork ? 'Submitting...' : 'Submit Assignment'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setActiveAssignmentId(null)}
                                  className="cursor-pointer rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300"
                                >
                                  Cancel
                                </button>
                              </div>
                            </form>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setActiveAssignmentId(asg.id)}
                              className="mt-4 cursor-pointer rounded-lg bg-[#111D38] px-4 py-2 text-xs font-semibold text-white hover:bg-amber-400 hover:text-[#060B16]"
                            >
                              Submit Work
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === 'announcements' && (
                <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
                  <h2 className="font-display text-xl font-semibold text-white">
                    Campus &amp; Portal Announcements
                  </h2>
                  <div className="mt-5 divide-y divide-slate-800">
                    {(dashboard?.announcements || []).map((ann) => (
                      <div key={ann.id} className="py-4">
                        <p className="text-xs text-amber-400">
                          {ann.authorName} · {new Date(ann.createdAt).toLocaleDateString()}
                        </p>
                        <h3 className="mt-1 font-display text-base font-semibold text-white">
                          {ann.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{ann.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'certificates' && (
                <div className="space-y-4">
                  {(dashboard?.certificates || []).length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-8 text-center">
                      <Award className="mx-auto h-10 w-10 text-slate-500" />
                      <h2 className="mt-3 font-display text-lg font-semibold text-white">
                        No Certificates Earned Yet
                      </h2>
                      <p className="mt-1 text-sm text-slate-400">
                        Complete 100% of a course&apos;s modules in your dashboard to earn your verified ET Certificate.
                      </p>
                    </div>
                  ) : (
                    dashboard!.certificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-[#0D1A36] to-[#070D1B] p-8"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div>
                            <p className="text-xs font-medium tracking-wide text-amber-400">
                              ET (Educational Training) · Anyigba, Kogi State
                            </p>
                            <h3 className="mt-2 font-display text-2xl font-bold text-white">
                              Certificate of Practical Completion
                            </h3>
                            <p className="mt-3 text-sm text-slate-300">
                              Awarded to <strong className="text-white">{cert.studentName}</strong> for successfully completing{' '}
                              <strong className="text-amber-300">{cert.courseTitle}</strong>.
                            </p>
                          </div>
                          <Award className="h-10 w-10 shrink-0 text-amber-400" />
                        </div>
                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-700/70 pt-4 text-xs text-slate-400">
                          <span>
                            Verification Code:{' '}
                            <strong className="font-mono-tabular text-white">
                              {cert.certificateCode}
                            </strong>
                          </span>
                          <span>
                            Issued {new Date(cert.issuedAt).toLocaleDateString()} · {cert.issuedBy}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="rounded-xl border border-slate-800 bg-[#0A1120] p-6 sm:p-8"
                >
                  <h2 className="font-display text-xl font-semibold text-white">
                    Student Profile
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Keep your contact information and academic profile up to date.
                  </p>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="prof-name" className="block text-xs font-medium text-slate-300">
                        Full Name
                      </label>
                      <input
                        id="prof-name"
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-email" className="block text-xs font-medium text-slate-300">
                        Email Address
                      </label>
                      <input
                        id="prof-email"
                        type="email"
                        disabled
                        value={user.email}
                        className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#070C17] px-3.5 py-2.5 text-sm text-slate-400"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-phone" className="block text-xs font-medium text-slate-300">
                        Phone Number
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        required
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="prof-qual" className="block text-xs font-medium text-slate-300">
                        Educational Qualification
                      </label>
                      <input
                        id="prof-qual"
                        type="text"
                        value={profileQual}
                        onChange={(e) => setProfileQual(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="prof-bio" className="block text-xs font-medium text-slate-300">
                        Learning Goals &amp; Bio
                      </label>
                      <textarea
                        id="prof-bio"
                        rows={3}
                        value={profileBio}
                        onChange={(e) => setProfileBio(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="mt-6 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="cursor-pointer rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#060B16] hover:bg-amber-300 disabled:opacity-60"
                    >
                      {savingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};
