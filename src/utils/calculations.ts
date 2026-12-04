import {
  AttendanceRecord,
  MonthlyOverviewPoint,
  OverallStats,
  StandingLevel,
  Subject,
  SubjectStats,
} from '../types/attendance';

export const TARGET_PERCENTAGE = 75;
export const GOOD_PERCENTAGE = 85;

/**
 * Calculate attendance percentage: (Present / Total Conducted) * 100
 */
export function calculatePercentage(present: number, conducted: number): number {
  if (conducted <= 0) return 0;
  return (present / conducted) * 100;
}

/**
 * Format percentage cleanly to 1 decimal place (or integer if .0)
 */
export function formatPercentage(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0.0%';
  return `${value.toFixed(decimals)}%`;
}

/**
 * Return attendance standing indicator based on official threshold brackets:
 * - >= 85%: Good
 * - 75% to 84.99%: Satisfactory
 * - < 75%: Low Attendance Warning
 */
export function getStanding(
  percentage: number,
  conducted: number
): { level: StandingLevel; label: string; shortLabel: string } {
  if (conducted === 0) {
    return { level: 'none', label: 'No classes yet', shortLabel: 'No data' };
  }
  if (percentage >= GOOD_PERCENTAGE) {
    return { level: 'good', label: 'Good', shortLabel: 'Good' };
  }
  if (percentage >= TARGET_PERCENTAGE) {
    return { level: 'satisfactory', label: 'Satisfactory', shortLabel: 'Satisfactory' };
  }
  return {
    level: 'warning',
    label: 'Low Attendance Warning',
    shortLabel: 'Low Warning',
  };
}

/**
 * Minimum additional consecutive classes needed to reach `targetPct` (default 75%),
 * assuming all future classes are attended.
 *
 * Solves (present + x) / (conducted + x) >= targetPct / 100
 * => x >= (target * conducted - present) / (1 - target)
 * For exact 75% (3/4): x = max(0, 3 * conducted - 4 * present)
 */
export function calculateClassesNeeded(
  present: number,
  conducted: number,
  targetPct = TARGET_PERCENTAGE
): number {
  if (conducted === 0) return 0;
  if (targetPct >= 100) {
    return present === conducted ? 0 : Infinity;
  }
  if (targetPct <= 0) return 0;

  // Exact integer arithmetic for the primary 75% rule to eliminate float rounding bugs
  if (targetPct === 75) {
    return Math.max(0, 3 * conducted - 4 * present);
  }

  const currentPct = calculatePercentage(present, conducted);
  if (currentPct >= targetPct) return 0;

  const t = targetPct / 100;
  const raw = (t * conducted - present) / (1 - t);
  const candidate = Math.ceil(raw - 1e-10);
  return Math.max(0, candidate);
}

/**
 * Maximum consecutive future classes a student can miss while remaining >= targetPct.
 * Solves present / (conducted + y) >= t => y <= (present / t) - conducted
 */
export function calculateSafeToMiss(
  present: number,
  conducted: number,
  targetPct = TARGET_PERCENTAGE
): number {
  if (conducted === 0 || targetPct <= 0) return 0;
  if (targetPct === 75) {
    if (4 * present < 3 * conducted) return 0;
    return Math.floor((4 * present - 3 * conducted) / 3);
  }
  const t = targetPct / 100;
  if (present / conducted < t) return 0;
  return Math.max(0, Math.floor(present / t - conducted + 1e-10));
}

export function computeSubjectStats(
  subject: Subject,
  records: AttendanceRecord[]
): SubjectStats {
  const subjectRecords = records.filter((r) => r.subjectId === subject.id);
  const conducted = subjectRecords.length;
  const present = subjectRecords.filter((r) => r.status === 'Present').length;
  const absent = conducted - present;
  const percentage = calculatePercentage(present, conducted);
  const standingInfo = getStanding(percentage, conducted);
  const classesNeededFor75 = calculateClassesNeeded(present, conducted, TARGET_PERCENTAGE);
  const safeToMissFor75 = calculateSafeToMiss(present, conducted, TARGET_PERCENTAGE);
  const projectedPctAfterRecovery =
    classesNeededFor75 > 0
      ? calculatePercentage(present + classesNeededFor75, conducted + classesNeededFor75)
      : percentage;

  return {
    subject,
    conducted,
    present,
    absent,
    percentage,
    standing: standingInfo.level,
    standingLabel: standingInfo.label,
    classesNeededFor75,
    safeToMissFor75,
    projectedPctAfterRecovery,
  };
}

export function computeAllSubjectStats(
  subjects: Subject[],
  records: AttendanceRecord[]
): SubjectStats[] {
  return subjects.map((subject) => computeSubjectStats(subject, records));
}

