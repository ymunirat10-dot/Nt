import React, { useState } from 'react';
import { Award, Compass, Layers, MapPin, ShieldCheck, Target } from 'lucide-react';
import type { Instructor, SiteContent } from '../types';
import type { ActiveRoute } from './Navbar';

interface AboutViewProps {
  siteContent: SiteContent;
  onNavigate: (route: ActiveRoute) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ siteContent, onNavigate }) => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-medium tracking-wide text-amber-400">
          About Us · Anyigba, Kogi State, Nigeria
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          ET (Educational Training): Learn • Develop • Succeed
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-300">
          {siteContent.aboutSummary}
        </p>
      </div>

      {/* Who We Are + Campus Location */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6 sm:p-8 lg:col-span-7">
          <h2 className="font-display text-xl font-semibold text-white">Who We Are</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Located in the academic heart of Anyigba, Kogi State, ET serves students, graduates, entrepreneurs, civil servants, and emerging professionals who need verifiable digital and business competence.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Rather than relying on passive lectures, every ET cohort works through supervised computer labs, structured datasets, real portfolio projects, and continuous mentor feedback.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6 sm:p-8 lg:col-span-5">
          <div className="flex items-center gap-2 text-amber-400">
            <MapPin className="h-5 w-5" />
            <h2 className="font-display text-xl font-semibold text-white">Our Training Centre</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {siteContent.contactAddress}
          </p>
          <p className="mt-2 text-xs text-slate-400">{siteContent.officeHours}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="cursor-pointer rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#060B16] hover:bg-amber-300"
            >
              Explore Programmes
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="cursor-pointer rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-white hover:border-slate-500"
            >
              Visit or Contact Us
            </button>
          </div>
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-amber-400">
            <Target className="h-5 w-5" />
            <h2 className="font-display text-xl font-semibold text-white">Our Mission</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{siteContent.mission}</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0A1120] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-amber-400">
            <Compass className="h-5 w-5" />
            <h2 className="font-display text-xl font-semibold text-white">Our Vision</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{siteContent.vision}</p>
        </div>
      </div>

      {/* Core Values */}
      <div className="mt-12">
        <h2 className="font-display text-2xl font-bold text-white">Our Core Values</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {siteContent.coreValues.map((val, idx) => (
            <div key={val.title} className="rounded-xl border border-slate-800 bg-[#0A1120] p-6">
              <p className="font-mono-tabular text-xs font-medium text-amber-400">
                0{idx + 1}.
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-white">{val.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{val.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Practical Education Commitment */}
      <div className="mt-12 rounded-2xl border border-slate-800 bg-[#091225] p-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <Layers className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Project-Based Assessments
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Learners graduate with completed dashboards, web applications, design portfolios, and business plans.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Small-Cohort Mentorship
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Dedicated instructors track individual learning progress and grade practical submissions personally.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Award className="mt-1 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Verified Certification
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Every graduate receives a uniquely coded ET certificate redeemable inside the Student Learning Portal.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface InstructorsViewProps {
  instructors: Instructor[];
  onRegister: () => void;
}

export const InstructorsView: React.FC<InstructorsViewProps> = ({ instructors, onRegister }) => {
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-amber-400">
            Faculty &amp; Mentors
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Learn Directly From Industry Practitioners
          </h1>
          <p className="mt-3 text-base text-slate-300">
            Our instructors combine academic rigour with active software engineering, data science, creative design, and business advisory experience across Nigeria.
          </p>
        </div>
        <button
          type="button"
          onClick={onRegister}
          className="cursor-pointer whitespace-nowrap rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#060B16] hover:bg-amber-300"
        >
          Train With Our Faculty
        </button>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {instructors.map((inst) => {
          const showPhoto = Boolean(inst.avatarUrl) && !failedAvatars[inst.id];
          return (
            <article
              key={inst.id}
              className="flex flex-col gap-5 rounded-xl border border-slate-800 bg-[#0A1120] p-6 sm:flex-row"
            >
              <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-700 bg-[#0E1B36]">
                {showPhoto ? (
                  <img
                    src={inst.avatarUrl}
                    alt={`${inst.name}, ${inst.roleTitle} at ET Educational Training`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedAvatars((prev) => ({ ...prev, [inst.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#122449] to-[#070E1F]">
                    <span className="font-display text-2xl font-bold text-amber-400">
                      {inst.initials}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1">
                <p className="text-xs font-medium text-amber-400">
                  {inst.yearsExperience} Years Experience
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-white">
                  {inst.name}
                </h2>
                <p className="text-sm font-medium text-slate-300">{inst.roleTitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{inst.bio}</p>
                <p className="mt-4 border-t border-slate-800 pt-3 text-xs text-slate-300">
                  <span className="text-slate-500">Expertise: </span>
                  {inst.expertise.join(' · ')}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
