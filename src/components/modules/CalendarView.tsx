import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
} from 'lucide-react';
import { AttendanceRecord, Subject } from '../../types/attendance';
import {
  calculatePercentage,
  formatDateLong,
  formatMonthLong,
  formatPercentage,
  getTodayISO,
  toISODate,
} from '../../utils/calculations';
import { AttendanceStatusText } from '../ui/StatusText';

interface CalendarViewProps {
  records: AttendanceRecord[];
  subjects: Subject[];
  subjectsById: Map<string, Subject>;
  initialMonthKey?: string | null;
  onAddRecordForDate: (date: string) => void;
  onEditRecord: (record: AttendanceRecord) => void;
  onDeleteRecord: (record: AttendanceRecord) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  records,
  subjects,
  subjectsById,
  initialMonthKey,
  onAddRecordForDate,
  onEditRecord,
  onDeleteRecord,
}) => {
  const todayISO = getTodayISO();
  const [todayY, todayM] = todayISO.split('-').map(Number);

  const [viewYear, setViewYear] = useState<number>(todayY);
  const [viewMonth, setViewMonth] = useState<number>(todayM - 1); // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const lastConsumedMonthRef = React.useRef<string | null>(null);

  useEffect(() => {
    if (
      !initialMonthKey ||
      !/^\d{4}-\d{2}$/.test(initialMonthKey) ||
      lastConsumedMonthRef.current === initialMonthKey
    ) {
      return;
    }
    lastConsumedMonthRef.current = initialMonthKey;
    const [y, m] = initialMonthKey.split('-').map(Number);
    if (y && m >= 1 && m <= 12) {
      setViewYear(y);
      setViewMonth(m - 1);
      const monthRec = records
        .filter((r) => r.date.startsWith(initialMonthKey))
        .sort((a, b) => b.date.localeCompare(a.date))[0];
      setSelectedDate(monthRec?.date ?? toISODate(y, m - 1, 1));
    }
  }, [initialMonthKey, records]);

  const filteredRecords = useMemo(() => {
    if (subjectFilter === 'all') return records;
    return records.filter((r) => r.subjectId === subjectFilter);
  }, [records, subjectFilter]);

  const recordsByDate = useMemo(() => {
    const map = new Map<string, AttendanceRecord[]>();
    for (const rec of filteredRecords) {
      const list = map.get(rec.date) ?? [];
      list.push(rec);
      map.set(rec.date, list);
    }
    return map;
  }, [filteredRecords]);

  const activeMonthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  const monthSummary = useMemo(() => {
    const monthRecs = filteredRecords.filter((r) => r.date.startsWith(activeMonthKey));
    const present = monthRecs.filter((r) => r.status === 'Present').length;
    const absent = monthRecs.length - present;
    return {
      conducted: monthRecs.length,
      present,
      absent,
      percentage: calculatePercentage(present, monthRecs.length),
    };
  }, [filteredRecords, activeMonthKey]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{
      dateISO: string;
      dayNumber: number;
      inCurrentMonth: boolean;
    }> = [];

    // Leading days from previous month
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
      const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({
        dateISO: toISODate(prevYear, prevMonth, dayNum),
        dayNumber: dayNum,
        inCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        dateISO: toISODate(viewYear, viewMonth, d),
        dayNumber: d,
        inCurrentMonth: true,
      });
    }

    // Trailing days to complete 5 or 6 full weeks
    const remaining = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
    const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
    const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
    for (let d = 1; d <= remaining; d++) {
      cells.push({
        dateISO: toISODate(nextYear, nextMonth, d),
        dayNumber: d,
        inCurrentMonth: false,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(todayY);
    setViewMonth(todayM - 1);
    setSelectedDate(todayISO);
  };

  const selectedRecords = recordsByDate.get(selectedDate) ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Attendance calendar
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Browse class attendance day by day, spot absences quickly, and log sessions on any
            date.
          </p>
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label="Filter calendar by subject"
          className="h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm text-slate-700 dark:text-slate-200 self-start sm:self-auto"
        >
          <option value="all">All subjects</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.name} ({sub.code})
            </option>
          ))}
        </select>
      </div>

      {/* Main Split: Calendar Grid + Selected Date Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <section className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
          {/* Calendar Controls Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 px-5 py-4">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 min-w-[155px]">
                {formatMonthLong(viewYear, viewMonth)}
              </h2>
              <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                <button
                  type="button"
                  onClick={goPrevMonth}
                  aria-label="Previous month"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-l-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goToday}
                  className="h-8 border-x border-slate-200 dark:border-slate-700 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label="Next month"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-r-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              <span>{monthSummary.conducted} classes</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
              <span className="text-emerald-700 dark:text-emerald-400">
                {monthSummary.present}P
              </span>
              <span className="text-red-600 dark:text-red-400">{monthSummary.absent}A</span>
              {monthSummary.conducted > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {formatPercentage(monthSummary.percentage)}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Weekday labels */}
          <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800/80 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2.5">
                {day}
              </div>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/70">
            {calendarCells.map((cell) => {
              const dayRecords = recordsByDate.get(cell.dateISO) ?? [];
              const presentCount = dayRecords.filter((r) => r.status === 'Present').length;
              const absentCount = dayRecords.length - presentCount;
              const isSelected = cell.dateISO === selectedDate;
              const isToday = cell.dateISO === todayISO;

              return (
                <button
                  key={cell.dateISO}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.dateISO);
                    if (!cell.inCurrentMonth) {
                      const [y, m] = cell.dateISO.split('-').map(Number);
                      setViewYear(y);
                      setViewMonth(m - 1);
                    }
                  }}
                  aria-label={`${formatDateLong(cell.dateISO)}${
                    dayRecords.length > 0
                      ? `, ${presentCount} present, ${absentCount} absent`
                      : ', no classes'
                  }`}
                  className={`relative flex min-h-[76px] sm:min-h-[88px] flex-col items-start justify-between p-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-indigo-50/80 dark:bg-indigo-950/40 ring-1 ring-inset ring-[#5B4FE8] dark:ring-indigo-400 z-10'
                      : cell.inCurrentMonth
                        ? 'bg-white dark:bg-[#121826] hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        : 'bg-slate-50/60 dark:bg-slate-900/35 text-slate-400 dark:text-slate-600 hover:bg-slate-100/70 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs tabular-nums ${
                      isToday
                        ? 'bg-[#5B4FE8] font-semibold text-white'
                        : isSelected
                          ? 'font-semibold text-[#5B4FE8] dark:text-indigo-300'
                          : cell.inCurrentMonth
                            ? 'font-medium text-slate-800 dark:text-slate-200'
                            : 'text-slate-400 dark:text-slate-600'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>

                  {dayRecords.length > 0 && (
                    <div className="mt-auto w-full space-y-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[11px] leading-none tabular-nums">
                        {presentCount > 0 && (
                          <span className="font-medium text-emerald-700 dark:text-emerald-400">
                            {presentCount}P
                          </span>
                        )}
                        {absentCount > 0 && (
                          <span className="font-medium text-red-600 dark:text-red-400">
                            {absentCount}A
                          </span>
                        )}
                      </div>
                      {/* Crisp proportional indicator bar (color + text above) */}
                      <div className="flex h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        {presentCount > 0 && (
                          <span
                            className="h-full bg-emerald-600 dark:bg-emerald-400"
                            style={{
                              width: `${(presentCount / dayRecords.length) * 100}%`,
                            }}
                          />
                        )}
                        {absentCount > 0 && (
                          <span
                            className="h-full bg-red-600 dark:bg-red-400"
                            style={{
                              width: `${(absentCount / dayRecords.length) * 100}%`,
                            }}
                          />
                        )}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Calendar Legend */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 dark:border-slate-800/80 px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-3.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span className="font-mono text-emerald-700 dark:text-emerald-400">P</span> Present
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-3.5 rounded-full bg-red-600 dark:bg-red-400" />
              <span className="font-mono text-red-600 dark:text-red-400">A</span> Absent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-[#5B4FE8]" />
              Today
            </span>
          </div>
        </section>

        {/* Selected Date Detail Panel */}
        <aside className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
          <div className="border-b border-slate-100 dark:border-slate-800/80 px-5 py-4">
            <p className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums">
              {selectedDate}
            </p>
            <h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-50">
              {formatDateLong(selectedDate)}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {selectedRecords.length === 0
                ? 'No classes logged on this date.'
                : `${selectedRecords.length} ${
                    selectedRecords.length === 1 ? 'class' : 'classes'
                  } recorded`}
            </p>
          </div>

          <div className="p-5">
            {selectedRecords.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Nothing recorded for this date yet.
                </p>
                <button
                  type="button"
                  onClick={() => onAddRecordForDate(selectedDate)}
                  className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap"
                >
                  <CalendarPlus className="h-4 w-4" />
                  Log class for this date
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {selectedRecords.map((rec) => {
                    const sub = subjectsById.get(rec.subjectId);
                    return (
                      <div key={rec.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {sub?.name ?? 'Unknown subject'}
                            </p>
                            {sub && (
                              <p className="font-mono text-xs text-slate-400 dark:text-slate-500">
                                {sub.code}
                              </p>
                            )}
                          </div>
                          <AttendanceStatusText status={rec.status} />
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-snug">
                          {rec.description}
                        </p>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {rec.teacher}
                          {rec.remarks && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span className="italic">{rec.remarks}</span>
                            </>
                          )}
                        </p>

                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => onEditRecord(rec)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#5B4FE8] dark:hover:text-indigo-300 transition-colors"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="h-3 w-3" />
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4">
                  <button
                    type="button"
                    onClick={() => onAddRecordForDate(selectedDate)}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <CalendarPlus className="h-4 w-4 text-[#5B4FE8] dark:text-indigo-400" />
                    Log another class
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
