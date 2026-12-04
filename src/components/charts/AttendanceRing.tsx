import React from 'react';
import { StandingLevel } from '../../types/attendance';

interface AttendanceRingProps {
  percentage: number;
  standing: StandingLevel;
  size?: number;
  strokeWidth?: number;
  conducted: number;
}

export const AttendanceRing: React.FC<AttendanceRingProps> = ({
  percentage,
  standing,
  size = 152,
  strokeWidth = 12,
  conducted,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    standing === 'good'
      ? '#5B4FE8'
      : standing === 'satisfactory'
        ? '#2563EB'
        : standing === 'warning'
          ? '#DC2626'
          : '#94A3B8';

  // Position of the 75% threshold tick on the circumference (starting from 12 o'clock)
  const thresholdAngleRad = (0.75 * 2 * Math.PI) - Math.PI / 2;
  const cx = size / 2;
  const cy = size / 2;
  const innerR = radius - strokeWidth / 2 - 2;
  const outerR = radius + strokeWidth / 2 + 2;
  const x1 = cx + innerR * Math.cos(thresholdAngleRad);
  const y1 = cy + innerR * Math.sin(thresholdAngleRad);
  const x2 = cx + outerR * Math.cos(thresholdAngleRad);
  const y2 = cy + outerR * Math.sin(thresholdAngleRad);

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
        role="img"
        aria-label={`Overall attendance ${conducted > 0 ? clamped.toFixed(1) : '0'} percent`}
      >
        {/* Background track */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-100 dark:stroke-slate-800"
        />

        {/* Progress arc */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={conducted > 0 ? dashOffset : circumference}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          className="transition-[stroke-dashoffset,stroke] duration-500 ease-out"
        />

        {/* 75% threshold marker */}
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          strokeWidth={2}
          strokeLinecap="round"
          className="stroke-slate-500 dark:stroke-slate-400"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-[28px] font-semibold tracking-tight leading-none text-slate-900 dark:text-slate-50 tabular-nums">
          {conducted > 0 ? `${clamped.toFixed(1)}%` : '—'}
        </span>
        <span className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          {conducted > 0 ? 'Overall rate' : 'No records'}
        </span>
      </div>
    </div>
  );
};
