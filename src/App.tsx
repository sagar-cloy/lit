import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Menu } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import {
  AttendanceFormValues,
  AttendanceModal,
} from './components/modals/AttendanceModal';
import { RecordDetailModal } from './components/modals/RecordDetailModal';
import { SubjectDetailModal } from './components/modals/SubjectDetailModal';
import { SubjectFormValues, SubjectModal } from './components/modals/SubjectModal';
import { AttendanceView } from './components/modules/AttendanceView';
import { CalculatorView } from './components/modules/CalculatorView';
import { CalendarView } from './components/modules/CalendarView';
import { DashboardView } from './components/modules/DashboardView';
import { ReportsView } from './components/modules/ReportsView';
import { SettingsView } from './components/modules/SettingsView';
import { SubjectsView } from './components/modules/SubjectsView';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { ToastContainer } from './components/ui/ToastContainer';
import { DEFAULT_PROFILE, DEMO_RECORDS, DEMO_SUBJECTS } from './data/demoData';
import {
  AppBackupPayload,
  AppModule,
  AttendanceRecord,
  StudentProfile,
  Subject,
  SubjectStats,
  ThemeMode,
  ToastMessage,
} from './types/attendance';
import {
  computeAllSubjectStats,
  computeMonthlyOverview,
  computeOverallStats,
  formatDateDisplay,
  generateId,
} from './utils/calculations';
import {
  loadInitialState,
  saveProfile,
  saveRecords,
  saveSubjects,
  saveTheme,
} from './utils/storage';

const MODULE_LABELS: Record<AppModule, string> = {
  dashboard: 'Dashboard',
  subjects: 'Subjects',
  attendance: 'Attendance',
  calculator: 'Calculator',
  reports: 'Reports',
  calendar: 'Calendar',
  settings: 'Settings',
};

