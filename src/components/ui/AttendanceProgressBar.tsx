import React from 'react';
import { StandingLevel } from '../../types/attendance';
import { getStandingBarClass } from './StatusText';

interface AttendanceProgressBarProps {
  percentage: number;
  standing: StandingLevel;
  heightClass?: string;
  showThresholdTick?: boolean;
  label?: string;
}

export const AttendanceProgressBar: React.FC<AttendanceProgressBarProps> = ({
  percentage,
  standing,
  heightClass = 'h-2',
  showThresholdTick = true,
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));

  return (
    <div
      className={`relative w-full overflow-visible rounded-full bg-slate-100 dark:bg-slate-800 ${heightClass}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped * 10) / 10}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? `Attendance ${clamped.toFixed(1)}%`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 ease-out ${getStandingBarClass(standing)}`}
        style={{ width: `${clamped}%` }}
      />
      {showThresholdTick && (
        <span
          className="pointer-events-none absolute -top-0.5 -bottom-0.5 w-[1.5px] bg-slate-400/90 dark:bg-slate-500"
          style={{ left: '75%' }}
          title="75% minimum university threshold"
          aria-hidden="true"
        />
      )}
    </div>
  );
};
