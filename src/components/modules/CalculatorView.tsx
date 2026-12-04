import React, { useMemo, useState } from 'react';
import { CalendarPlus, RotateCcw } from 'lucide-react';
import { OverallStats, SubjectStats } from '../../types/attendance';
import {
  calculateClassesNeeded,
  calculatePercentage,
  calculateSafeToMiss,
  formatPercentage,
  getStanding,
} from '../../utils/calculations';
import { AttendanceProgressBar } from '../ui/AttendanceProgressBar';
import { StandingText } from '../ui/StatusText';

interface CalculatorViewProps {
  overall: OverallStats;
  subjectStats: SubjectStats[];
  onLogAttendance: (subjectId?: string) => void;
}

export const CalculatorView: React.FC<CalculatorViewProps> = ({
  overall,
  subjectStats,
  onLogAttendance,
}) => {
  const [simSource, setSimSource] = useState<string>('overall');
  const [targetPct, setTargetPct] = useState<number>(75);
  const [futureAttend, setFutureAttend] = useState<number>(0);
  const [futureMiss, setFutureMiss] = useState<number>(0);
  const [customPresent, setCustomPresent] = useState<string>('18');
  const [customConducted, setCustomConducted] = useState<string>('28');

  const simBase = useMemo(() => {
    if (simSource === 'overall') {
      return {
        label: 'Overall semester attendance',
        present: overall.present,
        conducted: overall.conducted,
      };
    }
    if (simSource === 'custom') {
      const c = Math.max(0, Math.floor(Number(customConducted) || 0));
      const p = Math.max(0, Math.min(c, Math.floor(Number(customPresent) || 0)));
      return {
        label: 'Custom hypothetical input',
        present: p,
        conducted: c,
      };
    }
    const found = subjectStats.find((s) => s.subject.id === simSource);
    if (!found) {
      return {
        label: 'Overall semester attendance',
        present: overall.present,
        conducted: overall.conducted,
      };
    }
    return {
      label: `${found.subject.name} (${found.subject.code})`,
      present: found.present,
      conducted: found.conducted,
    };
  }, [simSource, overall, subjectStats, customPresent, customConducted]);

  const simulation = useMemo(() => {
    const newPresent = simBase.present + futureAttend;
    const newConducted = simBase.conducted + futureAttend + futureMiss;
    const currentPct = calculatePercentage(simBase.present, simBase.conducted);
    const projectedPct = calculatePercentage(newPresent, newConducted);
    const delta = newConducted > 0 && simBase.conducted > 0 ? projectedPct - currentPct : 0;
    const standing = getStanding(projectedPct, newConducted);
    const neededForTarget = calculateClassesNeeded(newPresent, newConducted, targetPct);
    const safeToMissTarget = calculateSafeToMiss(newPresent, newConducted, targetPct);
    return {
      newPresent,
      newConducted,
      newAbsent: newConducted - newPresent,
      currentPct,
      projectedPct,
      delta,
      standing,
      neededForTarget,
      safeToMissTarget,
    };
  }, [simBase, futureAttend, futureMiss, targetPct]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Attendance calculator
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Automatic percentage breakdown, official threshold indicators, and consecutive class
          recovery forecasting.
        </p>
      </div>

      {/* Formula + Official Indicator Key */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
        <div className="grid grid-cols-1 divide-y divide-slate-100 dark:divide-slate-800/80 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          <div className="p-6 lg:col-span-7">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Calculation formula
            </p>
            <p className="mt-2 font-mono text-sm sm:text-base font-medium text-slate-900 dark:text-slate-50">
              Attendance (%) = (Present Classes ÷ Total Conducted Classes) × 100
            </p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Minimum additional consecutive classes required to reach 75% (assuming all future
              classes are attended):{' '}
              <span className="font-mono text-slate-700 dark:text-slate-300">
                x = max(0, 3 × Conducted − 4 × Present)
              </span>
            </p>
          </div>
          <div className="p-6 lg:col-span-5 flex flex-col justify-center space-y-2.5 text-sm">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Attendance indicators
            </p>
            <div className="flex items-center justify-between">
              <StandingText level="good" label="Good" />
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                85.0% and above
              </span>
            </div>
            <div className="flex items-center justify-between">
              <StandingText level="satisfactory" label="Satisfactory" />
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                75.0% to 84.9%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <StandingText level="warning" label="Low attendance warning" />
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Below 75.0%
              </span>
            </div>
          </div>
        </div>

        {/* Live Overall Summary Strip */}
        <div className="grid grid-cols-2 divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800/80 sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Overall percentage</p>
            <p className="mt-1 font-mono text-xl font-semibold text-[#5B4FE8] dark:text-indigo-400 tabular-nums">
              {overall.conducted > 0 ? formatPercentage(overall.percentage) : '—'}
            </p>
          </div>
          <div className="px-5 py-4 border-l border-slate-100 dark:border-slate-800/80 sm:border-l-0">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total present</p>
            <p className="mt-1 font-mono text-xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {overall.present}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total absent</p>
            <p className="mt-1 font-mono text-xl font-semibold text-red-600 dark:text-red-400 tabular-nums">
              {overall.absent}
            </p>
          </div>
          <div className="px-5 py-4 border-l border-slate-100 dark:border-slate-800/80 sm:border-l-0">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total conducted</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
              {overall.conducted}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1 px-5 py-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {overall.classesNeededFor75 > 0 ? 'Need for 75%' : 'Safe to miss'}
            </p>
            <p
              className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
                overall.classesNeededFor75 > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-slate-900 dark:text-slate-50'
              }`}
            >
              {overall.conducted === 0
                ? '—'
                : overall.classesNeededFor75 > 0
                  ? `+${overall.classesNeededFor75}`
                  : overall.safeToMissFor75}
            </p>
          </div>
        </div>
      </section>

      {/* Subject-wise Breakdown Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
        <div className="border-b border-slate-100 dark:border-slate-800/80 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Subject-wise 75% recovery calculator
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Live breakdown showing exact additional consecutive classes needed to reach 75%, or
            your safe buffer margin.
          </p>
        </div>

        {subjectStats.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Add subjects and attendance records to see automatic subject-wise calculations.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 pl-6 pr-4 font-medium">Subject</th>
                  <th className="py-3.5 px-4 text-right font-medium">Present</th>
                  <th className="py-3.5 px-4 text-right font-medium">Absent</th>
                  <th className="py-3.5 px-4 text-right font-medium">Conducted</th>
                  <th className="py-3.5 px-4 text-right font-medium">Attendance %</th>
                  <th className="py-3.5 px-4 font-medium">Indicator</th>
                  <th className="py-3.5 px-4 font-medium">To reach / hold 75%</th>
                  <th className="py-3.5 pl-4 pr-6 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {subjectStats.map((item) => (
                  <tr
                    key={item.subject.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 pl-6 pr-4">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {item.subject.name}
                      </div>
                      <div className="font-mono text-xs text-slate-400 dark:text-slate-500">
                        {item.subject.code}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      {item.present}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-red-600 dark:text-red-400">
                      {item.absent}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {item.conducted}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-50">
                        {item.conducted > 0 ? formatPercentage(item.percentage) : '—'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <StandingText level={item.standing} compact />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {item.conducted === 0 ? (
                        <span className="text-slate-400 dark:text-slate-500">No classes logged</span>
                      ) : item.classesNeededFor75 > 0 ? (
                        <span>
                          Attend{' '}
                          <strong className="font-mono tabular-nums font-semibold text-red-600 dark:text-red-400">
                            {item.classesNeededFor75}
                          </strong>{' '}
                          more {item.classesNeededFor75 === 1 ? 'class' : 'classes'}{' '}
                          <span className="font-mono text-slate-400 dark:text-slate-500">
                            ({item.present + item.classesNeededFor75}/
                            {item.conducted + item.classesNeededFor75} ={' '}
                            {formatPercentage(item.projectedPctAfterRecovery)})
                          </span>
                        </span>
                      ) : item.safeToMissFor75 > 0 ? (
                        <span>
                          Can miss{' '}
                          <strong className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                            {item.safeToMissFor75}
                          </strong>{' '}
                          {item.safeToMissFor75 === 1 ? 'class' : 'classes'}
                        </span>
                      ) : (
                        <span>At exact 75.0% boundary</span>
                      )}
                    </td>
                    <td className="py-3.5 pl-4 pr-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onLogAttendance(item.subject.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#5B4FE8] dark:text-indigo-400 hover:underline underline-offset-2"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        Log class
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Interactive What-If Forecast Simulator */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Interactive what-if planner
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Simulate future attended or missed classes without altering your saved records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFutureAttend(0);
              setFutureMiss(0);
              setTargetPct(75);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset planner
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-100 dark:divide-slate-800/80 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Controls */}
          <div className="space-y-5 p-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="calc-source"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Base dataset
                </label>
                <select
                  id="calc-source"
                  value={simSource}
                  onChange={(e) => {
                    setSimSource(e.target.value);
                    setFutureAttend(0);
                    setFutureMiss(0);
                  }}
                  className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="overall">Overall attendance</option>
                  {subjectStats.map((s) => (
                    <option key={s.subject.id} value={s.subject.id}>
                      {s.subject.name} ({formatPercentage(s.percentage)})
                    </option>
                  ))}
                  <option value="custom">Custom numbers...</option>
                </select>
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Target threshold
                </span>
                <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200/70 dark:border-slate-800">
                  {[70, 75, 80, 85].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setTargetPct(pct)}
                      className={`h-8 rounded-md font-mono text-xs font-medium transition-colors ${
                        targetPct === pct
                          ? 'bg-white dark:bg-slate-800 text-[#5B4FE8] dark:text-indigo-300 shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {simSource === 'custom' && (
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label
                    htmlFor="custom-present"
                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Current present classes
                  </label>
                  <input
                    id="custom-present"
                    type="number"
                    min={0}
                    max={500}
                    value={customPresent}
                    onChange={(e) => setCustomPresent(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-conducted"
                    className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Current conducted classes
                  </label>
                  <input
                    id="custom-conducted"
                    type="number"
                    min={0}
                    max={500}
                    value={customConducted}
                    onChange={(e) => setCustomConducted(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label
                    htmlFor="slider-attend"
                    className="font-medium text-slate-700 dark:text-slate-200"
                  >
                    Upcoming classes attended
                  </label>
                  <span className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    +{futureAttend}
                  </span>
                </div>
                <input
                  id="slider-attend"
                  type="range"
                  min={0}
                  max={25}
                  value={futureAttend}
                  onChange={(e) => setFutureAttend(Number(e.target.value))}
                  className="mt-2 w-full accent-[#5B4FE8] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <label
                    htmlFor="slider-miss"
                    className="font-medium text-slate-700 dark:text-slate-200"
                  >
                    Upcoming classes missed
                  </label>
                  <span className="font-mono text-sm font-semibold text-red-600 dark:text-red-400 tabular-nums">
                    +{futureMiss}
                  </span>
                </div>
                <input
                  id="slider-miss"
                  type="range"
                  min={0}
                  max={15}
                  value={futureMiss}
                  onChange={(e) => setFutureMiss(Number(e.target.value))}
                  className="mt-2 w-full accent-red-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Live Projected Outcome */}
          <div className="flex flex-col justify-between gap-4 p-6 lg:col-span-5 bg-slate-50/60 dark:bg-slate-900/35 rounded-b-xl lg:rounded-bl-none lg:rounded-r-xl">
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                {simBase.label}
              </p>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
                  {simulation.newConducted > 0
                    ? formatPercentage(simulation.projectedPct)
                    : '—'}
                </span>
                {simulation.delta !== 0 && (
                  <span
                    className={`font-mono text-sm font-medium tabular-nums ${
                      simulation.delta > 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {simulation.delta > 0 ? '+' : ''}
                    {simulation.delta.toFixed(1)}%
                  </span>
                )}
              </div>
              <StandingText
                level={simulation.standing.level}
                label={simulation.standing.label}
              />
            </div>

            <div className="space-y-2">
              <AttendanceProgressBar
                percentage={simulation.projectedPct}
                standing={simulation.standing.level}
                heightClass="h-2.5"
              />
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <span>
                  {simulation.newPresent} present · {simulation.newAbsent} absent
                </span>
                <span>{simulation.newConducted} total</span>
              </div>
            </div>

            <p className="border-t border-slate-200/70 dark:border-slate-800 pt-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {simulation.newConducted === 0 ? (
                'Enter current or planned classes to view your forecast.'
              ) : simulation.neededForTarget > 0 ? (
                <>
                  Still need{' '}
                  <strong className="font-mono font-semibold text-red-600 dark:text-red-400">
                    {simulation.neededForTarget}
                  </strong>{' '}
                  more consecutive {simulation.neededForTarget === 1 ? 'class' : 'classes'} to hit{' '}
                  <strong className="font-mono">{targetPct}%</strong>.
                </>
              ) : (
                <>
                  Meets your <strong className="font-mono">{targetPct}%</strong> target with room
                  to miss{' '}
                  <strong className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    {simulation.safeToMissTarget}
                  </strong>{' '}
                  additional {simulation.safeToMissTarget === 1 ? 'class' : 'classes'}.
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