export default function App() {
  const [initial] = useState(() => loadInitialState());
  const [subjects, setSubjects] = useState<Subject[]>(initial.subjects);
  const [records, setRecords] = useState<AttendanceRecord[]>(initial.records);
  const [profile, setProfile] = useState<StudentProfile>(initial.profile);
  const [theme, setTheme] = useState<ThemeMode>(initial.theme);

  const [activeModule, setActiveModule] = useState<AppModule>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [calendarJumpMonth, setCalendarJumpMonth] = useState<string | null>(null);

  // Modal states
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [inspectingSubjectId, setInspectingSubjectId] = useState<string | null>(null);

  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [attendanceDefaultSubjectId, setAttendanceDefaultSubjectId] = useState<
    string | undefined
  >(undefined);
  const [attendanceDefaultDate, setAttendanceDefaultDate] = useState<string | undefined>(
    undefined
  );
  const [viewingRecordId, setViewingRecordId] = useState<string | null>(null);

  // Confirmation dialog states
  const [subjectToDelete, setSubjectToDelete] = useState<SubjectStats | null>(null);
  const [recordToDelete, setRecordToDelete] = useState<AttendanceRecord | null>(null);
  const [confirmResetDemo, setConfirmResetDemo] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Toast feedback stack
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Warn once if localStorage had corrupted payload on boot
  useEffect(() => {
    if (initial.error) {
      pushToast('error', 'Storage recovery notice', initial.error);
    }
  }, [initial.error, pushToast]);

  // Keep <html> class and localStorage synced with active theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist domain collections safely
  useEffect(() => {
    const ok = saveSubjects(subjects);
    if (!ok) {
      pushToast('error', 'Could not save subjects', 'Browser Local Storage may be full or restricted.');
    }
  }, [subjects, pushToast]);

  useEffect(() => {
    const ok = saveRecords(records);
    if (!ok) {
      pushToast('error', 'Could not save attendance', 'Browser Local Storage may be full or restricted.');
    }
  }, [records, pushToast]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  // Derived dynamic computations (never hardcoded!)
  const subjectsById = useMemo(() => {
    const map = new Map<string, Subject>();
    subjects.forEach((s) => map.set(s.id, s));
    return map;
  }, [subjects]);

  const subjectStats = useMemo(
    () => computeAllSubjectStats(subjects, records),
    [subjects, records]
  );

  const subjectStatsById = useMemo(() => {
    const map = new Map<string, SubjectStats>();
    subjectStats.forEach((s) => map.set(s.subject.id, s));
    return map;
  }, [subjectStats]);

  const overallStats = useMemo(
    () => computeOverallStats(subjects, records),
    [subjects, records]
  );

  const monthlyOverview = useMemo(
    () => computeMonthlyOverview(records),
    [records]
  );

  const recentRecords = useMemo(
    () =>
      [...records]
        .sort((a, b) => {
          const cmp = b.date.localeCompare(a.date);
          return cmp !== 0 ? cmp : b.createdAt.localeCompare(a.createdAt);
        })
        .slice(0, 6),
    [records]
  );

  // Subject CRUD handlers
  const openAddSubject = () => {
    setEditingSubject(null);
    setSubjectModalOpen(true);
  };

  const openEditSubject = (stats: SubjectStats) => {
    setEditingSubject(stats.subject);
    setSubjectModalOpen(true);
  };

  const handleSaveSubject = (values: SubjectFormValues) => {
    if (editingSubject) {
      setSubjects((prev) =>
        prev.map((s) => (s.id === editingSubject.id ? { ...s, ...values } : s))
      );
      pushToast('success', 'Subject updated', `${values.name} (${values.code}) saved.`);
    } else {
      const next: Subject = {
        id: generateId('sub'),
        ...values,
        createdAt: new Date().toISOString(),
      };
      setSubjects((prev) => [...prev, next]);
      pushToast('success', 'Subject added', `${values.name} (${values.code}) registered.`);
    }
    setEditingSubject(null);
  };

  const handleConfirmDeleteSubject = () => {
    if (!subjectToDelete) return;
    const { subject, conducted } = subjectToDelete;
    setSubjects((prev) => prev.filter((s) => s.id !== subject.id));
    setRecords((prev) => prev.filter((r) => r.subjectId !== subject.id));
    if (inspectingSubjectId === subject.id) {
      setInspectingSubjectId(null);
    }
    pushToast(
      'info',
      'Subject deleted',
      conducted > 0
        ? `Removed ${subject.name} and ${conducted} associated attendance ${
            conducted === 1 ? 'record' : 'records'
          }.`
        : `Removed ${subject.name}.`
    );
    setSubjectToDelete(null);
  };

  // Attendance CRUD handlers
  const openAddAttendance = (subjectId?: string, date?: string) => {
    setEditingRecord(null);
    setAttendanceDefaultSubjectId(subjectId);
    setAttendanceDefaultDate(date);
    setAttendanceModalOpen(true);
  };

  const openEditAttendance = (record: AttendanceRecord) => {
    setEditingRecord(record);
    setAttendanceDefaultSubjectId(undefined);
    setAttendanceDefaultDate(undefined);
    setAttendanceModalOpen(true);
  };

  const handleSaveAttendance = (values: AttendanceFormValues) => {
    // Extra safety check against duplicate (subjectId, date)
    const duplicate = records.find(
      (r) =>
        r.subjectId === values.subjectId &&
        r.date === values.date &&
        r.id !== editingRecord?.id
    );
    if (duplicate) {
      pushToast(
        'error',
        'Duplicate entry blocked',
        `A record already exists for that subject on ${formatDateDisplay(values.date)}.`
      );
      return;
    }

    const subjectName = subjectsById.get(values.subjectId)?.name ?? 'Subject';

    if (editingRecord) {
      setRecords((prev) =>
        prev.map((r) => (r.id === editingRecord.id ? { ...r, ...values } : r))
      );
      pushToast(
        'success',
        'Attendance updated',
        `${subjectName} · ${formatDateDisplay(values.date)} marked ${values.status}.`
      );
    } else {
      const next: AttendanceRecord = {
        id: generateId('rec'),
        ...values,
        createdAt: new Date().toISOString(),
      };
      setRecords((prev) => [next, ...prev]);
      pushToast(
        'success',
        'Attendance logged',
        `${subjectName} · ${formatDateDisplay(values.date)} marked ${values.status}.`
      );
    }
    setEditingRecord(null);
  };

  const handleToggleRecordStatus = (record: AttendanceRecord) => {
    const nextStatus = record.status === 'Present' ? 'Absent' : 'Present';
    setRecords((prev) =>
      prev.map((r) => (r.id === record.id ? { ...r, status: nextStatus } : r))
    );
    const subjectName = subjectsById.get(record.subjectId)?.name ?? 'Class';
    pushToast(
      'success',
      `Marked ${nextStatus}`,
      `${subjectName} · ${formatDateDisplay(record.date)}`
    );
  };

  const handleConfirmDeleteRecord = () => {
    if (!recordToDelete) return;
    const subName = subjectsById.get(recordToDelete.subjectId)?.name ?? 'Record';
    const dateLabel = formatDateDisplay(recordToDelete.date);
    setRecords((prev) => prev.filter((r) => r.id !== recordToDelete.id));
    if (viewingRecordId === recordToDelete.id) {
      setViewingRecordId(null);
    }
    pushToast('info', 'Attendance record deleted', `${subName} · ${dateLabel}`);
    setRecordToDelete(null);
  };

  // Settings & Storage handlers
  const handleSaveProfile = (nextProfile: StudentProfile) => {
    setProfile(nextProfile);
    pushToast('success', 'Profile saved', `${nextProfile.name} · ${nextProfile.university}`);
  };

  const handleResetDemo = () => {
    setSubjects(DEMO_SUBJECTS);
    setRecords(DEMO_RECORDS);
    setProfile(DEFAULT_PROFILE);
    setInspectingSubjectId(null);
    setViewingRecordId(null);
    pushToast(
      'success',
      'Demo data restored',
      'Loaded SAGAR’s sample REVA University subjects and 74 attendance records.'
    );
  };

  const handleClearAll = () => {
    setSubjects([]);
    setRecords([]);
    setInspectingSubjectId(null);
    setViewingRecordId(null);
    pushToast('info', 'All data cleared', 'Subjects and attendance records have been removed.');
  };

  const handleExportBackup = (): AppBackupPayload => {
    pushToast('success', 'JSON backup exported', `${subjects.length} subjects and ${records.length} records saved.`);
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      subjects,
      records,
    };
  };

  const handleImportBackup = (payload: AppBackupPayload) => {
    setSubjects(payload.subjects);
    setRecords(payload.records);
    setProfile(payload.profile);
    pushToast(
      'success',
      'Backup imported',
      `Loaded ${payload.subjects.length} subjects and ${payload.records.length} attendance records.`
    );
  };

  const handleJumpToCalendarMonth = (monthKey: string) => {
    setCalendarJumpMonth(monthKey);
    setActiveModule('calendar');
  };

  const inspectedStats = inspectingSubjectId
    ? subjectStatsById.get(inspectingSubjectId) ?? null
    : null;
  const inspectedRecords = useMemo(
    () =>
      inspectingSubjectId
        ? records.filter((r) => r.subjectId === inspectingSubjectId)
        : [],
    [inspectingSubjectId, records]
  );

  const viewingRecord = viewingRecordId
    ? records.find((r) => r.id === viewingRecordId) ?? null
    : null;
  const viewingSubjectStats = viewingRecord
    ? subjectStatsById.get(viewingRecord.subjectId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900 dark:bg-[#0B0F19] dark:text-slate-100">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        profile={profile}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        lowWarningCount={overallStats.lowAttendanceSubjects.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Clean Single-Row Top Bar (Breadcrumb + 1 Primary Action) */}
        <header className="no-print sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#101623]/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-sm min-w-0"
            >
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap">
                AttendEase
              </span>
              <span
                aria-hidden="true"
                className="hidden sm:inline text-slate-300 dark:text-slate-700"
              >
                /
              </span>
              <span className="font-display font-semibold text-slate-900 dark:text-slate-50 truncate whitespace-nowrap">
                {MODULE_LABELS[activeModule]}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => openAddAttendance()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <CalendarPlus className="h-4 w-4" />
            <span>Log attendance</span>
          </button>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeModule === 'dashboard' && (
            <DashboardView
              profile={profile}
              overall={overallStats}
              subjectStats={subjectStats}
              recentRecords={recentRecords}
              subjectsById={subjectsById}
              monthlyData={monthlyOverview}
              onNavigate={setActiveModule}
              onOpenAddAttendance={(subjectId) => openAddAttendance(subjectId)}
              onOpenAddSubject={openAddSubject}
              onInspectSubject={setInspectingSubjectId}
              onViewRecord={(rec) => setViewingRecordId(rec.id)}
              onJumpToCalendarMonth={handleJumpToCalendarMonth}
            />
          )}

          {activeModule === 'subjects' && (
            <SubjectsView
              subjectStats={subjectStats}
              onAddSubject={openAddSubject}
              onEditSubject={openEditSubject}
              onDeleteSubject={setSubjectToDelete}
              onInspectSubject={setInspectingSubjectId}
              onLogAttendanceForSubject={(subjectId) => openAddAttendance(subjectId)}
            />
          )}

          {activeModule === 'attendance' && (
            <AttendanceView
              records={records}
              subjects={subjects}
              subjectsById={subjectsById}
              onAddRecord={() => openAddAttendance()}
              onViewRecord={(rec) => setViewingRecordId(rec.id)}
              onEditRecord={openEditAttendance}
              onDeleteRecord={setRecordToDelete}
              onToggleStatus={handleToggleRecordStatus}
            />
          )}

          {activeModule === 'calculator' && (
            <CalculatorView
              overall={overallStats}
              subjectStats={subjectStats}
              onLogAttendance={(subjectId) => openAddAttendance(subjectId)}
            />
          )}

          {activeModule === 'reports' && (
            <ReportsView
              profile={profile}
              subjects={subjects}
              records={records}
              subjectsById={subjectsById}
              onExportSuccess={(filename, rowCount) =>
                pushToast(
                  'success',
                  'CSV exported',
                  `Downloaded ${filename} (${rowCount} ${rowCount === 1 ? 'row' : 'rows'}).`
                )
              }
              onViewRecord={(rec) => setViewingRecordId(rec.id)}
            />
          )}

          {activeModule === 'calendar' && (
            <CalendarView
              records={records}
              subjects={subjects}
              subjectsById={subjectsById}
              initialMonthKey={calendarJumpMonth}
              onAddRecordForDate={(date) => openAddAttendance(undefined, date)}
              onEditRecord={openEditAttendance}
              onDeleteRecord={setRecordToDelete}
            />
          )}

          {activeModule === 'settings' && (
            <SettingsView
              profile={profile}
              theme={theme}
              subjectCount={subjects.length}
              recordCount={records.length}
              onSaveProfile={handleSaveProfile}
              onChangeTheme={setTheme}
              onRequestResetDemo={() => setConfirmResetDemo(true)}
              onRequestClearAll={() => setConfirmClearAll(true)}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onNotifyError={(msg) => pushToast('error', 'Import failed', msg)}
            />
          )}
        </main>

        <footer className="no-print border-t border-slate-200/70 dark:border-slate-800/80 px-4 py-4 sm:px-6 lg:px-8 text-xs text-slate-400 dark:text-slate-500">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2">
            <span>
              AttendEase · Smart Student Attendance Management System
            </span>
            <span>
              {profile.university} · Saved locally in your browser
            </span>
          </div>
        </footer>
      </div>

      {/* Shared Modals */}
      <SubjectModal
        open={subjectModalOpen}
        onClose={() => {
          setSubjectModalOpen(false);
          setEditingSubject(null);
        }}
        onSubmit={handleSaveSubject}
        existingSubjects={subjects}
        editingSubject={editingSubject}
        defaultSemester={profile.semester}
      />

      <SubjectDetailModal
        stats={inspectedStats}
        records={inspectedRecords}
        onClose={() => setInspectingSubjectId(null)}
        onEditSubject={openEditSubject}
        onDeleteSubject={setSubjectToDelete}
        onLogAttendance={(subjectId) => openAddAttendance(subjectId)}
        onEditRecord={openEditAttendance}
      />

      <AttendanceModal
        open={attendanceModalOpen}
        onClose={() => {
          setAttendanceModalOpen(false);
          setEditingRecord(null);
        }}
        onSubmit={handleSaveAttendance}
        subjects={subjects}
        existingRecords={records}
        editingRecord={editingRecord}
        defaultSubjectId={attendanceDefaultSubjectId}
        defaultDate={attendanceDefaultDate}
        onSwitchToEditRecord={(existing) => setEditingRecord(existing)}
        onOpenAddSubject={openAddSubject}
      />

      <RecordDetailModal
        record={viewingRecord}
        subjectStats={viewingSubjectStats}
        onClose={() => setViewingRecordId(null)}
        onEdit={openEditAttendance}
        onDelete={setRecordToDelete}
      />

      {/* Safe Confirmation Dialogs */}
      <ConfirmDialog
        open={Boolean(subjectToDelete)}
        onClose={() => setSubjectToDelete(null)}
        onConfirm={handleConfirmDeleteSubject}
        title="Delete subject"
        message={
          subjectToDelete
            ? `Are you sure you want to delete "${subjectToDelete.subject.name}" (${subjectToDelete.subject.code})?`
            : ''
        }
        detail={
          subjectToDelete && subjectToDelete.conducted > 0
            ? `This will also permanently remove ${subjectToDelete.conducted} associated attendance ${
                subjectToDelete.conducted === 1 ? 'record' : 'records'
              } so no orphaned entries remain. This action cannot be undone.`
            : 'This subject has no logged attendance records. This action cannot be undone.'
        }
        confirmLabel="Delete subject"
        tone="danger"
      />

      <ConfirmDialog
        open={Boolean(recordToDelete)}
        onClose={() => setRecordToDelete(null)}
        onConfirm={handleConfirmDeleteRecord}
        title="Delete attendance record"
        message={
          recordToDelete
            ? `Remove the ${recordToDelete.status.toLowerCase()} record for "${
                subjectsById.get(recordToDelete.subjectId)?.name ?? 'this subject'
              }" on ${formatDateDisplay(recordToDelete.date)}?`
            : ''
        }
        detail="Overall and subject-wise attendance percentages will update immediately."
        confirmLabel="Delete record"
        tone="danger"
      />

      <ConfirmDialog
        open={confirmResetDemo}
        onClose={() => setConfirmResetDemo(false)}
        onConfirm={handleResetDemo}
        title="Reset demonstration data"
        message="Replace your current subjects, attendance records, and student profile with the default REVA University sample dataset?"
        detail="Consider exporting a JSON backup first if you want to keep your current entries."
        confirmLabel="Reset demo data"
        tone="primary"
      />

      <ConfirmDialog
        open={confirmClearAll}
        onClose={() => setConfirmClearAll(false)}
        onConfirm={handleClearAll}
        title="Clear all attendance data"
        message="Permanently delete every subject and attendance record saved in this browser?"
        detail="Your student profile and theme preference will remain intact. You can restore the sample dataset at any time from Settings."
        confirmLabel="Clear all data"
        tone="danger"
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
