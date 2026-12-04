import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { AttendanceRecord, SubjectStats } from '../../types/attendance';
import { formatDateLong, formatPercentage } from '../../utils/calculations';
import { Modal } from '../ui/Modal';
import { AttendanceStatusText, StandingText } from '../ui/StatusText';

interface RecordDetailModalProps {
  record: AttendanceRecord | null;
  subjectStats: SubjectStats | null;
  onClose: () => void;
  onEdit: (record: AttendanceRecord) => void;
  onDelete: (record: AttendanceRecord) => void;
}

export const RecordDetailModal: React.FC<RecordDetailModalProps> = ({
  record,
  subjectStats,
  onClose,
  onEdit,
  onDelete,
}) => {
  if (!record) return null;

  return (
    <Modal
      open={Boolean(record)}
      onClose={onClose}
      title="Attendance record details"
      subtitle={formatDateLong(record.date)}
      maxWidthClass="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(record);
            }}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 px-3.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap shrink-0 mr-auto"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(record);
            }}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
        </>
      }
    >
      <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
        <div className="grid grid-cols-3 gap-4 py-3 first:pt-0">
          <dt className="text-slate-500 dark:text-slate-400">Subject</dt>
          <dd className="col-span-2 font-medium text-slate-900 dark:text-slate-100">
            {subjectStats ? (
              <>
                {subjectStats.subject.name}{' '}
                <span className="font-mono text-xs font-normal text-slate-500 dark:text-slate-400">
                  · {subjectStats.subject.code}
                </span>
              </>
            ) : (
              'Unknown subject'
            )}
          </dd>
        </div>

        <div className="grid grid-cols-3 gap-4 py-3">
          <dt className="text-slate-500 dark:text-slate-400">Date</dt>
          <dd className="col-span-2 font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {record.date}
          </dd>
        </div>

        <div className="grid grid-cols-3 gap-4 py-3">
          <dt className="text-slate-500 dark:text-slate-400">Status</dt>
          <dd className="col-span-2">
            <AttendanceStatusText status={record.status} />
          </dd>
        </div>

        <div className="grid grid-cols-3 gap-4 py-3">
          <dt className="text-slate-500 dark:text-slate-400">Class topic</dt>
          <dd className="col-span-2 text-slate-900 dark:text-slate-100 leading-relaxed">
            {record.description}
          </dd>
        </div>

        <div className="grid grid-cols-3 gap-4 py-3">
          <dt className="text-slate-500 dark:text-slate-400">Teacher</dt>
          <dd className="col-span-2 text-slate-900 dark:text-slate-100">
            {record.teacher}
          </dd>
        </div>

        <div className="grid grid-cols-3 gap-4 py-3">
          <dt className="text-slate-500 dark:text-slate-400">Remarks</dt>
          <dd className="col-span-2 text-slate-600 dark:text-slate-300 leading-relaxed">
            {record.remarks ? record.remarks : 'No remarks recorded.'}
          </dd>
        </div>

        {subjectStats && (
          <div className="grid grid-cols-3 gap-4 py-3 last:pb-0">
            <dt className="text-slate-500 dark:text-slate-400">Subject average</dt>
            <dd className="col-span-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {formatPercentage(subjectStats.percentage)}
              </span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {subjectStats.present}/{subjectStats.conducted} attended
              </span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <StandingText level={subjectStats.standing} compact />
            </dd>
          </div>
        )}
      </dl>
    </Modal>
  );
};