export function computeOverallStats(
  subjects: Subject[],
  records: AttendanceRecord[]
): OverallStats {
  const validSubjectIds = new Set(subjects.map((s) => s.id));
  const validRecords = records.filter((r) => validSubjectIds.has(r.subjectId));
  const conducted = validRecords.length;
  const present = validRecords.filter((r) => r.status === 'Present').length;
  const absent = conducted - present;
  const percentage = calculatePercentage(present, conducted);
  const standingInfo = getStanding(percentage, conducted);
  const allSubjectStats = computeAllSubjectStats(subjects, validRecords);
  const lowAttendanceSubjects = allSubjectStats
    .filter((s) => s.conducted > 0 && s.percentage < TARGET_PERCENTAGE)
    .sort((a, b) => a.percentage - b.percentage);

  return {
    totalSubjects: subjects.length,
    conducted,
    present,
    absent,
    percentage,
    standing: standingInfo.level,
    standingLabel: standingInfo.label,
    classesNeededFor75: calculateClassesNeeded(present, conducted, TARGET_PERCENTAGE),
    safeToMissFor75: calculateSafeToMiss(present, conducted, TARGET_PERCENTAGE),
    lowAttendanceSubjects,
  };
}

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTH_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatMonthKey(monthKey: string): { label: string; shortLabel: string } {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return { label: monthKey, shortLabel: monthKey };
  return {
    label: `${MONTH_SHORT[m - 1]} ${y}`,
    shortLabel: MONTH_SHORT[m - 1],
  };
}

export function formatMonthLong(year: number, monthIndex: number): string {
  return `${MONTH_LONG[monthIndex]} ${year}`;
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${String(d).padStart(2, '0')} ${MONTH_SHORT[m - 1]} ${y}`;
}

export function formatDateLong(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
  return `${weekday}, ${d} ${MONTH_LONG[m - 1]} ${y}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toISODate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function computeMonthlyOverview(
  records: AttendanceRecord[]
): MonthlyOverviewPoint[] {
  const buckets = new Map<string, { present: number; absent: number }>();

  for (const record of records) {
    const monthKey = record.date.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(monthKey)) continue;
    const current = buckets.get(monthKey) ?? { present: 0, absent: 0 };
    if (record.status === 'Present') {
      current.present += 1;
    } else {
      current.absent += 1;
    }
    buckets.set(monthKey, current);
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, counts]) => {
      const conducted = counts.present + counts.absent;
      const { label, shortLabel } = formatMonthKey(monthKey);
      return {
        monthKey,
        label,
        shortLabel,
        conducted,
        present: counts.present,
        absent: counts.absent,
        percentage: calculatePercentage(counts.present, conducted),
      };
    });
}

export interface GroupedPeriodSummary {
  key: string;
  label: string;
  sublabel: string;
  conducted: number;
  present: number;
  absent: number;
  percentage: number;
  records: AttendanceRecord[];
}

export function groupRecordsByDay(records: AttendanceRecord[]): GroupedPeriodSummary[] {
  const map = new Map<string, AttendanceRecord[]>();
  for (const r of records) {
    const list = map.get(r.date) ?? [];
    list.push(r);
    map.set(r.date, list);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, list]) => {
      const present = list.filter((r) => r.status === 'Present').length;
      const conducted = list.length;
      return {
        key: date,
        label: formatDateDisplay(date),
        sublabel: formatDateLong(date).split(',')[0],
        conducted,
        present,
        absent: conducted - present,
        percentage: calculatePercentage(present, conducted),
        records: list,
      };
    });
}

export function getWeekStartISO(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay(); // 0=Sun, 1=Mon
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return toISODate(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

export function addDaysISO(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toISODate(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

export function groupRecordsByWeek(records: AttendanceRecord[]): GroupedPeriodSummary[] {
  const map = new Map<string, AttendanceRecord[]>();
  for (const r of records) {
    const weekStart = getWeekStartISO(r.date);
    const list = map.get(weekStart) ?? [];
    list.push(r);
    map.set(weekStart, list);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([weekStart, list]) => {
      const weekEnd = addDaysISO(weekStart, 6);
      const present = list.filter((r) => r.status === 'Present').length;
      const conducted = list.length;
      return {
        key: weekStart,
        label: `${formatDateDisplay(weekStart)} – ${formatDateDisplay(weekEnd)}`,
        sublabel: `Week of ${formatDateDisplay(weekStart)}`,
        conducted,
        present,
        absent: conducted - present,
        percentage: calculatePercentage(present, conducted),
        records: list,
      };
    });
}

export function groupRecordsByMonth(records: AttendanceRecord[]): GroupedPeriodSummary[] {
  const map = new Map<string, AttendanceRecord[]>();
  for (const r of records) {
    const monthKey = r.date.slice(0, 7);
    const list = map.get(monthKey) ?? [];
    list.push(r);
    map.set(monthKey, list);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, list]) => {
      const [y, m] = monthKey.split('-').map(Number);
      const present = list.filter((r) => r.status === 'Present').length;
      const conducted = list.length;
      return {
        key: monthKey,
        label: y && m ? formatMonthLong(y, m - 1) : monthKey,
        sublabel: monthKey,
        conducted,
        present,
        absent: conducted - present,
        percentage: calculatePercentage(present, conducted),
        records: list,
      };
    });
}

/**
 * Safely escape a value for RFC-4180 CSV export.
 */
function escapeCSV(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCSV(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const lines = [
    headers.map(escapeCSV).join(','),
    ...rows.map((row) => row.map(escapeCSV).join(',')),
  ];
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
