import React, { useState } from 'react';
import {
  Briefcase,
  Cpu,
  FileSpreadsheet,
  GraduationCap,
  Megaphone,
  TrendingUp,
} from 'lucide-react';
import type { Course } from '../types';

interface CourseArtworkProps {
  course: Course;
  className?: string;
}

export const CourseArtwork: React.FC<CourseArtworkProps> = ({ course, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (course.imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#0A1428] ${className}`}>
        <img
          src={course.imageUrl}
          alt={`${course.title} practical training programme at ET Anyigba`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060B16]/85 via-[#060B16]/20 to-transparent" />
      </div>
    );
  }

  const themeConfig: Record<
    Course['visualTheme'],
    {
      gradient: string;
      accent: string;
      label: string;
      Icon: React.ComponentType<{ className?: string }>;
    }
  > = {
    fundamentals: {
      gradient: 'from-[#0D1B38] via-[#091226] to-[#060B16]',
      accent: 'text-amber-300',
      label: 'Systems & Hardware Lab',
      Icon: Cpu,
    },
    office: {
      gradient: 'from-[#0E2042] via-[#0A152C] to-[#060B16]',
      accent: 'text-amber-300',
      label: 'Enterprise Office Suite',
      Icon: FileSpreadsheet,
    },
    marketing: {
      gradient: 'from-[#121D3A] via-[#0B142A] to-[#060B16]',
      accent: 'text-amber-300',
      label: 'Digital Growth & Channels',
      Icon: Megaphone,
    },
    business: {
      gradient: 'from-[#141E36] via-[#0C1426] to-[#060B16]',
      accent: 'text-amber-300',
      label: 'Venture & Finance Lab',
      Icon: TrendingUp,
    },
    career: {
      gradient: 'from-[#0F1B33] via-[#0A1224] to-[#060B16]',
      accent: 'text-amber-300',
      label: 'Executive Career Track',
      Icon: Briefcase,
    },
    photo: {
      gradient: 'from-[#0D1B38] via-[#091226] to-[#060B16]',
      accent: 'text-amber-300',
      label: course.category,
      Icon: GraduationCap,
    },
  };

  const cfg = themeConfig[course.visualTheme] || themeConfig.photo;
  const Icon = cfg.Icon;

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-gradient-to-br ${cfg.gradient} p-5 ${className}`}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`grid-${course.id}`} width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="#D4A843"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${course.id})`} />
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono-tabular text-xs tracking-wide text-slate-300">
          {cfg.label}
        </span>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-400/25 bg-[#0B1730]/90">
          <Icon className={`h-5 w-5 ${cfg.accent}`} />
        </div>
      </div>

      <div className="relative z-10 mt-6 border-t border-slate-700/60 pt-3">
        <p className="font-display text-sm font-semibold text-white line-clamp-1">
          {course.title}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          {course.curriculumOutline.length} Core Modules · {course.duration}
        </p>
      </div>
    </div>
  );
};
