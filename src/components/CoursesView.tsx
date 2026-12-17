import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Clock, Search, X } from 'lucide-react';
import type { Course, CourseCategory, CourseLevel } from '../types';
import { CourseArtwork } from './CourseArtwork';

interface CoursesViewProps {
  courses: Course[];
  onEnrol: (courseId: string) => void;
}

const CATEGORIES: ('All' | CourseCategory)[] = [
  'All',
  'Digital Literacy',
  'Software & Coding',
  'Data & AI',
  'Design & Media',
  'Business & Career',
];

const LEVELS: ('All' | CourseLevel)[] = ['All', 'Beginner', 'Intermediate', 'Advanced', 'All Levels'];

export const CoursesView: React.FC<CoursesViewProps> = ({ courses, onEnrol }) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | CourseCategory>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | CourseLevel>('All');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCategory = categoryFilter === 'All' || course.category === categoryFilter;
      const matchesLevel = levelFilter === 'All' || course.level === levelFilter;
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.shortDescription.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q);
      return matchesCategory && matchesLevel && matchesQuery;
    });
  }, [courses, search, categoryFilter, levelFilter]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-medium tracking-wide text-amber-400">
          ET Course Catalogue · Anyigba &amp; Online
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Practical Training Programmes
        </h1>
        <p className="mt-3 text-base text-slate-300">
          Explore structured, instructor-led courses designed for university students, graduates, entrepreneurs, and working professionals.
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-8 flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#0A1120] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                categoryFilter === cat
                  ? 'bg-amber-400 text-[#060B16]'
                  : 'bg-[#0F1930] text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              aria-label="Search courses"
              className="w-full rounded-lg border border-slate-700 bg-[#060B16] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none sm:w-56"
            />
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as 'All' | CourseLevel)}
            aria-label="Filter by course level"
            className="rounded-lg border border-slate-700 bg-[#060B16] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl === 'All' ? 'All Levels Filter' : lvl}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-800 bg-[#0A1120] p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-500" />
          <p className="mt-3 font-display text-lg font-semibold text-white">
            No matching programmes found
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Try clearing your search keyword or switching the category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('All');
              setLevelFilter('All');
            }}
            className="mt-4 cursor-pointer rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#060B16]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <article
              key={course.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#0A1120] transition-colors duration-150 hover:border-slate-700"
            >
              <CourseArtwork course={course} className="h-44 w-full shrink-0" />
              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{course.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{course.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{course.duration}</span>
                </div>
                <h2 className="mt-2 font-display text-xl font-semibold text-white">
                  {course.title}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300">
                  {course.shortDescription}
                </p>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-amber-400" />
                    {course.format}
                  </span>
                  <span className="font-mono-tabular font-semibold text-amber-400">
                    {course.tuition}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={() => onEnrol(course.id)}
                    className="flex-1 cursor-pointer rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#060B16] transition-colors hover:bg-amber-300"
                  >
                    Enrol Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCourse(course)}
                    className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
                  >
                    Syllabus
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Syllabus Modal */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="syllabus-title"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#0A1120] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-amber-400">
                  {selectedCourse.category} · {selectedCourse.level}
                </p>
                <h3 id="syllabus-title" className="mt-1 font-display text-2xl font-bold text-white">
                  {selectedCourse.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:text-white"
                aria-label="Close syllabus modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {selectedCourse.shortDescription}
            </p>

            <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-[#070D1C] p-4 text-xs">
              <div>
                <p className="text-slate-400">Duration</p>
                <p className="mt-1 font-semibold text-white">{selectedCourse.duration}</p>
              </div>
              <div>
                <p className="text-slate-400">Format</p>
                <p className="mt-1 font-semibold text-white">{selectedCourse.format}</p>
              </div>
              <div>
                <p className="text-slate-400">Tuition</p>
                <p className="mt-1 font-mono-tabular font-semibold text-amber-400">
                  {selectedCourse.tuition}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="font-display text-sm font-semibold text-white">
                Curriculum Outline
              </h4>
              <ul className="mt-3 space-y-2.5">
                {selectedCourse.curriculumOutline.map((mod, idx) => (
                  <li key={mod} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      Module {idx + 1}: {mod}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-5">
              <p className="text-xs text-slate-400">
                Lead Mentor: <span className="text-slate-200">{selectedCourse.instructorName}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  const id = selectedCourse.id;
                  setSelectedCourse(null);
                  onEnrol(id);
                }}
                className="cursor-pointer rounded-lg bg-amber-400 px-5 py-2.5 text-xs font-semibold text-[#060B16] hover:bg-amber-300"
              >
                Register for This Course
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
