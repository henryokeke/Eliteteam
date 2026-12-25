import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const PRIMARY_NAV = [
  { label: 'About Us', path: '/about' },
  { label: 'Our Team', path: '/team' },
  { label: 'Projects', path: '/projects' },
  { label: 'Initiatives', path: '/initiatives' },
] as const;

export const MORE_NAV = [
  { label: 'Resources', path: '/resources' },
  { label: 'Our Impact', path: '/impact' },
  { label: 'News & Updates', path: '/news' },
  { label: 'Events', path: '/events' },
  { label: 'Contact Us', path: '/contact' },
] as const;

export const ALL_PUBLIC_NAV = [
  { label: 'Home', path: '/' },
  ...PRIMARY_NAV,
  ...MORE_NAV,
  { label: 'Join Us', path: '/join' },
] as const;

interface SiteHeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ currentPath, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navigate = (path: string) => {
    setMobileOpen(false);
    setMoreOpen(false);
    onNavigate(path);
  };

  const isMoreActive = MORE_NAV.some((item) => item.path === currentPath);

  return (
    <header className="glass-header sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[68px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark + logo */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-left focus-visible:outline-cyan-400 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Elite Team Home"
        >
          <BrandLogo compact />
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-300"
          aria-label="Primary navigation"
        >
          {PRIMARY_NAV.map((item) => {
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b cursor-pointer ${
                  active
                    ? 'text-white border-cyan-400'
                    : 'border-transparent hover:text-white hover:border-slate-500'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 transition-colors border-b cursor-pointer ${
                isMoreActive
                  ? 'text-white border-cyan-400'
                  : 'border-transparent hover:text-white hover:border-slate-500'
              }`}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
            >
              More
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  moreOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {moreOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-3 w-48 rounded-lg bg-[#0b1329] border border-slate-700/60 shadow-2xl py-1.5 z-50"
              >
                {MORE_NAV.map((item) => {
                  const active = currentPath === item.path;
                  return (
                    <button
                      key={item.path}
                      role="menuitem"
                      type="button"
                      onClick={() => navigate(item.path)}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors cursor-pointer ${
                        active
                          ? 'text-cyan-300 bg-blue-500/10'
                          : 'text-slate-200 hover:bg-slate-800/80 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Primary action + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/join')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Join Us
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-200 hover:bg-slate-800/70 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-800/80 bg-[#050914] px-5 py-4">
          <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1" aria-label="Mobile navigation">
            {ALL_PUBLIC_NAV.map((item) => {
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600/20 text-cyan-300'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
