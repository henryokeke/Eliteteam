import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Faithful vector mark of the official Elite Team monogram:
 * power-circle base, vertical stem rising into an 8-point starburst,
 * integrated classical serif "E", and optional "ELITE" wordmark.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        width={compact ? 30 : 38}
        height={compact ? 30 : 38}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* 8-point starburst above power stem */}
        <path
          d="M25 2L26.9 9.1L33 6L28.9 11.4L36 13L28.9 14.6L33 20L26.9 16.9L25 24L23.1 16.9L17 20L21.1 14.6L14 13L21.1 11.4L17 6L23.1 9.1L25 2Z"
          fill="#FFFFFF"
        />
        {/* Vertical power stem */}
        <rect x="23" y="21" width="4" height="20" rx="2" fill="#FFFFFF" />
        {/* Power circle arc forming lower-left bowl */}
        <path
          d="M17.2 27.6C12.9 30.3 10.2 35.1 10.2 40.5C10.2 49 17.1 55.8 25.5 55.8C32.4 55.8 38.2 51.2 40.1 44.9"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Stylized serif E integrated on the right */}
        <path
          d="M34 15H54L52.6 24H50.2C49.7 20.1 48.1 18.6 43.8 18.6H35.5L34 15ZM34 31.8H46.8C48.5 31.8 49.6 30.2 49.9 27.6H52.2V39.8H49.9C49.6 37.2 48.5 35.6 46.8 35.6H36.6L34 31.8ZM30.8 53.5L35 50.8C36.6 52.3 39.2 52.8 44 52.8C49.4 52.8 52.2 50.9 54.4 44.6H56.9L54.1 56.2H30.8V53.5Z"
          fill="#FFFFFF"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-semibold tracking-tight text-white whitespace-nowrap ${
            compact ? 'text-lg' : 'text-xl'
          }`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Elite Team
        </span>
        {!compact && (
          <span className="text-[10px] tracking-[0.26em] text-cyan-300/80 mt-0.5 uppercase whitespace-nowrap">
            ELITE
          </span>
        )}
      </span>
    </span>
  );
};
