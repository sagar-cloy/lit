import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarPlus,
  Calculator,
} from 'lucide-react';
import {
  AppModule,
  AttendanceRecord,
  MonthlyOverviewPoint,
  OverallStats,
  StudentProfile,
  Subject,
  SubjectStats,
} from '../../types/attendance';
import { formatDateDisplay, formatPercentage } from '../../utils/calculations';
import { AttendanceRing } from '../charts/AttendanceRing';
import { MonthlyBarChart } from '../charts/MonthlyBarChart';
import { AttendanceProgressBar } from '../ui/AttendanceProgressBar';
import { AttendanceStatusText, StandingText } from '../ui/StatusText';

interface DashboardViewProps {
  profile: StudentProfile;
  overall: OverallStats;
  subjectStats: SubjectStats[];
  recentRecords: AttendanceRecord[];
  subjectsById: Map<string, Subject>;
  monthlyData: MonthlyOverviewPoint[];
  onNavigate: (module: AppModule) => void;
  onOpenAddAttendance: (subjectId?: string) => void;
  onOpenAddSubject: () => void;
  onInspectSubject: (subjectId: string) => void;
  onViewRecord: (record: AttendanceRecord) => void;
  onJumpToCalendarMonth: (monthKey: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  overall,
  subjectStats,
  recentRecords,
  subjectsById,
  monthlyData,
  onNavigate,
  onOpenAddAttendance,
  onOpenAddSubject,
  onInspectSubject,
  onViewRecord,
  onJumpToCalendarMonth,
}) => {
  const isCompletelyEmpty =
    overall.totalSubjects === 0 && overall.conducted === 0;

  if (isCompletelyEmpty) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#5B4FE8] dark:text-indigo-400">
          <BookOpen className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-50">
          Your attendance workspace is empty
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Start by adding your current semester subjects, or restore the sample REVA
          University dataset from Settings to explore all charts and reports.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenAddSubject}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap"
          >
            Add first subject
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            Restore demo data
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Title & Clean Student Context Line */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Welcome back, {profile.name}
        </h1>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-slate-500 dark:text-slate-400">
          <span>{profile.university}</span>
          <span aria-hidden="true">·</span>
          <span>{profile.course}</span>
          <span aria-hidden="true">·</span>
          <span>{profile.academicYear}</span>
          <span aria-hidden="true">·</span>
          <span>{profile.semester}</span>
        </p>
      </div>

      {/* Focal Anchor: Overall Attendance Overview + 4-column Hairline KPI Strip */}
      <section
        aria-label="Overall attendance summary"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]"
      >
        <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <AttendanceRing
              percentage={overall.percentage}
              standing={overall.standing}
              conducted={overall.conducted}
            />
            <div className="space-y-2 max-w-md">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Semester standing</span>
                <span aria-hidden="true">·</span>
                <StandingText level={overall.standing} label={overall.standingLabel} />
              </div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                {overall.conducted === 0
                  ? 'Ready to track your semester attendance'
                  : overall.standing === 'good'
                    ? 'Strong attendance record across courses'
                    : overall.standing === 'satisfactory'
                      ? 'Above the 75% university requirement'
                      : 'Overall attendance is below the 75% threshold'}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {overall.conducted === 0 ? (
                  'Log your first class session to compute overall and subject-wise attendance metrics.'
                ) : overall.classesNeededFor75 > 0 ? (
                  <>
                    Attend the next{' '}
                    <strong className="font-mono tabular-nums font-semibold text-red-600 dark:text-red-400">
                      {overall.classesNeededFor75}
                    </strong>{' '}
                    consecutive {overall.classesNeededFor75 === 1 ? 'class' : 'classes'} to bring
                    your overall average back to 75.0%.
                  </>
                ) : overall.safeToMissFor75 > 0 ? (
                  <>
                    You have a buffer of{' '}
                    <strong className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {overall.safeToMissFor75}
                    </strong>{' '}
                    {overall.safeToMissFor75 === 1 ? 'class' : 'classes'} while staying at or above
                    75.0% overall
                    {overall.lowAttendanceSubjects.length > 0
                      ? `, though ${overall.lowAttendanceSubjects.length} individual ${
                          overall.lowAttendanceSubjects.length === 1 ? 'subject needs' : 'subjects need'
                        } attention.`
                      : '.'}
                  </>
                ) : (
                  'You are right on the 75.0% threshold — attend your next class to build a safety margin.'
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 md:flex-col md:items-end lg:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Calculator className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              Open calculator
            </button>
          </div>
        </div>

        {/* 4-column Hairline KPI Strip */}
        <div className="grid grid-cols-2 divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-6 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total subjects
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
              {overall.totalSubjects}
            </p>
          </div>
          <div className="px-6 py-4 border-l border-slate-100 dark:border-slate-800/80 sm:border-l-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Classes conducted
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
              {overall.conducted}
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Classes attended
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-emerald-700 dark:text-emerald-400 tabular-nums">
              {overall.present}
            </p>
          </div>
          <div className="px-6 py-4 border-l border-slate-100 dark:border-slate-800/80 sm:border-l-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Classes missed
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-red-600 dark:text-red-400 tabular-nums">
              {overall.absent}
            </p>
          </div>
        </div>
      </section>

      {/* Low-Attendance Warnings Alert Strip (only when >= 1 subject is below 75%) */}
      {overall.lowAttendanceSubjects.length > 0 && (
        <section
          aria-label="Low attendance warnings"
          className="rounded-xl border border-red-200/85 dark:border-red-900/60 bg-red-50/55 dark:bg-red-950/20 px-5 py-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <h2 className="text-sm font-semibold text-red-800 dark:text-red-300">
                Low attendance warning — {overall.lowAttendanceSubjects.length}{' '}
                {overall.lowAttendanceSubjects.length === 1 ? 'subject' : 'subjects'} below 75%
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-300 hover:underline underline-offset-2 whitespace-nowrap self-start sm:self-auto"
            >
              View recovery plan
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 divide-y divide-red-200/60 dark:divide-red-900/40">
            {overall.lowAttendanceSubjects.map((item) => (
              <div
                key={item.subject.id}
                className="flex flex-col gap-2 py-2.5 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onInspectSubject(item.subject.id)}
                    className="text-left text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-[#5B4FE8] dark:hover:text-indigo-300 transition-colors"
                  >
                    {item.subject.name}
                  </button>
                  <span className="ml-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {item.subject.code}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="font-mono tabular-nums font-semibold text-red-600 dark:text-red-400">
                    {formatPercentage(item.percentage)} ({item.present}/{item.conducted})
                  </span>
                  <span aria-hidden="true" className="text-red-300 dark:text-red-800">·</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    Attend next{' '}
                    <strong className="font-mono tabular-nums font-semibold">
                      {item.classesNeededFor75}
                    </strong>{' '}
                    consecutive {item.classesNeededFor75 === 1 ? 'class' : 'classes'} for 75%
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenAddAttendance(item.subject.id)}
                    className="inline-flex items-center gap-1 font-medium text-[#5B4FE8] dark:text-indigo-400 hover:underline underline-offset-2 whitespace-nowrap"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    Log class
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Middle 2-Column Section: Subject Progress + Monthly Overview Chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        {/* Subject-wise Attendance Progress */}
        <section className="xl:col-span-7 flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Subject-wise progress
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Vertical tick marks the 75% minimum attendance threshold
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('subjects')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5B4FE8] dark:text-indigo-400 hover:underline underline-offset-2 whitespace-nowrap shrink-0"
            >
              Manage subjects
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800/80 px-6">
            {subjectStats.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                No subjects registered yet.
              </div>
            ) : (
              subjectStats.map((item) => (
                <div
                  key={item.subject.id}
                  className="py-4 transition-colors"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onInspectSubject(item.subject.id)}
                        className="text-left text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-[#5B4FE8] dark:hover:text-indigo-300 transition-colors"
                      >
                        {item.subject.name}
                      </button>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono">{item.subject.code}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{item.subject.faculty}</span>
                      </p>
                    </div>
                    <div className="flex items-baseline gap-2.5 text-right shrink-0">
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.present}/{item.conducted}
                      </span>
                      <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-50 tabular-nums w-14 text-right">
                        {item.conducted > 0 ? formatPercentage(item.percentage) : '—'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <AttendanceProgressBar
                      percentage={item.percentage}
                      standing={item.standing}
                      label={`${item.subject.name} attendance ${item.percentage.toFixed(1)}%`}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                    <StandingText level={item.standing} compact />
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.conducted === 0
                        ? `0 of ${item.subject.totalClasses} planned`
                        : item.classesNeededFor75 > 0
                          ? `Need ${item.classesNeededFor75} consecutive to reach 75%`
                          : item.safeToMissFor75 > 0
                            ? `Can miss ${item.safeToMissFor75} and stay ≥ 75%`
                            : 'On 75% boundary'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Monthly Attendance Overview Chart */}
        <section className="xl:col-span-5 flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Monthly overview
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Conducted classes grouped by calendar month
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#5B4FE8] dark:text-indigo-400 hover:underline underline-offset-2 whitespace-nowrap shrink-0"
            >
              Full reports
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex flex-1 flex-col justify-between p-6">
            <MonthlyBarChart
              data={monthlyData}
              onSelectMonth={onJumpToCalendarMonth}
            />
          </div>
        </section>
      </div>

      {/* Recent Attendance Records Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Recent attendance records
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Latest logged classes ordered by date
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#5B4FE8] dark:text-indigo-400 hover:underline underline-offset-2 whitespace-nowrap shrink-0"
          >
            View all records
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recentRecords.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No attendance records logged yet.
            </p>
            <button
              type="button"
              onClick={() => onOpenAddAttendance()}
              className="mt-3 inline-flex h-9 items-center justify-center rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-3.5 text-xs font-medium text-white transition-colors"
            >
              Log first attendance
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 pl-6 pr-4 font-medium">Date</th>
                  <th className="py-3 px-4 font-medium">Subject</th>
                  <th className="py-3 px-4 font-medium">Topic description</th>
                  <th className="py-3 px-4 font-medium">Teacher</th>
                  <th className="py-3 pl-4 pr-6 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {recentRecords.map((record) => {
                  const sub = subjectsById.get(record.subjectId);
                  return (
                    <tr
                      key={record.id}
                      onClick={() => onViewRecord(record)}
                      className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 pl-6 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {formatDateDisplay(record.date)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {sub?.name ?? 'Unknown'}
                        </span>
                        {sub && (
                          <span className="ml-1.5 font-mono text-xs text-slate-400 dark:text-slate-500">
                            {sub.code}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {record.description}
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {record.teacher}
                      </td>
                      <td className="py-3 pl-4 pr-6 text-right">
                        <AttendanceStatusText status={record.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
