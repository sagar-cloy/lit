export type AttendanceStatus = 'Present' | 'Absent';

export type StandingLevel = 'good' | 'satisfactory' | 'warning' | 'none';

export type ThemeMode = 'light' | 'dark';

export type AppModule =
  | 'dashboard'
  | 'subjects'
  | 'attendance'
  | 'calculator'
  | 'reports'
  | 'calendar'
  | 'settings';

export interface Subject {
  id: string;
  name: string;
  code: string;
  faculty: string;
  semester: string;
  totalClasses: number;
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  description: string;
  status: AttendanceStatus;
  teacher: string;
  remarks: string;
  createdAt: string;
}

export interface StudentProfile {
  name: string;
  university: string;
  course: string;
  academicYear: string;
  semester: string;
  rollNumber: string;
}

export interface SubjectStats {
  subject: Subject;
  conducted: number;
  present: number;
  absent: number;
  percentage: number;
  standing: StandingLevel;
  standingLabel: string;
  classesNeededFor75: number;
  safeToMissFor75: number;
  projectedPctAfterRecovery: number;
}

export interface OverallStats {
  totalSubjects: number;
  conducted: number;
  present: number;
  absent: number;
  percentage: number;
  standing: StandingLevel;
  standingLabel: string;
  classesNeededFor75: number;
  safeToMissFor75: number;
  lowAttendanceSubjects: SubjectStats[];
}

export interface MonthlyOverviewPoint {
  monthKey: string; // YYYY-MM
  label: string; // e.g. Sep 2026
  shortLabel: string; // e.g. Sep
  conducted: number;
  present: number;
  absent: number;
  percentage: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface AppBackupPayload {
  version: number;
  exportedAt: string;
  profile: StudentProfile;
  subjects: Subject[];
  records: AttendanceRecord[];
}
