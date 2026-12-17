import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { UserProfile } from '../types';
import { ETLogo } from './ETLogo';

export type ActiveRoute =
  | 'home'
  | 'about'
  | 'courses'
  | 'register'
  | 'portal'
  | 'instructors'
  | 'contact'
  | 'admin'
  | 'privacy'
  | 'terms';

interface NavbarProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  user: UserProfile | null;
}

export const Navbar: React.FC<NavbarProps> = ({ activeRoute, onNavigate, user }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: { label: string; route: ActiveRoute }[] = [
    { label: 'Courses', route: 'courses' },
    { label: 'About', route: 'about' },
    { label: 'Instructors', route: 'instructors' },
    { label: 'Register', route: 'register' },
    { label: 'Contact', route: 'contact' },
  ];

  const handleNav = (route: ActiveRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const primaryLabel = user
    ? user.role === 'admin'
      ? 'Admin Console'
      : 'Student Portal'
    : 'Student Portal';

  const primaryTarget: ActiveRoute = user?.role === 'admin' ? 'admin' : 'portal';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060B16]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          aria-label="Go to ET Educational Training homepage"
        >
          <ETLogo />
        </button>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {navLinks.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isActive
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(primaryTarget)}
            className="hidden cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-[#060B16] transition-colors duration-150 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 md:inline-flex"
          >
            {primaryLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 text-slate-200 hover:bg-slate-800/70 md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800 bg-[#081022] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                activeRoute === 'home' ? 'bg-slate-800/80 text-white' : 'text-slate-300'
              }`}
            >
              Home
            </button>
            {navLinks.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                  activeRoute === item.route ? 'bg-slate-800/80 text-white' : 'text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('portal')}
              className="mt-2 rounded-lg bg-amber-400 px-4 py-2.5 text-center text-sm font-semibold text-[#060B16]"
            >
              Student Portal
            </button>
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="mt-1 rounded-lg border border-slate-700 px-4 py-2.5 text-center text-sm font-medium text-white"
              >
                Admin Console
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
