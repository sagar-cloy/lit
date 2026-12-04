import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarPlus,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { StandingLevel, SubjectStats } from '../../types/attendance';
import { formatPercentage } from '../../utils/calculations';
import { AttendanceProgressBar } from '../ui/AttendanceProgressBar';
import { StandingText } from '../ui/StatusText';

interface SubjectsViewProps {
  subjectStats: SubjectStats[];
  onAddSubject: () => void;
  onEditSubject: (stats: SubjectStats) => void;
  onDeleteSubject: (stats: SubjectStats) => void;
  onInspectSubject: (subjectId: string) => void;
  onLogAttendanceForSubject: (subjectId: string) => void;
}

type StandingFilter = 'all' | StandingLevel;

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjectStats,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onInspectSubject,
  onLogAttendanceForSubject,
}) => {
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [standingFilter, setStandingFilter] = useState<StandingFilter>('all');
  const [layout, setLayout] = useState<'grid' | 'table'>('grid');

  const semesters = useMemo(() => {
    const unique = new Set(subjectStats.map((s) => s.subject.semester));
    return Array.from(unique).sort();
  }, [subjectStats]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subjectStats.filter((item) => {
      if (semesterFilter !== 'all' && item.subject.semester !== semesterFilter) {
        return false;
      }
      if (standingFilter !== 'all' && item.standing !== standingFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.subject.name.toLowerCase().includes(q) ||
        item.subject.code.toLowerCase().includes(q) ||
        item.subject.faculty.toLowerCase().includes(q) ||
        item.subject.semester.toLowerCase().includes(q)
      );
    });
  }, [subjectStats, search, semesterFilter, standingFilter]);

  const hasFilters =
    search.trim() !== '' || semesterFilter !== 'all' || standingFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Subjects
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage registered courses, faculty details, planned classes, and live attendance
            progress.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddSubject}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add subject
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, code, or faculty..."
              aria-label="Search subjects"
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            aria-label="Filter by semester"
            className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-700 dark:text-slate-200"
          >
            <option value="all">All semesters</option>
            {semesters.map((sem) => (
              <option key={sem} value={sem}>
                {sem}
              </option>
            ))}
          </select>

          <select
            value={standingFilter}
            onChange={(e) => setStandingFilter(e.target.value as StandingFilter)}
            aria-label="Filter by attendance standing"
            className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-700 dark:text-slate-200"
          >
            <option value="all">All standings</option>
            <option value="good">Good (≥ 85%)</option>
            <option value="satisfactory">Satisfactory (75–84%)</option>
            <option value="warning">Low warning (&lt; 75%)</option>
            <option value="none">No classes yet</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            {filtered.length} of {subjectStats.length}
          </span>
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-0.5 border border-slate-200/70 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                layout === 'grid'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setLayout('table')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                layout === 'table'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Table
            </button>
          </div>
        </div>
      </div>

      {/* Empty States */}
      {subjectStats.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#5B4FE8] dark:text-indigo-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-50">
            No subjects added yet
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Add your semester courses to begin logging attendance and calculating 75% targets.
          </p>
          <button
            type="button"
            onClick={onAddSubject}
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add first subject
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No subjects match your current filters.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSemesterFilter('all');
                setStandingFilter('all');
              }}
              className="mt-3 text-sm font-medium text-[#5B4FE8] dark:text-indigo-400 hover:underline underline-offset-2"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : layout === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.subject.id}
              className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] transition-colors hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono">{item.subject.code}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{item.subject.semester}</span>
                    </p>
                    <h2 className="mt-1 text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50 leading-snug">
                      <button
                        type="button"
                        onClick={() => onInspectSubject(item.subject.id)}
                        className="text-left hover:text-[#5B4FE8] dark:hover:text-indigo-300 transition-colors"
                      >
                        {item.subject.name}
                      </button>
                    </h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 truncate">
                      {item.subject.faculty}
                    </p>
                  </div>
                  <span className="font-mono text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums shrink-0">
                    {item.conducted > 0 ? formatPercentage(item.percentage) : '—'}
                  </span>
                </div>

                <div className="mt-5 space-y-2">
                  <AttendanceProgressBar
                    percentage={item.percentage}
                    standing={item.standing}
                    heightClass="h-2"
                  />
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <StandingText level={item.standing} compact />
                    <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.conducted}/{item.subject.totalClasses} planned
                    </span>
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-3 divide-x divide-slate-100 dark:divide-slate-800/80 border-t border-slate-100 dark:border-slate-800/80 pt-4 text-center">
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Conducted</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {item.conducted}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Present</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {item.present}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 dark:text-slate-400">Absent</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-red-600 dark:text-red-400 tabular-nums">
                      {item.absent}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                  {item.conducted === 0
                    ? 'No classes conducted yet.'
                    : item.classesNeededFor75 > 0
                      ? `Attend ${item.classesNeededFor75} consecutive ${
                          item.classesNeededFor75 === 1 ? 'class' : 'classes'
                        } to reach 75.0%.`
                      : item.safeToMissFor75 > 0
                        ? `Can miss ${item.safeToMissFor75} ${
                            item.safeToMissFor75 === 1 ? 'class' : 'classes'
                          } and stay ≥ 75.0%.`
                        : 'Right on the 75.0% threshold.'}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 px-4 py-2.5 bg-slate-50/50 dark:bg-slate-900/30 rounded-b-xl">
                <button
                  type="button"
                  onClick={() => onLogAttendanceForSubject(item.subject.id)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#5B4FE8] dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors whitespace-nowrap"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Log class
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onInspectSubject(item.subject.id)}
                    aria-label={`View details for ${item.subject.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
                    title="View details"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditSubject(item)}
                    aria-label={`Edit ${item.subject.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
                    title="Edit subject"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSubject(item)}
                    aria-label={`Delete ${item.subject.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400 transition-colors"
                    title="Delete subject"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pl-6 pr-4 font-medium">Subject</th>
                <th className="py-3.5 px-4 font-medium">Faculty</th>
                <th className="py-3.5 px-4 font-medium">Semester</th>
                <th className="py-3.5 px-4 text-right font-medium">Planned</th>
                <th className="py-3.5 px-4 text-right font-medium">Conducted</th>
                <th className="py-3.5 px-4 text-right font-medium">Present</th>
                <th className="py-3.5 px-4 text-right font-medium">Absent</th>
                <th className="py-3.5 px-4 text-right font-medium">Rate</th>
                <th className="py-3.5 px-4 font-medium">Standing</th>
                <th className="py-3.5 pl-4 pr-6 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {filtered.map((item) => (
                <tr
                  key={item.subject.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-4">
                    <button
                      type="button"
                      onClick={() => onInspectSubject(item.subject.id)}
                      className="font-medium text-slate-900 dark:text-slate-100 hover:text-[#5B4FE8] dark:hover:text-indigo-300 text-left"
                    >
                      {item.subject.name}
                    </button>
                    <div className="font-mono text-xs text-slate-400 dark:text-slate-500">
                      {item.subject.code}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.subject.faculty}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {item.subject.semester}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {item.subject.totalClasses}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {item.conducted}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {item.present}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-red-600 dark:text-red-400">
                    {item.absent}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-50">
                    {item.conducted > 0 ? formatPercentage(item.percentage) : '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    <StandingText level={item.standing} compact />
                  </td>
                  <td className="py-3.5 pl-4 pr-6 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onInspectSubject(item.subject.id)}
                        aria-label={`View ${item.subject.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditSubject(item)}
                        aria-label={`Edit ${item.subject.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSubject(item)}
                        aria-label={`Delete ${item.subject.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
