import React from 'react';
import type { ActiveRoute } from './Navbar';

interface LegalViewProps {
  mode: 'privacy' | 'terms';
  onNavigate: (route: ActiveRoute) => void;
}

export const LegalView: React.FC<LegalViewProps> = ({ mode, onNavigate }) => {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="rounded-2xl border border-slate-800 bg-[#0A1120] p-8 sm:p-10">
        <p className="text-xs font-medium tracking-wide text-amber-400">
          ET (Educational Training) · Anyigba, Kogi State, Nigeria
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">
          {mode === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>

        {mode === 'privacy' ? (
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-300">
            <p>
              ET (Educational Training) respects the privacy of all prospective applicants, enrolled learners, and faculty members in Anyigba, Kogi State, and across Nigeria.
            </p>
            <p>
              Information submitted through our registration, student portal, and contact forms—including full names, email addresses, phone numbers, academic qualifications, and course submissions—is used strictly for admissions processing, academic instruction, and certificate verification.
            </p>
            <p>
              We do not sell or lease learner contact records to third parties. Passwords are stored using salted cryptographic hashing, and portal sessions are protected by verified access tokens.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-300">
            <p>
              Enrolment in ET (Educational Training) programmes requires accurate registration details, adherence to cohort schedules, and respectful conduct within our Anyigba classrooms and digital portal.
            </p>
            <p>
              Course materials, workbooks, and datasets distributed through the Student Learning Portal are licensed exclusively for enrolled students&apos; personal educational use.
            </p>
            <p>
              Completion certificates are awarded upon finishing all required curriculum modules and passing practical assessments set by ET instructors.
            </p>
          </div>
        )}

        <div className="mt-8 border-t border-slate-800 pt-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="cursor-pointer rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-[#060B16]"
          >
            Return to Homepage
          </button>
        </div>
      </div>
    </section>
  );
};
