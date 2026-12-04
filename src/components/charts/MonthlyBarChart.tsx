import React, { useState } from 'react';
import { MonthlyOverviewPoint } from '../../types/attendance';
import { formatPercentage } from '../../utils/calculations';

interface MonthlyBarChartProps {
  data: MonthlyOverviewPoint[];
  onSelectMonth?: (monthKey: string) => void;
}

type ChartMode = 'rate' | 'counts';

export const MonthlyBarChart: React.FC<MonthlyBarChartProps> = ({
  data,
  onSelectMonth,
}) => {
  const [mode, setMode] = useState<ChartMode>('counts');
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400">
        Monthly attendance trends will appear once classes are recorded.
      </div>
    );
  }

  const chartHeight = 200;
  const chartWidth = Math.max(420, data.length * 110);
  const padTop = 18;
  const padBottom = 34;
  const padLeft = 38;
  const padRight = 18;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;

  const maxConducted = Math.max(4, ...data.map((d) => d.conducted));
  const yStep = Math.ceil(maxConducted / 4);
  const yMaxCount = yStep * 4;

  const hoveredItem = data.find((d) => d.monthKey === hoveredKey) ?? null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          {mode === 'counts' ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[#5B4FE8] dark:bg-indigo-400" />
                Present
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-slate-300 dark:bg-slate-600" />
                Absent
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[2px] bg-[#2563EB] dark:bg-blue-400" />
                Monthly rate
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-[1.5px] w-3.5 border-t border-dashed border-amber-600 dark:border-amber-400" />
                75% target
              </span>
            </>
          )}
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-0.5 border border-slate-200/70 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setMode('counts')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'counts'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Classes
          </button>
          <button
            type="button"
            onClick={() => setMode('rate')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'rate'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Percentage
          </button>
        </div>
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="h-52 w-full min-w-[340px] select-none"
          role="img"
          aria-label="Monthly attendance overview chart"
        >
          {/* Horizontal grid lines */}
          {[0, 1, 2, 3, 4].map((tick) => {
            const ratio = tick / 4;
            const y = padTop + plotH - ratio * plotH;
            const label =
              mode === 'rate' ? `${Math.round(ratio * 100)}%` : String(Math.round(ratio * yMaxCount));
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={chartWidth - padRight}
                  y2={y}
                  className="stroke-slate-100 dark:stroke-slate-800/90"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* 75% target line in percentage mode */}
          {mode === 'rate' && (
            <line
              x1={padLeft}
              y1={padTop + plotH * 0.25}
              x2={chartWidth - padRight}
              y2={padTop + plotH * 0.25}
              strokeDasharray="4 4"
              strokeWidth={1.5}
              className="stroke-amber-600/80 dark:stroke-amber-400/80"
            />
          )}

          {/* Bars */}
          {data.map((point, index) => {
            const slotW = plotW / data.length;
            const centerX = padLeft + slotW * index + slotW / 2;
            const isHovered = hoveredKey === point.monthKey;

            if (mode === 'counts') {
              const barW = Math.min(34, slotW * 0.42);
              const totalH = (point.conducted / yMaxCount) * plotH;
              const presentH = (point.present / yMaxCount) * plotH;
              const absentH = totalH - presentH;
              const yAbsent = padTop + plotH - totalH;
              const yPresent = padTop + plotH - presentH;

              return (
                <g
                  key={point.monthKey}
                  className={onSelectMonth ? 'cursor-pointer' : undefined}
                  onMouseEnter={() => setHoveredKey(point.monthKey)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onClick={() => onSelectMonth?.(point.monthKey)}
                >
                  {/* Hover column highlight */}
                  <rect
                    x={centerX - slotW * 0.42}
                    y={padTop}
                    width={slotW * 0.84}
                    height={plotH}
                    rx={6}
                    className={
                      isHovered
                        ? 'fill-slate-100/70 dark:fill-slate-800/50 transition-colors'
                        : 'fill-transparent transition-colors'
                    }
                  />
                  {/* Absent segment */}
                  {point.absent > 0 && (
                    <rect
                      x={centerX - barW / 2}
                      y={yAbsent}
                      width={barW}
                      height={Math.max(2, absentH)}
                      rx={3}
                      className="fill-slate-300 dark:fill-slate-600 transition-opacity"
                      opacity={hoveredKey && !isHovered ? 0.55 : 1}
                    />
                  )}
                  {/* Present segment */}
                  {point.present > 0 && (
                    <rect
                      x={centerX - barW / 2}
                      y={yPresent}
                      width={barW}
                      height={Math.max(2, presentH)}
                      rx={point.absent > 0 ? 2 : 3}
                      className="fill-[#5B4FE8] dark:fill-indigo-400 transition-opacity"
                      opacity={hoveredKey && !isHovered ? 0.55 : 1}
                    />
                  )}
                  {/* Value label above bar */}
                  <text
                    x={centerX}
                    y={yAbsent - 6}
                    textAnchor="middle"
                    className="fill-slate-600 dark:fill-slate-300 font-mono text-[10px] font-medium"
                  >
                    {point.present}/{point.conducted}
                  </text>
                  {/* Month label */}
                  <text
                    x={centerX}
                    y={chartHeight - 11}
                    textAnchor="middle"
                    className={`text-[11px] font-medium ${
                      isHovered
                        ? 'fill-[#5B4FE8] dark:fill-indigo-300'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {point.label}
                  </text>
                </g>
              );
            }

            // Percentage mode
            const barW = Math.min(34, slotW * 0.42);
            const barH = (point.percentage / 100) * plotH;
            const yBar = padTop + plotH - barH;
            const fillClass =
              point.percentage < 75
                ? 'fill-red-500 dark:fill-red-400'
                : point.percentage >= 85
                  ? 'fill-[#5B4FE8] dark:fill-indigo-400'
                  : 'fill-[#2563EB] dark:fill-blue-400';

            return (
              <g
                key={point.monthKey}
                className={onSelectMonth ? 'cursor-pointer' : undefined}
                onMouseEnter={() => setHoveredKey(point.monthKey)}
                onMouseLeave={() => setHoveredKey(null)}
                onClick={() => onSelectMonth?.(point.monthKey)}
              >
                <rect
                  x={centerX - slotW * 0.42}
                  y={padTop}
                  width={slotW * 0.84}
                  height={plotH}
                  rx={6}
                  className={
                    isHovered
                      ? 'fill-slate-100/70 dark:fill-slate-800/50 transition-colors'
                      : 'fill-transparent transition-colors'
                  }
                />
                <rect
                  x={centerX - barW / 2}
                  y={yBar}
                  width={barW}
                  height={Math.max(2, barH)}
                  rx={3}
                  className={`${fillClass} transition-opacity`}
                  opacity={hoveredKey && !isHovered ? 0.55 : 1}
                />
                <text
                  x={centerX}
                  y={yBar - 6}
                  textAnchor="middle"
                  className="fill-slate-600 dark:fill-slate-300 font-mono text-[10px] font-medium"
                >
                  {Math.round(point.percentage)}%
                </text>
                <text
                  x={centerX}
                  y={chartHeight - 11}
                  textAnchor="middle"
                  className={`text-[11px] font-medium ${
                    isHovered
                      ? 'fill-[#5B4FE8] dark:fill-indigo-300'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live readout bar (stable height, zero layout shift) */}
      <div className="flex min-h-[24px] flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-3 text-xs text-slate-500 dark:text-slate-400">
        {hoveredItem ? (
          <div className="flex flex-wrap items-center gap-2 text-slate-700 dark:text-slate-200">
            <span className="font-semibold">{hoveredItem.label}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {hoveredItem.present} present
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="font-mono tabular-nums text-red-600 dark:text-red-400">
              {hoveredItem.absent} absent
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="font-mono tabular-nums font-medium">
              {formatPercentage(hoveredItem.percentage)}
            </span>
          </div>
        ) : (
          <span>
            Hover a month to inspect exact counts{onSelectMonth ? ', or click to open that month in Calendar.' : '.'}
          </span>
        )}
        <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
          {data.length} {data.length === 1 ? 'month' : 'months'} tracked
        </span>
      </div>
    </div>
  );
};
