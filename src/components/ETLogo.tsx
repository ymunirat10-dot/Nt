import React from 'react';

interface ETLogoProps {
  compact?: boolean;
}

export const ETLogo: React.FC<ETLogoProps> = ({ compact = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="8"
          fill="#0B1730"
          stroke="#D4A843"
          strokeWidth="1.5"
        />
        <path
          d="M9.5 12H18.5M9.5 18H16.5M9.5 24H18.5M9.5 12V24"
          stroke="#F8FAFC"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M20.5 12H27.5M24 12V24"
          stroke="#E5B84B"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight text-white">
        {compact ? 'ET' : 'ET Educational Training'}
      </span>
    </span>
  );
};
