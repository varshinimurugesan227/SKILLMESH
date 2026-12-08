import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Crown,
  Home,
  LogOut,
  Map,
  Network,
  UserCircle,
  Users,
  Wrench,
} from 'lucide-react';
import { CareerRole, StudentProfile } from '../../types/skillmesh';

export type AppPageId =
  | 'home'
  | 'career-path'
  | 'learning-hub'
  | 'community'
  | 'profile'
  | 'membership'
  | 'admin';

const PRIMARY_NAV: {
  id: 'home' | 'career-path' | 'learning-hub' | 'community';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'career-path', label: 'My Career Path', icon: Map },
  { id: 'learning-hub', label: 'Learning Hub', icon: BookOpen },
  { id: 'community', label: 'Skill Community', icon: Users },
];

interface AppShellProps {
  activePage: AppPageId;
  onNavigate: (page: AppPageId) => void;
  student: StudentProfile;
  targetRole: CareerRole;
  compatibilityPct: number;
  onLogout: () => void;
  children: React.ReactNode;
}

export function AppShell({
  activePage,
  onNavigate,
  student,
  targetRole,
  compatibilityPct,
  onLogout,
  children,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = student.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const handleNav = (id: AppPageId) => {
    onNavigate(id);
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F6FB] text-[#1A1625] flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[#E7E2F3] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-6 px-4 py-3 sm:px-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[#6D4AFF] rounded-lg"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D4AFF] text-white">
              <Network className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[#1A1625]">
              SKILLMESH
            </span>
          </button>

          {/* Zone 2: 4 Primary Student Navigation Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-2 lg:gap-6"
          >
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#F3EEFF] text-[#4C1D95] font-semibold'
                      : 'text-[#524A6B] hover:bg-[#FAF9FD] hover:text-[#1A1625]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-[#6D4AFF]' : 'text-[#7E7699]'}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact Profile Menu */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              className="flex items-center gap-2.5 rounded-xl border border-[#E6E1F2] bg-[#FAF9FD] px-2.5 py-1.5 text-left transition-colors hover:border-[#C7BAE8] hover:bg-[#F3EEFF] whitespace-nowrap shrink-0"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6D4AFF] font-display text-xs font-bold text-white">
                {initials || 'ST'}
              </span>
              <span className="hidden sm:block text-xs font-semibold text-[#1A1625] max-w-[110px] truncate">
                {student.fullName.split(' ')[0]}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#6D4AFF]">
                {student.membershipPlan}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#6B6482]" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#E6E1F2] bg-white p-2 shadow-lg z-50">
                <div className="border-b border-[#EFEBF7] px-3 py-2.5">
                  <div className="text-sm font-semibold text-[#1A1625] truncate">
                    {student.fullName}
                  </div>
                  <div className="text-xs text-[#6B6482] truncate">{student.email}</div>
                  <div className="mt-1.5 text-[11px] text-[#524A6B] truncate">
                    Goal: <span className="font-semibold text-[#1A1625]">{targetRole.title}</span>{' '}
                    · <span className="font-mono font-semibold text-[#059669]">{compatibilityPct}%</span>
                  </div>
                </div>

                <div className="py-1.5 space-y-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handleNav('profile')}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition-colors ${
                      activePage === 'profile'
                        ? 'bg-[#F3EEFF] text-[#4C1D95]'
                        : 'text-[#433C59] hover:bg-[#FAF9FD]'
                    }`}
                  >
                    <UserCircle className="h-4 w-4 text-[#6D4AFF]" />
                    <span>Profile & Skill Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNav('membership')}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 font-medium transition-colors ${
                      activePage === 'membership'
                        ? 'bg-[#F3EEFF] text-[#4C1D95]'
                        : 'text-[#433C59] hover:bg-[#FAF9FD]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Crown className="h-4 w-4 text-[#6D4AFF]" />
                      <span>Membership Plan</span>
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#6D4AFF]">
                      {student.membershipPlan}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNav('admin')}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition-colors ${
                      activePage === 'admin'
                        ? 'bg-[#F3EEFF] text-[#4C1D95]'
                        : 'text-[#433C59] hover:bg-[#FAF9FD]'
                    }`}
                  >
                    <Wrench className="h-4 w-4 text-[#6B6482]" />
                    <span>Admin Career & Skill DB</span>
                  </button>
                </div>

                <div className="border-t border-[#EFEBF7] pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#9D174D] hover:bg-[#FDF2F8]"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile 4-Tab Bar */}
        <nav
          aria-label="Mobile navigation"
          className="flex md:hidden items-center justify-around border-t border-[#EFEBF7] bg-white px-2 py-1.5"
        >
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  isActive ? 'bg-[#F3EEFF] text-[#4C1D95] font-semibold' : 'text-[#5E5676]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
        {children}
      </main>
    </div>
  );
}
