import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import type { Course, Registration, TrainingFormat, UserProfile } from '../types';
import type { ActiveRoute } from './Navbar';

interface RegistrationViewProps {
  courses: Course[];
  preselectedCourseId: string | null;
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onNavigate: (route: ActiveRoute) => void;
}

const FORMATS: TrainingFormat[] = ['In-Person (Anyigba)', 'Live Online', 'Hybrid'];

export const RegistrationView: React.FC<RegistrationViewProps> = ({
  courses,
  preselectedCourseId,
  onAuthSuccess,
  onNavigate,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [courseId, setCourseId] = useState(preselectedCourseId || courses[0]?.id || '');
  const [preferredFormat, setPreferredFormat] = useState<TrainingFormat>('In-Person (Anyigba)');
  const [qualification, setQualification] = useState('');
  const [message, setMessage] = useState('');
  const [createPortalAccount, setCreatePortalAccount] = useState(true);
  const [password, setPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<Registration | null>(null);
  const [createdPortal, setCreatedPortal] = useState(false);

  useEffect(() => {
    if (preselectedCourseId) {
      setCourseId(preselectedCourseId);
    } else if (!courseId && courses[0]) {
      setCourseId(courses[0].id);
    }
  }, [preselectedCourseId, courses, courseId]);

  const validate = (): string | null => {
    if (fullName.trim().length < 2) return 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (phone.trim().length < 7) {
      return 'Please enter a valid Nigerian or international phone number.';
    }
    if (!courseId) return 'Please select a training programme.';
    if (createPortalAccount && password.length < 8) {
      return 'Portal password must be at least 8 characters long.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setSubmitting(true);
    try {
      const result = await api.submitRegistration({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        gender: gender || undefined,
        courseId,
        preferredFormat,
        qualification: qualification.trim() || undefined,
        message: message.trim() || undefined,
        createPortalAccount,
        password: createPortalAccount ? password : undefined,
      });

      setSubmittedRecord(result.registration);
      if (result.token && result.user) {
        onAuthSuccess(result.token, result.user);
        setCreatedPortal(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit registration.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="rounded-2xl border border-emerald-500/30 bg-[#0A1120] p-8 sm:p-10">
          <div className="flex items-center gap-3 text-emerald-400">
            <CheckCircle2 className="h-8 w-8 shrink-0" />
            <div>
              <p className="text-xs font-medium tracking-wide">Registration Confirmed</p>
              <h1 className="font-display text-2xl font-bold text-white">
                Welcome to ET (Educational Training)
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Thank you, <span className="font-semibold text-white">{submittedRecord.fullName}</span>. Your registration for{' '}
            <span className="font-semibold text-amber-400">{submittedRecord.courseTitle}</span> ({submittedRecord.preferredFormat}) has been recorded with reference ID{' '}
            <span className="font-mono-tabular text-white">{submittedRecord.id}</span>.
          </p>

          <div className="mt-6 grid gap-3 rounded-xl border border-slate-800 bg-[#060B16] p-5 text-xs sm:grid-cols-2">
            <div>
              <span className="text-slate-400">Email Address</span>
              <p className="mt-1 font-medium text-white">{submittedRecord.email}</p>
            </div>
            <div>
              <span className="text-slate-400">Phone Number</span>
              <p className="mt-1 font-medium text-white">{submittedRecord.phone}</p>
            </div>
            <div>
              <span className="text-slate-400">Selected Programme</span>
              <p className="mt-1 font-medium text-white">{submittedRecord.courseTitle}</p>
            </div>
            <div>
              <span className="text-slate-400">Registration Status</span>
              <p className="mt-1 font-medium capitalize text-emerald-400">
                {submittedRecord.status}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            {createdPortal ? (
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="cursor-pointer rounded-lg bg-amber-400 px-6 py-2.5 text-sm font-semibold text-[#060B16] hover:bg-amber-300"
              >
                Open Student Learning Portal
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="cursor-pointer rounded-lg bg-amber-400 px-6 py-2.5 text-sm font-semibold text-[#060B16] hover:bg-amber-300"
              >
                Sign In to Student Portal
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSubmittedRecord(null);
                setCreatedPortal(false);
                setMessage('');
                setPassword('');
              }}
              className="cursor-pointer rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-white hover:border-slate-500"
            >
              Register Another Learner
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="text-xs font-medium tracking-wide text-amber-400">
            Student Admissions · Anyigba
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
            Programme Registration
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Complete this form to reserve your seat in our upcoming Anyigba or online cohort. Optionally activate your Student Learning Portal account immediately.
          </p>

          <div className="mt-8 space-y-4 rounded-xl border border-slate-800 bg-[#0A1120] p-5 text-xs text-slate-300">
            <div>
              <p className="font-semibold text-white">01. Instant Confirmation</p>
              <p className="mt-1 text-slate-400">Receive your official admission reference immediately.</p>
            </div>
            <div className="border-t border-slate-800 pt-4">
              <p className="font-semibold text-white">02. Portal &amp; Course Materials</p>
              <p className="mt-1 text-slate-400">Access study handbooks, assignments, and progress tracking.</p>
            </div>
            <div className="border-t border-slate-800 pt-4">
              <p className="font-semibold text-white">03. Advisor Follow-Up</p>
              <p className="mt-1 text-slate-400">Our Anyigba admissions desk confirms your cohort timetable.</p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-slate-800 bg-[#0A1120] p-6 sm:p-8 lg:col-span-8"
        >
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/40 p-3.5 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-medium text-slate-300">
                Full Name *
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Amina Abdullahi"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-medium text-slate-300">
                Email Address *
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-medium text-slate-300">
                Phone Number *
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+234 803 000 0000"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-gender" className="block text-xs font-medium text-slate-300">
                Gender (Optional)
              </label>
              <select
                id="reg-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="">Prefer not to say</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </div>

            <div>
              <label htmlFor="reg-course" className="block text-xs font-medium text-slate-300">
                Course Selection *
              </label>
              <select
                id="reg-course"
                required
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.duration} · {c.tuition})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-format" className="block text-xs font-medium text-slate-300">
                Preferred Learning Format *
              </label>
              <select
                id="reg-format"
                required
                value={preferredFormat}
                onChange={(e) => setPreferredFormat(e.target.value as TrainingFormat)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                {FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="reg-qual" className="block text-xs font-medium text-slate-300">
                Educational Qualification (Optional)
              </label>
              <input
                id="reg-qual"
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="e.g. Undergraduate (PAAU), B.Sc., HND, SSCE, NYSC"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="reg-msg" className="block text-xs font-medium text-slate-300">
                Message or Additional Information
              </label>
              <textarea
                id="reg-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us your preferred session time or learning goals..."
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-slate-800 bg-[#070D1C] p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={createPortalAccount}
                onChange={(e) => setCreatePortalAccount(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-[#060B16] text-amber-400 focus:ring-amber-400"
              />
              <span className="text-xs leading-relaxed text-slate-300">
                <strong className="block text-white">
                  Activate my Student Learning Portal account immediately
                </strong>
                Access course materials, track progress, submit assignments, and view announcements right after registering.
              </span>
            </label>

            {createPortalAccount && (
              <div className="mt-4">
                <label htmlFor="reg-password" className="block text-xs font-medium text-slate-300">
                  Create Portal Password (min. 8 characters) *
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required={createPortalAccount}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter a secure password"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060B16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-[#060B16] transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? 'Submitting Registration...' : 'Complete Registration'}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
