import React from 'react';
import {
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  ClipboardCheck,
  LayoutDashboard,
  Moon,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import {
  AppModule,
  StudentProfile,
  ThemeMode,
} from '../../types/attendance';
import { Avatar } from '../ui/Avatar';

interface SidebarProps {
  activeModule: AppModule;
  onSelectModule: (module: AppModule) => void;
  profile: StudentProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  lowWarningCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: AppModule;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
  { id: 'calculator', label: 'Calculator', icon: Calculator },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  profile,
  theme,
  onToggleTheme,
  lowWarningCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (id: AppModule) => {
    onSelectModule(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#101623] border-r border-slate-200/90 dark:border-slate-800">
      {/* Brand Wordmark */}
      <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-slate-100 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="7" fill="url(#ae-brand-grad)" />
            <path
              d="M8.5 14.3L12.1 17.9L19.6 10.2"
              stroke="white"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient
                id="ae-brand-grad"
                x1="0"
                y1="0"
                x2="28"
                y2="28"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#5B4FE8" />
                <stop offset="1" stopColor="#2563EB" />
              </linearGradient>
            </defs>
          </svg>
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-900 dark:text-slate-50">
            AttendEase
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Module Links */}
      <nav
        aria-label="Primary modules"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-10 w-full items-center justify-between gap-3 rounded-lg px-3 text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-50/90 text-[#5B4FE8] dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
              }`}
            >
              <span className="inline-flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive
                      ? 'text-[#5B4FE8] dark:text-indigo-300'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.id === 'calculator' && lowWarningCount > 0 && (
                <span
                  className="font-mono text-xs font-semibold text-red-600 dark:text-red-400 tabular-nums"
                  title={`${lowWarningCount} ${
                    lowWarningCount === 1 ? 'subject' : 'subjects'
                  } below 75%`}
                >
                  {lowWarningCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Student Profile & Theme Switch */}
      <div className="shrink-0 border-t border-slate-100 dark:border-slate-800/80 p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelect('settings')}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 text-left hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-colors"
            title="Open student profile settings"
          >
            <Avatar name={profile.name} sizeClass="h-9 w-9" textClass="text-xs" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100 leading-tight">
                {profile.name}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400 leading-tight">
                {profile.university}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        {navContent}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/45 dark:bg-black/65 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
