import { DEFAULT_PROFILE, DEMO_RECORDS, DEMO_SUBJECTS } from '../data/demoData';
import {
  AppBackupPayload,
  AttendanceRecord,
  StudentProfile,
  Subject,
  ThemeMode,
} from '../types/attendance';

export const STORAGE_KEYS = {
  SUBJECTS: 'attendease_subjects_v1',
  RECORDS: 'attendease_records_v1',
  PROFILE: 'attendease_profile_v1',
  THEME: 'attendease_theme_v1',
  INITIALIZED: 'attendease_initialized_v1',
} as const;

export interface LoadedState {
  subjects: Subject[];
  records: AttendanceRecord[];
  profile: StudentProfile;
  theme: ThemeMode;
  error?: string;
}

function isValidSubject(item: unknown): item is Subject {
  if (!item || typeof item !== 'object') return false;
  const s = item as Record<string, unknown>;
  return (
    typeof s.id === 'string' &&
    s.id.length > 0 &&
    typeof s.name === 'string' &&
    typeof s.code === 'string' &&
    typeof s.faculty === 'string' &&
    typeof s.semester === 'string' &&
    typeof s.totalClasses === 'number' &&
    Number.isFinite(s.totalClasses)
  );
}

function isValidRecord(item: unknown): item is AttendanceRecord {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    r.id.length > 0 &&
    typeof r.subjectId === 'string' &&
    typeof r.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
    typeof r.description === 'string' &&
    (r.status === 'Present' || r.status === 'Absent') &&
    typeof r.teacher === 'string'
  );
}

function isValidProfile(item: unknown): item is StudentProfile {
  if (!item || typeof item !== 'object') return false;
  const p = item as Record<string, unknown>;
  return (
    typeof p.name === 'string' &&
    typeof p.university === 'string' &&
    typeof p.course === 'string' &&
    typeof p.academicYear === 'string' &&
    typeof p.semester === 'string'
  );
}

export function loadInitialState(): LoadedState {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    const theme: ThemeMode = savedTheme === 'dark' ? 'dark' : 'light';

    if (!initialized) {
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(DEMO_SUBJECTS));
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(DEMO_RECORDS));
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      return {
        subjects: DEMO_SUBJECTS,
        records: DEMO_RECORDS,
        profile: DEFAULT_PROFILE,
        theme,
      };
    }

    const rawSubjects = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
    const rawRecords = localStorage.getItem(STORAGE_KEYS.RECORDS);
    const rawProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);

    const parsedSubjects = rawSubjects ? JSON.parse(rawSubjects) : [];
    const parsedRecords = rawRecords ? JSON.parse(rawRecords) : [];
    const parsedProfile = rawProfile ? JSON.parse(rawProfile) : DEFAULT_PROFILE;

    const subjects: Subject[] = Array.isArray(parsedSubjects)
      ? parsedSubjects.filter(isValidSubject)
      : DEMO_SUBJECTS;

    const subjectIds = new Set(subjects.map((s) => s.id));
    const records: AttendanceRecord[] = Array.isArray(parsedRecords)
      ? parsedRecords
          .filter(isValidRecord)
          .filter((r) => subjectIds.has(r.subjectId))
          .map((r) => ({ ...r, remarks: typeof r.remarks === 'string' ? r.remarks : '' }))
      : [];

    const rawLoadedProfile: StudentProfile = isValidProfile(parsedProfile)
      ? {
          ...DEFAULT_PROFILE,
          ...parsedProfile,
          rollNumber:
            typeof parsedProfile.rollNumber === 'string'
              ? parsedProfile.rollNumber
              : DEFAULT_PROFILE.rollNumber,
        }
      : DEFAULT_PROFILE;

    const profile: StudentProfile =
      rawLoadedProfile.name === 'Shivakumar' &&
      rawLoadedProfile.university === DEFAULT_PROFILE.university
        ? { ...rawLoadedProfile, name: DEFAULT_PROFILE.name }
        : rawLoadedProfile;

    if (profile.name !== rawLoadedProfile.name) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    }

    return { subjects, records, profile, theme };
  } catch {
    return {
      subjects: DEMO_SUBJECTS,
      records: DEMO_RECORDS,
      profile: DEFAULT_PROFILE,
      theme: 'light',
      error: 'Saved browser storage could not be parsed. Loaded default demonstration data.',
    };
  }
}

export function saveSubjects(subjects: Subject[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return true;
  } catch {
    return false;
  }
}

export function saveRecords(records: AttendanceRecord[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return true;
  } catch {
    return false;
  }
}

export function saveProfile(profile: StudentProfile): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return true;
  } catch {
    return false;
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function getStorageUsageKB(): number {
  try {
    let totalChars = 0;
    Object.values(STORAGE_KEYS).forEach((key) => {
      const value = localStorage.getItem(key);
      if (value) totalChars += key.length + value.length;
    });
    return Math.round(((totalChars * 2) / 1024) * 10) / 10;
  } catch {
    return 0;
  }
}

export function parseBackupJSON(raw: string): {
  data?: AppBackupPayload;
  error?: string;
} {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { error: 'Backup file does not contain a valid JSON object.' };
    }
    if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.records)) {
      return { error: 'Backup file is missing subjects or attendance records arrays.' };
    }

    const subjects = parsed.subjects.filter(isValidSubject);
    const subjectIds = new Set(subjects.map((s) => s.id));
    const seenPairs = new Set<string>();
    const records: AttendanceRecord[] = [];

    for (const item of parsed.records) {
      if (!isValidRecord(item) || !subjectIds.has(item.subjectId)) continue;
      const pairKey = `${item.subjectId}__${item.date}`;
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);
      records.push({
        ...item,
        remarks: typeof item.remarks === 'string' ? item.remarks : '',
        createdAt:
          typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      });
    }

    const profile = isValidProfile(parsed.profile)
      ? {
          ...DEFAULT_PROFILE,
          ...parsed.profile,
          rollNumber:
            typeof parsed.profile.rollNumber === 'string'
              ? parsed.profile.rollNumber
              : DEFAULT_PROFILE.rollNumber,
        }
      : DEFAULT_PROFILE;

    return {
      data: {
        version: 1,
        exportedAt:
          typeof parsed.exportedAt === 'string'
            ? parsed.exportedAt
            : new Date().toISOString(),
        profile,
        subjects,
        records,
      },
    };
  } catch {
    return { error: 'Could not read JSON file. Please select a valid AttendEase backup.' };
  }
}
