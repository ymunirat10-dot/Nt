import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import type { Course, SiteContent } from '../types';
import { ETLogo } from './ETLogo';
import type { ActiveRoute } from './Navbar';

interface FooterProps {
  courses: Course[];
  siteContent: SiteContent;
  onNavigate: (route: ActiveRoute) => void;
  onSelectCourse: (courseId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  courses,
  siteContent,
  onNavigate,
  onSelectCourse,
}) => {
  return (
    <footer className="border-t border-slate-800 bg-[#050912] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <ETLogo />
            <p className="mt-3 text-xs font-medium tracking-wide text-amber-400">
              Learn • Develop • Succeed.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Practical digital technology, business, and career development training centre in Anyigba, Kogi State, Nigeria.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={`https://wa.me/${siteContent.whatsappNumber.replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ET WhatsApp"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#0A1120] text-xs font-semibold text-slate-300 hover:border-amber-400/60 hover:text-white"
              >
                WA
              </a>
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ET LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#0A1120] text-xs font-semibold text-slate-300 hover:border-amber-400/60 hover:text-white"
              >
                IN
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ET X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#0A1120] text-xs font-semibold text-slate-300 hover:border-amber-400/60 hover:text-white"
              >
                X
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ET Instagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#0A1120] text-xs font-semibold text-slate-300 hover:border-amber-400/60 hover:text-white"
              >
                IG
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {(
                [
                  ['Home', 'home'],
                  ['About Us', 'about'],
                  ['Courses & Training', 'courses'],
                  ['Instructors', 'instructors'],
                  ['Student Registration', 'register'],
                  ['Student Learning Portal', 'portal'],
                  ['Admin Dashboard', 'admin'],
                  ['Contact Us', 'contact'],
                ] as [string, ActiveRoute][]
              ).map(([label, route]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="cursor-pointer text-slate-400 transition-colors hover:text-amber-300"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Available Courses */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Available Courses</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {courses.slice(0, 6).map((course) => (
                <li key={course.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCourse(course.id);
                      onNavigate('register');
                    }}
                    className="cursor-pointer text-left text-slate-400 transition-colors hover:text-amber-300"
                  >
                    {course.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Contact Anyigba</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{siteContent.contactAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{siteContent.contactPhone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{siteContent.contactEmail}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Globe className="h-4 w-4 shrink-0 text-amber-400" />
                <span>{siteContent.officeHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} ET (Educational Training), Anyigba, Kogi State, Nigeria. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="cursor-pointer hover:text-slate-300"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="cursor-pointer hover:text-slate-300"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
