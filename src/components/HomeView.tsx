import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, MapPin } from 'lucide-react';
import type { Course, SiteContent, Testimonial } from '../types';
import { CourseArtwork } from './CourseArtwork';
import type { ActiveRoute } from './Navbar';

interface HomeViewProps {
  courses: Course[];
  testimonials: Testimonial[];
  siteContent: SiteContent;
  stats: { totalCourses: number; totalEnrollments: number; totalInstructors: number };
  onNavigate: (route: ActiveRoute) => void;
  onSelectCourseForReg: (courseId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  courses,
  testimonials,
  siteContent,
  stats,
  onNavigate,
  onSelectCourseForReg,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const featuredCourses = courses.filter((c) => c.featured).slice(0, 6);

  const whyChoosePoints = [
    {
      num: '01.',
      title: 'Hands-On Lab Instruction in Anyigba',
      body: 'Every programme is taught through guided practical sessions, real software tools, and mentor feedback rather than passive slide reading.',
    },
    {
      num: '02.',
      title: 'Curriculum Built for Nigerian Employers & Ventures',
      body: 'Training tracks reflect real expectations across corporate offices, tech teams, public agencies, and growing local businesses.',
    },
    {
      num: '03.',
      title: 'Integrated Digital Learning Portal',
      body: 'Students access course manuals, datasets, assignments, announcements, and verifiable certificates directly inside their ET portal.',
    },
    {
      num: '04.',
      title: 'Flexible In-Person & Hybrid Schedules',
      body: 'Morning, afternoon, and weekend cohorts allow university students, NYSC members, and working professionals to upskill smoothly.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-800/80 bg-[#060B16] py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-amber-400">
                Anyigba, Kogi State, Nigeria · Learn • Develop • Succeed
              </p>
              <h1
                className="mt-4 font-display font-bold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', lineHeight: 1.08, textWrap: 'balance' }}
              >
                {siteContent.heroHeadline}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
                {siteContent.heroSubtext}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-[#060B16] transition-colors duration-150 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-[#0B1428] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:border-amber-400/60 hover:bg-[#101C36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <span>Register Now</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[320px] overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1428]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_et_campus_1797504541168.jpg"
                    alt="Students learning practical technology and digital skills at ET Educational Training in Anyigba"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover lg:min-h-[430px]"
                  />
                ) : (
                  <div className="flex h-full min-h-[360px] flex-col items-center justify-center bg-gradient-to-br from-[#0E1E3F] to-[#060B16] p-8 text-center">
                    <BookOpen className="h-12 w-12 text-amber-400" />
                    <p className="mt-4 font-display text-xl font-semibold text-white">
                      ET Anyigba Training Studios
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-slate-300">
                      Instructor-led digital labs and executive classrooms in Kogi State.
                    </p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B16]/85 via-[#060B16]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="text-xs font-medium text-amber-300">
                    Practical Cohort Training · Anyigba Campus &amp; Online
                  </p>
                  <p className="mt-1 text-sm text-slate-100">
                    Structured mentorship for university students, graduates, and entrepreneurs.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column KPI Strip Below Hero */}
          <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-800 bg-slate-800 lg:grid-cols-4">
            <div className="bg-[#0A1120] p-5">
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {stats.totalCourses}
              </p>
              <p className="mt-1 text-xs text-slate-400">Accredited Skill Programmes</p>
            </div>
            <div className="bg-[#0A1120] p-5">
              <p className="font-mono-tabular text-2xl font-semibold text-amber-400">
                {stats.totalEnrollments}+
              </p>
              <p className="mt-1 text-xs text-slate-400">Active &amp; Alumni Enrolments</p>
            </div>
            <div className="bg-[#0A1120] p-5">
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                {stats.totalInstructors}
              </p>
              <p className="mt-1 text-xs text-slate-400">Practitioner Faculty Mentors</p>
            </div>
            <div className="bg-[#0A1120] p-5">
              <p className="font-mono-tabular text-2xl font-semibold text-white">
                3 Tracks
              </p>
              <p className="mt-1 text-xs text-slate-400">In-Person · Online · Hybrid</p>
            </div>
          </div>
        </div>
      </section>

      {/* Brief Introduction to ET */}
      <section className="border-b border-slate-800/80 bg-[#080F1E] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wide text-amber-400">
                About Educational Training (ET)
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                Building Practical Capability Across Kogi State
              </h2>
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-300">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
                <span>Anyigba, Kogi State, Nigeria</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-amber-400 hover:text-amber-300"
              >
                <span>Read Our Mission &amp; Vision</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-6 lg:col-span-7">
              <p className="text-base leading-relaxed text-slate-300">
                {siteContent.aboutSummary}
              </p>
              <div className="grid gap-6 border-t border-slate-800 pt-6 sm:grid-cols-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-white">Our Mission</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {siteContent.mission}
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-white">Our Vision</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {siteContent.vision}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="border-b border-slate-800/80 bg-[#060B16] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-wide text-amber-400">
                Featured Programmes
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                Industry-Relevant Courses Designed for Practice
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap text-sm font-semibold text-amber-400 hover:text-amber-300"
            >
              <span>Browse All {courses.length} Courses</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <article
                key={course.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#0A1120] transition-colors duration-150 hover:border-slate-700"
              >
                <CourseArtwork course={course} className="h-48 w-full shrink-0" />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{course.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.format}</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-xl font-semibold text-white">
                    {course.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300">
                    {course.shortDescription}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-800/90 pt-4">
                    <span className="font-mono-tabular text-sm font-semibold text-amber-400">
                      {course.tuition}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCourseForReg(course.id);
                        onNavigate('register');
                      }}
                      className="cursor-pointer rounded-lg bg-[#111D38] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-400 hover:text-[#060B16]"
                    >
                      Enrol Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose ET + Adjacent Student Testimonials */}
      <section className="border-b border-slate-800/80 bg-[#080F1E] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-amber-400">
              The ET Advantage
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
              Why Learners Across Kogi State Choose ET
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {whyChoosePoints.map((pt) => (
              <div
                key={pt.num}
                className="rounded-xl border border-slate-800 bg-[#0A1120] p-6"
              >
                <p className="font-mono-tabular text-sm font-medium text-amber-400">
                  {pt.num}
                </p>
                <h3 className="mt-2 font-display text-lg font-semibold text-white">
                  {pt.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{pt.body}</p>
              </div>
            ))}
          </div>

          {/* Student Testimonials Adjacent to Proof */}
          <div className="mt-16 border-t border-slate-800 pt-14">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium tracking-wide text-amber-400">
                  Graduate Outcomes
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white">
                  Verified Stories From ET Alumni
                </h2>
              </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0A1120] p-6"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-amber-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{t.outcome}</span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate-200">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>
                  <footer className="mt-6 border-t border-slate-800/80 pt-4">
                    <p className="font-display text-sm font-semibold text-white">{t.name}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {t.role} · {t.organization}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Graduate: {t.courseTitle}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final Registration & Contact CTA */}
      <section className="bg-[#060B16] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0D1935] to-[#081022] p-8 lg:flex-row lg:items-center lg:p-12">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-amber-400">
                Admissions Open · Anyigba, Kogi State
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                Ready to Start Your Next Training Cohort?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Reserve your seat in under two minutes or speak directly with our Anyigba admissions advisors to choose the best schedule for your career goals.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="cursor-pointer whitespace-nowrap rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-[#060B16] transition-colors hover:bg-amber-300"
              >
                Register for a Programme
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="cursor-pointer whitespace-nowrap rounded-lg border border-slate-700 bg-[#0A1120] px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-slate-500"
              >
                Contact Admissions
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
