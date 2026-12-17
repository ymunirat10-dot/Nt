import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api, type PublicBootstrapResponse } from './lib/api';
import type { UserProfile } from './types';
import { AboutView, InstructorsView } from './components/AboutInstructorsViews';
import { AdminDashboardView } from './components/AdminDashboardView';
import { ContactView } from './components/ContactView';
import { CoursesView } from './components/CoursesView';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { LegalView } from './components/LegalViews';
import { Navbar, type ActiveRoute } from './components/Navbar';
import { RegistrationView } from './components/RegistrationView';
import { StudentPortalView } from './components/StudentPortalView';

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>('home');
  const [preselectedCourseId, setPreselectedCourseId] = useState<string | null>(null);

  // Auth held in React memory (never persisted to localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);

  // Public bootstrap data
  const [data, setData] = useState<PublicBootstrapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Google Maps Platform Quota Exceeded Banner State
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await api.getBootstrap();
      setData(res);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load ET training platform.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  const handleNavigate = (nextRoute: ActiveRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCourseForReg = (courseId: string) => {
    setPreselectedCourseId(courseId);
    handleNavigate('register');
  };

  const handleAuthSuccess = (newToken: string, newUser: UserProfile) => {
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    handleNavigate('home');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060B16] text-slate-200">
        <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
        <span className="ml-3 text-sm">Loading ET (Educational Training)...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060B16] px-4 text-center text-slate-200">
        <p className="font-display text-xl font-semibold text-white">
          Unable to Connect to ET Platform
        </p>
        <p className="mt-2 text-sm text-slate-400">{error || 'Please try again.'}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchBootstrap();
          }}
          className="mt-5 cursor-pointer rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-[#060B16]"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#060B16] text-slate-100">
      {mapsQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar activeRoute={route} onNavigate={handleNavigate} user={user} />

      <main className="flex-1">
        {route === 'home' && (
          <HomeView
            courses={data.courses}
            testimonials={data.testimonials}
            siteContent={data.siteContent}
            stats={data.stats}
            onNavigate={handleNavigate}
            onSelectCourseForReg={handleSelectCourseForReg}
          />
        )}

        {route === 'about' && (
          <AboutView siteContent={data.siteContent} onNavigate={handleNavigate} />
        )}

        {route === 'courses' && (
          <CoursesView courses={data.courses} onEnrol={handleSelectCourseForReg} />
        )}

        {route === 'instructors' && (
          <InstructorsView
            instructors={data.instructors}
            onRegister={() => handleNavigate('register')}
          />
        )}

        {route === 'register' && (
          <RegistrationView
            courses={data.courses}
            preselectedCourseId={preselectedCourseId}
            onAuthSuccess={handleAuthSuccess}
            onNavigate={handleNavigate}
          />
        )}

        {route === 'portal' && (
          <StudentPortalView
            token={token}
            user={user}
            courses={data.courses}
            onAuthSuccess={handleAuthSuccess}
            onUserUpdate={setUser}
            onLogout={handleLogout}
            onNavigate={handleNavigate}
            onRefreshPublic={fetchBootstrap}
          />
        )}

        {route === 'admin' && (
          <AdminDashboardView
            token={token}
            user={user}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            onRefreshPublic={fetchBootstrap}
          />
        )}

        {route === 'contact' && <ContactView siteContent={data.siteContent} />}

        {route === 'privacy' && <LegalView mode="privacy" onNavigate={handleNavigate} />}

        {route === 'terms' && <LegalView mode="terms" onNavigate={handleNavigate} />}
      </main>

      <Footer
        courses={data.courses}
        siteContent={data.siteContent}
        onNavigate={handleNavigate}
        onSelectCourse={setPreselectedCourseId}
      />
    </div>
  );
}
