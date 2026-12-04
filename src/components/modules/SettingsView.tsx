import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AppBackupPayload,
  StudentProfile,
  ThemeMode,
} from '../../types/attendance';
import { getTodayISO } from '../../utils/calculations';
import { getStorageUsageKB, parseBackupJSON } from '../../utils/storage';
import { Avatar } from '../ui/Avatar';

interface SettingsViewProps {
  profile: StudentProfile;
  theme: ThemeMode;
  subjectCount: number;
  recordCount: number;
  onSaveProfile: (profile: StudentProfile) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onRequestResetDemo: () => void;
  onRequestClearAll: () => void;
  onExportBackup: () => AppBackupPayload;
  onImportBackup: (payload: AppBackupPayload) => void;
  onNotifyError: (message: string) => void;
}

const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  theme,
  subjectCount,
  recordCount,
  onSaveProfile,
  onChangeTheme,
  onRequestResetDemo,
  onRequestClearAll,
  onExportBackup,
  onImportBackup,
  onNotifyError,
}) => {
  const [form, setForm] = useState<StudentProfile>(profile);
  const [errors, setErrors] = useState<Partial<Record<keyof StudentProfile, string>>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const storageKB = getStorageUsageKB();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof StudentProfile, string>> = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your full name.';
    if (form.university.trim().length < 2)
      nextErrors.university = 'Enter your university or institution name.';
    if (form.course.trim().length < 2)
      nextErrors.course = 'Enter your course and branch.';
    if (form.academicYear.trim().length < 2)
      nextErrors.academicYear = 'Enter your academic year.';
    if (!form.semester.trim()) nextErrors.semester = 'Select a semester.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSaveProfile({
      name: form.name.trim(),
      university: form.university.trim(),
      course: form.course.trim(),
      academicYear: form.academicYear.trim(),
      semester: form.semester.trim(),
      rollNumber: form.rollNumber.trim(),
    });
  };

  const handleDownloadJSON = () => {
    const payload = onExportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `attendease-backup-${getTodayISO()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onNotifyError('Backup file is too large (maximum 5 MB).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = parseBackupJSON(content);
      if (result.error || !result.data) {
        onNotifyError(result.error ?? 'Invalid backup file.');
        return;
      }
      onImportBackup(result.data);
    };
    reader.onerror = () => {
      onNotifyError('Could not read the selected file.');
    };
    reader.readAsText(file);
  };

  const inputBase =
    'h-10 w-full rounded-lg border bg-white dark:bg-slate-900 px-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors';
  const normalBorder = 'border-slate-200 dark:border-slate-700';
  const errorBorder = 'border-red-500 dark:border-red-500';

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Update your student profile, switch appearance themes, and manage browser local storage.
        </p>
      </div>

      {/* Student Profile Section */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
        <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800/80 px-6 py-5">
          <Avatar name={form.name || profile.name} sizeClass="h-14 w-14" textClass="text-base" />
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Student profile
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400 truncate">
              Displayed on your dashboard header, printed reports, and exported CSV files.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prof-name"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Student name <span className="text-red-500">*</span>
              </label>
              <input
                id="prof-name"
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, name: e.target.value }));
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                maxLength={80}
                className={`${inputBase} ${errors.name ? errorBorder : normalBorder}`}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="prof-roll"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                SRN / roll number
              </label>
              <input
                id="prof-roll"
                type="text"
                value={form.rollNumber}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, rollNumber: e.target.value }))
                }
                placeholder="e.g. R25EN042"
                maxLength={32}
                className={`${inputBase} font-mono ${normalBorder}`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="prof-univ"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              University name <span className="text-red-500">*</span>
            </label>
            <input
              id="prof-univ"
              type="text"
              value={form.university}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, university: e.target.value }));
                if (errors.university)
                  setErrors((prev) => ({ ...prev, university: undefined }));
              }}
              maxLength={120}
              className={`${inputBase} ${errors.university ? errorBorder : normalBorder}`}
            />
            {errors.university && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.university}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="prof-course"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Course and branch <span className="text-red-500">*</span>
            </label>
            <input
              id="prof-course"
              type="text"
              value={form.course}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, course: e.target.value }));
                if (errors.course)
                  setErrors((prev) => ({ ...prev, course: undefined }));
              }}
              maxLength={140}
              className={`${inputBase} ${errors.course ? errorBorder : normalBorder}`}
            />
            {errors.course && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.course}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prof-semester"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Semester <span className="text-red-500">*</span>
              </label>
              <select
                id="prof-semester"
                value={form.semester}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, semester: e.target.value }))
                }
                className={`${inputBase} ${errors.semester ? errorBorder : normalBorder}`}
              >
                {SEMESTERS.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prof-year"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Academic year <span className="text-red-500">*</span>
              </label>
              <input
                id="prof-year"
                type="text"
                value={form.academicYear}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, academicYear: e.target.value }));
                  if (errors.academicYear)
                    setErrors((prev) => ({ ...prev, academicYear: undefined }));
                }}
                placeholder="e.g. Second Year (2026–27)"
                maxLength={60}
                className={`${inputBase} ${errors.academicYear ? errorBorder : normalBorder}`}
              />
              {errors.academicYear && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.academicYear}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap"
            >
              <Save className="h-4 w-4" />
              Save profile
            </button>
          </div>
        </form>
      </section>

      {/* Appearance Section */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Appearance
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Choose between a crisp light workspace or a low-glare dark interface.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200/70 dark:border-slate-800 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              aria-pressed={theme === 'light'}
              className={`inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Sun className="h-4 w-4" />
              Light
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-slate-800 text-slate-50 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Moon className="h-4 w-4" />
              Dark
            </button>
          </div>
        </div>
      </section>

      {/* Local Storage & Data Management */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121826]">
        <div className="border-b border-slate-100 dark:border-slate-800/80 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Data & browser storage
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            All data is stored locally in your browser&apos;s Local Storage — no external server or
            paid API required.
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 px-6">
          {/* Storage snapshot */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm">
            <div>
              <p className="font-medium text-slate-900 dark:text-slate-100">
                Current saved data
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {subjectCount} {subjectCount === 1 ? 'subject' : 'subjects'} · {recordCount}{' '}
                {recordCount === 1 ? 'record' : 'records'} · {storageKB} KB stored locally
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadJSON}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON backup
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" />
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Reset Demo Data */}
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Reset demo data
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Restore SAGAR&apos;s sample REVA University profile, 5 subjects, and 74
                attendance records.
              </p>
            </div>
            <button
              type="button"
              onClick={onRequestResetDemo}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset demo data
            </button>
          </div>

          {/* Clear All Data */}
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-red-700 dark:text-red-400">
                Clear all attendance data
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Permanently remove all subjects and attendance records from this browser to start
                fresh.
              </p>
            </div>
            <button
              type="button"
              onClick={onRequestClearAll}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 px-3.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear all data
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
