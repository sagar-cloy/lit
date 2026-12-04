import React from 'react';
import { AlertTriangle, Check, Minus, X } from 'lucide-react';
import { AttendanceStatus, StandingLevel } from '../../types/attendance';

export function getStandingTextClass(level: StandingLevel): string {
  switch (level) {
    case 'good':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'satisfactory':
      return 'text-amber-700 dark:text-amber-400';
    case 'warning':
      return 'text-red-600 dark:text-red-400';
    default:
      return 'text-slate-500 dark:text-slate-400';
  }
}

export function getStandingBarClass(level: StandingLevel): string {
  switch (level) {
    case 'good':
      return 'bg-[#5B4FE8] dark:bg-indigo-400';
    case 'satisfactory':
      return 'bg-[#2563EB] dark:bg-blue-400';
    case 'warning':
      return 'bg-red-600 dark:bg-red-500';
    default:
      return 'bg-slate-300 dark:bg-slate-700';
  }
}

interface AttendanceStatusTextProps {
  status: AttendanceStatus;
}

export const AttendanceStatusText: React.FC<AttendanceStatusTextProps> = ({ status }) => {
  if (status === 'Present') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
        <Check className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />
        Present
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400 whitespace-nowrap">
      <X className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />
      Absent
    </span>
  );
};

interface StandingTextProps {
  level: StandingLevel;
  label?: string;
  compact?: boolean;
}

export const StandingText: React.FC<StandingTextProps> = ({
  level,
  label,
  compact = false,
}) => {
  const defaultLabel =
    level === 'good'
      ? 'Good'
      : level === 'satisfactory'
        ? 'Satisfactory'
        : level === 'warning'
          ? compact
            ? 'Low warning'
            : 'Low attendance warning'
          : 'No data';

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${getStandingTextClass(level)}`}
    >
      {level === 'good' && <Check className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />}
      {level === 'satisfactory' && <Minus className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />}
      {level === 'warning' && <AlertTriangle className="h-3.5 w-3.5 stroke-[2.1]" aria-hidden="true" />}
      {label ?? defaultLabel}
    </span>
  );
};
