import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ClipboardList,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  AttendanceRecord,
  AttendanceStatus,
  Subject,
} from '../../types/attendance';
import { formatDateDisplay, formatPercentage } from '../../utils/calculations';
import { AttendanceStatusText } from '../ui/StatusText';

interface AttendanceViewProps {
  records: AttendanceRecord[];
  subjects: Subject[];
  subjectsById: Map<string, Subject>;
  onAddRecord: () => void;
  onViewRecord: (record: AttendanceRecord) => void;
  onEditRecord: (record: AttendanceRecord) => void;
  onDeleteRecord: (record: AttendanceRecord) => void;
  onToggleStatus: (record: AttendanceRecord) => void;
}

type SortField = 'date' | 'subject' | 'status' | 'teacher';
type SortDir = 'asc' | 'desc';

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  records,
  subjects,
  subjectsById,
  onAddRecord,
  onViewRecord,
  onEditRecord,
  onDeleteRecord,
  onToggleStatus,
}) => {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'date' ? 'desc' : 'asc');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = records.filter((rec) => {
      if (subjectFilter !== 'all' && rec.subjectId !== subjectFilter) return false;
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (!q) return true;
      const sub = subjectsById.get(rec.subjectId);
      return (
        rec.description.toLowerCase().includes(q) ||
        rec.teacher.toLowerCase().includes(q) ||
        rec.remarks.toLowerCase().includes(q) ||
        rec.date.includes(q) ||
        (sub?.name.toLowerCase().includes(q) ?? false) ||
        (sub?.code.toLowerCase().includes(q) ?? false)
      );
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      switch (sortField) {
        case 'date': {
          const cmp = a.date.localeCompare(b.date);
          return cmp !== 0 ? cmp * dir : a.createdAt.localeCompare(b.createdAt) * dir;
        }
        case 'subject': {
          const sa = subjectsById.get(a.subjectId)?.name ?? '';
          const sb = subjectsById.get(b.subjectId)?.name ?? '';
          return sa.localeCompare(sb) * dir;
        }
        case 'status':
          return a.status.localeCompare(b.status) * dir;
        case 'teacher':
          return a.teacher.localeCompare(b.teacher) * dir;
      }
    });
  }, [records, subjectFilter, statusFilter, search, sortField, sortDir, subjectsById]);

  const summary = useMemo(() => {
    const total = filtered.length;
    const present = filtered.filter((r) => r.status === 'Present').length;
    const absent = total - present;
    const pct = total > 0 ? (present / total) * 100 : 0;
    return { total, present, absent, pct };
  }, [filtered]);

  const hasFilters =
    search.trim() !== '' || subjectFilter !== 'all' || statusFilter !== 'all';

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#5B4FE8] dark:text-indigo-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#5B4FE8] dark:text-indigo-400" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Attendance log
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create, review, update, or remove class attendance entries. Percentages recalculate
            immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddRecord}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add record
        </button>
      </div>

      {/* Filters + Live Subset Readout */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
        <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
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
                placeholder="Search topic, subject, teacher, remarks..."
                aria-label="Search attendance records"
                className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-700 dark:text-slate-200"
            >
              <option value="all">All subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name} ({sub.code})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-0.5 border border-slate-200/70 dark:border-slate-800">
              {(['all', 'Present', 'Absent'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setStatusFilter(option)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === option
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {option === 'all' ? 'All' : option}
                </button>
              ))}
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSubjectFilter('all');
                  setStatusFilter('all');
                }}
                className="text-xs font-medium text-[#5B4FE8] dark:text-indigo-400 hover:underline underline-offset-2 whitespace-nowrap"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Clean inline summary strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200 font-medium">
              {summary.total} {summary.total === 1 ? 'record' : 'records'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
              {summary.present} present
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-red-600 dark:text-red-400">
              {summary.absent} absent
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {summary.total > 0 ? `${formatPercentage(summary.pct)} rate` : '—'}
            </span>
          </div>
          <span className="hidden sm:inline">
            Click a status value to quickly toggle Present / Absent
          </span>
        </div>
      </div>

      {/* Main Records Table */}
      {records.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#5B4FE8] dark:text-indigo-400">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-50">
            No attendance records yet
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Record your first class attendance to populate dashboard metrics, charts, calendar
            markers, and CSV reports.
          </p>
          <button
            type="button"
            onClick={onAddRecord}
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors"
          >
            <Plus className="h-4 w-4" />
            Log first record
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No attendance records match your search or filter criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSubjectFilter('all');
              setStatusFilter('all');
            }}
            className="mt-3 text-sm font-medium text-[#5B4FE8] dark:text-indigo-400 hover:underline underline-offset-2"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pl-6 pr-4 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('date')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                  >
                    Date {renderSortIcon('date')}
                  </button>
                </th>
                <th className="py-3.5 px-4 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('subject')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                  >
                    Subject {renderSortIcon('subject')}
                  </button>
                </th>
                <th className="py-3.5 px-4 font-medium">Class / topic description</th>
                <th className="py-3.5 px-4 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('status')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                  >
                    Status {renderSortIcon('status')}
                  </button>
                </th>
                <th className="py-3.5 px-4 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort('teacher')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                  >
                    Teacher {renderSortIcon('teacher')}
                  </button>
                </th>
                <th className="py-3.5 px-4 font-medium">Remarks</th>
                <th className="py-3.5 pl-4 pr-6 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {filtered.map((record) => {
                const sub = subjectsById.get(record.subjectId);
                return (
                  <tr
                    key={record.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 pl-6 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {formatDateDisplay(record.date)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {sub?.name ?? 'Unknown subject'}
                      </div>
                      {sub && (
                        <div className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                          {sub.code}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-200 max-w-[260px]">
                      <span className="line-clamp-2 leading-snug">{record.description}</span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(record)}
                        title={`Click to mark as ${
                          record.status === 'Present' ? 'Absent' : 'Present'
                        }`}
                        className="rounded-md px-2 py-1 -mx-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <AttendanceStatusText status={record.status} />
                      </button>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {record.teacher}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 max-w-[180px] truncate">
                      {record.remarks || '—'}
                    </td>
                    <td className="py-3 pl-4 pr-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onViewRecord(record)}
                          aria-label={`View record on ${record.date}`}
                          title="View record"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditRecord(record)}
                          aria-label={`Edit record on ${record.date}`}
                          title="Edit record"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(record)}
                          aria-label={`Delete record on ${record.date}`}
                          title="Delete record"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
