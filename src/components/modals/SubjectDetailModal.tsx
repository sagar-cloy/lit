import React from 'react';
import { CalendarPlus, Pencil, Trash2 } from 'lucide-react';
import { AttendanceRecord, SubjectStats } from '../../types/attendance';
import { formatDateDisplay, formatPercentage } from '../../utils/calculations';
import { AttendanceProgressBar } from '../ui/AttendanceProgressBar';
import { Modal } from '../ui/Modal';
import { AttendanceStatusText, StandingText } from '../ui/StatusText';

interface SubjectDetailModalProps {
  stats: SubjectStats | null;
  records: AttendanceRecord[];
  onClose: () => void;
  onEditSubject: (stats: SubjectStats) => void;
  onDeleteSubject: (stats: SubjectStats) => void;
  onLogAttendance: (subjectId: string) => void;
  onEditRecord: (record: AttendanceRecord) => void;
}

export const SubjectDetailModal: React.FC<SubjectDetailModalProps> = ({
  stats,
  records,
  onClose,
  onEditSubject,
  onDeleteSubject,
  onLogAttendance,
  onEditRecord,
}) => {
  if (!stats) return null;

  const { subject } = stats;
  const sortedRecords = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const syllabusProgress =
    subject.totalClasses > 0
      ? Math.min(100, (stats.conducted / subject.totalClasses) * 100)
      : 0;

  return (
    <Modal
      open={Boolean(stats)}
      onClose={onClose}
      title={subject.name}
      subtitle={`${subject.code} · ${subject.faculty} · ${subject.semester}`}
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={() => {
              onClose();
              onDeleteSubject(stats);
            }}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 px-3.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap shrink-0 mr-auto"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditSubject(stats);
            }}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Pencil className="h-4 w-4" />
            Edit subject
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogAttendance(subject.id);
            }}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <CalendarPlus className="h-4 w-4" />
            Log class
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Top Metrics Row */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 border-b border-slate-100 dark:border-slate-800/80 pb-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Attendance</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
              {stats.conducted > 0 ? formatPercentage(stats.percentage) : '—'}
            </p>
            <div className="mt-0.5">
              <StandingText level={stats.standing} compact />
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Conducted</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
              {stats.conducted}
              <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
                /{subject.totalClasses}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {syllabusProgress.toFixed(0)}% planned
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Present</p>
            <p className="mt-1 font-mono text-xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {stats.present}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Absent</p>
            <p className="mt-1 font-mono text-xl font-semibold text-red-600 dark:text-red-400 tabular-nums">
              {stats.absent}
            </p>
          </div>
        </div>

        {/* Progress & 75% Guidance */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Progress against 75% minimum threshold</span>
            <span className="font-mono tabular-nums">
              {stats.conducted > 0
                ? `${stats.present} ÷ ${stats.conducted} × 100 = ${formatPercentage(stats.percentage)}`
                : 'No classes conducted yet'}
            </span>
          </div>
          <AttendanceProgressBar
            percentage={stats.percentage}
            standing={stats.standing}
            heightClass="h-2.5"
          />
          <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
            {stats.conducted === 0 ? (
              'Log the first lecture to start calculating recovery or margin targets.'
            ) : stats.classesNeededFor75 > 0 ? (
              <>
                Attend the next{' '}
                <strong className="font-mono font-semibold text-red-600 dark:text-red-400">
                  {stats.classesNeededFor75}
                </strong>{' '}
                consecutive {stats.classesNeededFor75 === 1 ? 'class' : 'classes'} to reach{' '}
                <strong className="font-mono font-semibold">
                  {formatPercentage(stats.projectedPctAfterRecovery)}
                </strong>
                .
              </>
            ) : stats.safeToMissFor75 > 0 ? (
              <>
                You can safely miss up to{' '}
                <strong className="font-mono font-semibold">
                  {stats.safeToMissFor75}
                </strong>{' '}
                consecutive {stats.safeToMissFor75 === 1 ? 'class' : 'classes'} and remain at or
                above 75.0%.
              </>
            ) : (
              'Currently right on the 75.0% threshold — missing the next class will drop below 75%.'
            )}
          </p>
        </div>

        {/* Associated Attendance Records */}
        <div>
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Attendance history
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {sortedRecords.length} {sortedRecords.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>

          {sortedRecords.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No attendance entries logged for this subject yet.
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
              {sortedRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-start justify-between gap-4 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 dark:text-slate-100 truncate">
                      {rec.description}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">
                        {formatDateDisplay(rec.date)}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{rec.teacher}</span>
                      {rec.remarks && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="italic">{rec.remarks}</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <AttendanceStatusText status={rec.status} />
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEditRecord(rec);
                      }}
                      className="text-xs font-medium text-slate-500 hover:text-[#5B4FE8] dark:text-slate-400 dark:hover:text-indigo-300 transition-colors"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
