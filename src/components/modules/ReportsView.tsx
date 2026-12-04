import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  FileSpreadsheet,
  Printer,
  Search,
} from 'lucide-react';
import {
  AttendanceRecord,
  AttendanceStatus,
  StudentProfile,
  Subject,
} from '../../types/attendance';
import {
  addDaysISO,
  calculatePercentage,
  computeAllSubjectStats,
  downloadCSV,
  formatDateDisplay,
  formatPercentage,
  getStanding,
  getTodayISO,
  groupRecordsByDay,
  groupRecordsByMonth,
  groupRecordsByWeek,
} from '../../utils/calculations';
import { AttendanceProgressBar } from '../ui/AttendanceProgressBar';
import { AttendanceStatusText, StandingText } from '../ui/StatusText';

interface ReportsViewProps {
  profile: StudentProfile;
  subjects: Subject[];
  records: AttendanceRecord[];
  subjectsById: Map<string, Subject>;
  onExportSuccess: (filename: string, rowCount: number) => void;
  onViewRecord: (record: AttendanceRecord) => void;
}

type ReportTab = 'subject' | 'daily' | 'weekly' | 'monthly';
type DetailSortKey = 'date' | 'subject' | 'status' | 'teacher';

export const ReportsView: React.FC<ReportsViewProps> = ({
  profile,
  subjects,
  records,
  subjectsById,
  onExportSuccess,
  onViewRecord,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('subject');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus>('all');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<DetailSortKey>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [expandedPeriod, setExpandedPeriod] = useState<string | null>(null);

  const applyRangePreset = (preset: 'all' | '7d' | '30d' | 'month') => {
    const today = getTodayISO();
    if (preset === 'all') {
      setStartDate('');
      setEndDate('');
      return;
    }
    if (preset === '7d') {
      setStartDate(addDaysISO(today, -6));
      setEndDate(today);
      return;
    }
    if (preset === '30d') {
      setStartDate(addDaysISO(today, -29));
      setEndDate(today);
      return;
    }
    if (preset === 'month') {
      setStartDate(`${today.slice(0, 7)}-01`);
      setEndDate(today);
    }
  };

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = records.filter((rec) => {
      if (startDate && rec.date < startDate) return false;
      if (endDate && rec.date > endDate) return false;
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
      switch (sortKey) {
        case 'date':
          return a.date.localeCompare(b.date) * dir;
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
  }, [records, startDate, endDate, subjectFilter, statusFilter, search, sortKey, sortDir, subjectsById]);

  const summary = useMemo(() => {
    const conducted = filteredRecords.length;
    const present = filteredRecords.filter((r) => r.status === 'Present').length;
    const absent = conducted - present;
    const percentage = calculatePercentage(present, conducted);
    const standing = getStanding(percentage, conducted);
    return { conducted, present, absent, percentage, standing };
  }, [filteredRecords]);

  const filteredSubjectStats = useMemo(() => {
    const scopedSubjects =
      subjectFilter === 'all'
        ? subjects
        : subjects.filter((s) => s.id === subjectFilter);
    return computeAllSubjectStats(scopedSubjects, filteredRecords);
  }, [subjects, subjectFilter, filteredRecords]);

  const dailyGroups = useMemo(
    () => groupRecordsByDay(filteredRecords),
    [filteredRecords]
  );
  const weeklyGroups = useMemo(
    () => groupRecordsByWeek(filteredRecords),
    [filteredRecords]
  );
  const monthlyGroups = useMemo(
    () => groupRecordsByMonth(filteredRecords),
    [filteredRecords]
  );

  const toggleSort = (key: DetailSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'date' ? 'desc' : 'asc');
    }
  };

  const renderSortIcon = (key: DetailSortKey) => {
    if (sortKey !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#5B4FE8] dark:text-indigo-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#5B4FE8] dark:text-indigo-400" />
    );
  };

  const handleExportRecordsCSV = () => {
    const stamp = getTodayISO();
    const filename = `attendease-records-${stamp}.csv`;
    const headers = [
      'Date',
      'Subject Code',
      'Subject Name',
      'Class / Topic Description',
      'Status',
      'Teacher',
      'Remarks',
      'Student',
      'University',
    ];
    const rows = filteredRecords.map((rec) => {
      const sub = subjectsById.get(rec.subjectId);
      return [
        rec.date,
        sub?.code ?? '',
        sub?.name ?? 'Unknown',
        rec.description,
        rec.status,
        rec.teacher,
        rec.remarks,
        profile.name,
        profile.university,
      ];
    });
    downloadCSV(filename, headers, rows);
    onExportSuccess(filename, rows.length);
  };

  const handleExportSubjectCSV = () => {
    const stamp = getTodayISO();
    const filename = `attendease-subject-summary-${stamp}.csv`;
    const headers = [
      'Subject Code',
      'Subject Name',
      'Faculty',
      'Semester',
      'Planned Classes',
      'Conducted Classes',
      'Present',
      'Absent',
      'Attendance (%)',
      'Standing',
      'Classes Needed for 75%',
    ];
    const rows = filteredSubjectStats.map((s) => [
      s.subject.code,
      s.subject.name,
      s.subject.faculty,
      s.subject.semester,
      s.subject.totalClasses,
      s.conducted,
      s.present,
      s.absent,
      s.conducted > 0 ? s.percentage.toFixed(2) : '0.00',
      s.standingLabel,
      s.classesNeededFor75,
    ]);
    downloadCSV(filename, headers, rows);
    onExportSuccess(filename, rows.length);
  };

  const hasFilters =
    Boolean(startDate) ||
    Boolean(endDate) ||
    subjectFilter !== 'all' ||
    statusFilter !== 'all' ||
    search.trim() !== '';

  const periodGroups =
    activeTab === 'daily'
      ? dailyGroups
      : activeTab === 'weekly'
        ? weeklyGroups
        : monthlyGroups;

  const dateInvalid = Boolean(startDate && endDate && startDate > endDate);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Attendance reports
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Analyze daily, weekly, monthly, and subject-wise summaries with date-range filtering
            and CSV export.
          </p>
        </div>
        <div className="no-print flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            Print
          </button>
          <button
            type="button"
            onClick={handleExportSubjectCSV}
            disabled={filteredSubjectStats.length === 0}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            Summary CSV
          </button>
          <button
            type="button"
            onClick={handleExportRecordsCSV}
            disabled={filteredRecords.length === 0}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] disabled:opacity-50 disabled:cursor-not-allowed px-4 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Print-only university report header */}
      <div className="hidden print:block border-b border-slate-300 pb-4 mb-4">
        <p className="text-lg font-bold">{profile.university} — Attendance Report</p>
        <p className="text-sm text-slate-600">
          {profile.name} · {profile.rollNumber} · {profile.course} · {profile.semester} (
          {profile.academicYear})
        </p>
      </div>

      {/* Filter Panel */}
      <div className="no-print rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-4 space-y-3.5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* Report Period Tabs */}
          <div
            role="tablist"
            aria-label="Report grouping"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200/70 dark:border-slate-800 self-start"
          >
            {(
              [
                { id: 'subject', label: 'Subject-wise' },
                { id: 'daily', label: 'Daily' },
                { id: 'weekly', label: 'Weekly' },
                { id: 'monthly', label: 'Monthly' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setExpandedPeriod(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick Range Presets */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Range:</span>
            {(
              [
                { id: 'all', label: 'All time' },
                { id: '7d', label: 'Last 7 days' },
                { id: '30d', label: 'Last 30 days' },
                { id: 'month', label: 'This month' },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyRangePreset(preset.id)}
                className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topic, teacher, subject, remarks..."
              aria-label="Search report records"
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-label="From date"
            title="From date"
            className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 font-mono text-xs tabular-nums text-slate-800 dark:text-slate-100"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            aria-label="To date"
            title="To date"
            className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 font-mono text-xs tabular-nums text-slate-800 dark:text-slate-100"
          />

          <div className="flex gap-2">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-sm text-slate-700 dark:text-slate-200"
            >
              <option value="all">All subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | AttendanceStatus)}
              aria-label="Filter by status"
              className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-sm text-slate-700 dark:text-slate-200"
            >
              <option value="all">All</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
        </div>

        {(dateInvalid || hasFilters) && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            {dateInvalid ? (
              <span className="text-red-600 dark:text-red-400">
                Start date is later than end date. Swap the dates to view records.
              </span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                Showing filtered subset of your attendance ledger.
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setStartDate('');
                setEndDate('');
                setSubjectFilter('all');
                setStatusFilter('all');
                setSearch('');
              }}
              className="font-medium text-[#5B4FE8] dark:text-indigo-400 hover:underline underline-offset-2"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 divide-y divide-slate-100 dark:divide-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-6 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Filtered classes</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {summary.conducted}
          </p>
        </div>
        <div className="px-6 py-4 border-l border-slate-100 dark:border-slate-800/80 sm:border-l-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">Present</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {summary.present}
          </p>
        </div>
        <div className="px-6 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Absent</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-red-600 dark:text-red-400 tabular-nums">
            {summary.absent}
          </p>
        </div>
        <div className="px-6 py-4 border-l border-slate-100 dark:border-slate-800/80 sm:border-l-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">Attendance rate</p>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold text-[#5B4FE8] dark:text-indigo-400 tabular-nums">
              {summary.conducted > 0 ? formatPercentage(summary.percentage) : '—'}
            </span>
            {summary.conducted > 0 && (
              <StandingText level={summary.standing.level} compact />
            )}
          </div>
        </div>
      </div>

      {/* Active Report View Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
        <div className="border-b border-slate-100 dark:border-slate-800/80 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            {activeTab === 'subject'
              ? 'Subject-wise attendance summary'
              : activeTab === 'daily'
                ? 'Daily attendance report'
                : activeTab === 'weekly'
                  ? 'Weekly attendance report'
                  : 'Monthly attendance report'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {activeTab === 'subject'
              ? 'Calculated strictly from records inside your active filter range.'
              : 'Select any period row to expand individual class sessions.'}
          </p>
        </div>

        {activeTab === 'subject' ? (
          filteredSubjectStats.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No subject records available for the selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 pl-6 pr-4 font-medium">Subject</th>
                    <th className="py-3.5 px-4 font-medium">Faculty</th>
                    <th className="py-3.5 px-4 text-right font-medium">Conducted</th>
                    <th className="py-3.5 px-4 text-right font-medium">Present</th>
                    <th className="py-3.5 px-4 text-right font-medium">Absent</th>
                    <th className="py-3.5 px-4 w-44 font-medium">Progress</th>
                    <th className="py-3.5 px-4 text-right font-medium">Rate</th>
                    <th className="py-3.5 pl-4 pr-6 font-medium">Standing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {filteredSubjectStats.map((item) => (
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
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {item.subject.faculty}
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
                      <td className="py-3.5 px-4">
                        <AttendanceProgressBar
                          percentage={item.percentage}
                          standing={item.standing}
                          heightClass="h-1.5"
                        />
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-50">
                        {item.conducted > 0 ? formatPercentage(item.percentage) : '—'}
                      </td>
                      <td className="py-3.5 pl-4 pr-6">
                        <StandingText level={item.standing} compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : periodGroups.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No attendance entries match the selected range and filters.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {periodGroups.map((group) => {
              const standing = getStanding(group.percentage, group.conducted);
              const isOpen = expandedPeriod === group.key;
              return (
                <div key={group.key}>
                  <button
                    type="button"
                    onClick={() => setExpandedPeriod(isOpen ? null : group.key)}
                    aria-expanded={isOpen}
                    className="grid w-full grid-cols-12 items-center gap-3 px-6 py-3.5 text-left text-sm hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="col-span-5 sm:col-span-4 min-w-0">
                      <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {group.label}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {group.sublabel}
                      </p>
                    </div>
                    <div className="col-span-4 sm:col-span-3 hidden sm:block">
                      <AttendanceProgressBar
                        percentage={group.percentage}
                        standing={standing.level}
                        heightClass="h-1.5"
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-3 flex items-center justify-end gap-2 font-mono text-xs tabular-nums">
                      <span className="text-emerald-700 dark:text-emerald-400">
                        {group.present}P
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">/</span>
                      <span className="text-red-600 dark:text-red-400">
                        {group.absent}A
                      </span>
                      <span className="text-slate-400 dark:text-slate-500">
                        ({group.conducted})
                      </span>
                    </div>
                    <div className="col-span-3 sm:col-span-2 text-right font-mono text-sm font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
                      {formatPercentage(group.percentage)}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 dark:border-slate-800/70 bg-slate-50/60 dark:bg-slate-900/35 px-6 py-3">
                      <div className="divide-y divide-slate-200/60 dark:divide-slate-800/70">
                        {group.records.map((rec) => {
                          const sub = subjectsById.get(rec.subjectId);
                          return (
                            <div
                              key={rec.id}
                              onClick={() => onViewRecord(rec)}
                              className="flex cursor-pointer flex-wrap items-center justify-between gap-2 py-2 text-xs hover:text-[#5B4FE8] dark:hover:text-indigo-300 transition-colors"
                            >
                              <div className="min-w-0">
                                <span className="font-mono text-slate-500 dark:text-slate-400 mr-2.5">
                                  {formatDateDisplay(rec.date)}
                                </span>
                                <span className="font-medium text-slate-900 dark:text-slate-100">
                                  {sub?.name ?? 'Unknown'}
                                </span>
                                <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
                                <span className="text-slate-600 dark:text-slate-300">
                                  {rec.description}
                                </span>
                              </div>
                              <AttendanceStatusText status={rec.status} />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Detailed Matching Records Ledger */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Detailed records ledger
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Rows shown here match what is included when you click Export CSV.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            {filteredRecords.length} rows
          </span>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No matching records to display.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 pl-6 pr-4 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort('date')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      Date {renderSortIcon('date')}
                    </button>
                  </th>
                  <th className="py-3 px-4 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort('subject')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      Subject {renderSortIcon('subject')}
                    </button>
                  </th>
                  <th className="py-3 px-4 font-medium">Description</th>
                  <th className="py-3 px-4 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort('teacher')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      Teacher {renderSortIcon('teacher')}
                    </button>
                  </th>
                  <th className="py-3 pl-4 pr-6 text-right font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100"
                    >
                      Status {renderSortIcon('status')}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredRecords.map((rec) => {
                  const sub = subjectsById.get(rec.subjectId);
                  return (
                    <tr
                      key={rec.id}
                      onClick={() => onViewRecord(rec)}
                      className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 pl-6 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {formatDateDisplay(rec.date)}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap font-medium text-slate-900 dark:text-slate-100">
                        {sub?.name ?? 'Unknown'}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {rec.description}
                      </td>
                      <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {rec.teacher}
                      </td>
                      <td className="py-2.5 pl-4 pr-6 text-right">
                        <AttendanceStatusText status={rec.status} />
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
