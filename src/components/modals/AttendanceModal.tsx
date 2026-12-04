import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, X } from 'lucide-react';
import {
  AttendanceRecord,
  AttendanceStatus,
  Subject,
} from '../../types/attendance';
import { formatDateDisplay, getTodayISO } from '../../utils/calculations';
import { Modal } from '../ui/Modal';

export interface AttendanceFormValues {
  subjectId: string;
  date: string;
  description: string;
  status: AttendanceStatus;
  teacher: string;
  remarks: string;
}

interface AttendanceModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: AttendanceFormValues) => void;
  subjects: Subject[];
  existingRecords: AttendanceRecord[];
  editingRecord?: AttendanceRecord | null;
  defaultSubjectId?: string;
  defaultDate?: string;
  onSwitchToEditRecord?: (record: AttendanceRecord) => void;
  onOpenAddSubject?: () => void;
}

export const AttendanceModal: React.FC<AttendanceModalProps> = ({
  open,
  onClose,
  onSubmit,
  subjects,
  existingRecords,
  editingRecord = null,
  defaultSubjectId,
  defaultDate,
  onSwitchToEditRecord,
  onOpenAddSubject,
}) => {
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<AttendanceStatus>('Present');
  const [teacher, setTeacher] = useState('');
  const [remarks, setRemarks] = useState('');
  const [errors, setErrors] = useState<
    Partial<Record<keyof AttendanceFormValues | 'duplicate', string>>
  >({});

  useEffect(() => {
    if (!open) return;
    if (editingRecord) {
      setSubjectId(editingRecord.subjectId);
      setDate(editingRecord.date);
      setDescription(editingRecord.description);
      setStatus(editingRecord.status);
      setTeacher(editingRecord.teacher);
      setRemarks(editingRecord.remarks);
    } else {
      const initialSub =
        subjects.find((s) => s.id === defaultSubjectId) ?? subjects[0];
      setSubjectId(initialSub?.id ?? '');
      setDate(defaultDate || getTodayISO());
      setDescription('');
      setStatus('Present');
      setTeacher(initialSub?.faculty ?? '');
      setRemarks('');
    }
    setErrors({});
  }, [open, editingRecord, defaultSubjectId, defaultDate, subjects]);

  const duplicateRecord = useMemo(() => {
    if (!subjectId || !date) return null;
    return (
      existingRecords.find(
        (r) =>
          r.subjectId === subjectId &&
          r.date === date &&
          r.id !== editingRecord?.id
      ) ?? null
    );
  }, [existingRecords, subjectId, date, editingRecord]);

  const handleSubjectChange = (nextSubjectId: string) => {
    const prevSubject = subjects.find((s) => s.id === subjectId);
    const nextSubject = subjects.find((s) => s.id === nextSubjectId);
    setSubjectId(nextSubjectId);
    if (
      nextSubject &&
      (!teacher.trim() || teacher.trim() === prevSubject?.faculty)
    ) {
      setTeacher(nextSubject.faculty);
    }
    if (errors.subjectId || errors.duplicate) {
      setErrors((prev) => ({ ...prev, subjectId: undefined, duplicate: undefined }));
    }
  };

  const validate = (): AttendanceFormValues | null => {
    const nextErrors: Partial<
      Record<keyof AttendanceFormValues | 'duplicate', string>
    > = {};

    if (!subjectId) {
      nextErrors.subjectId = 'Please select a subject.';
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      nextErrors.date = 'Select a valid attendance date.';
    }
    if (duplicateRecord) {
      nextErrors.duplicate = `An attendance record already exists for this subject on ${formatDateDisplay(
        date
      )}.`;
    }
    if (description.trim().length < 2) {
      nextErrors.description = 'Enter the class topic or description.';
    }
    if (teacher.trim().length < 2) {
      nextErrors.teacher = 'Enter the teacher name for this class.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return null;

    return {
      subjectId,
      date,
      description: description.trim(),
      status,
      teacher: teacher.trim(),
      remarks: remarks.trim(),
    };
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const values = validate();
    if (!values) return;
    onSubmit(values);
    onClose();
  };

  const inputBase =
    'w-full h-10 rounded-lg border bg-white dark:bg-slate-900/90 px-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors';
  const normalBorder =
    'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600';
  const errorBorder = 'border-red-500 dark:border-red-500';

  if (subjects.length === 0) {
    return (
      <Modal
        open={open}
        onClose={onClose}
        title="No subjects available"
        subtitle="Add at least one subject before logging attendance records."
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Close
            </button>
            {onOpenAddSubject && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAddSubject();
                }}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors"
              >
                Add first subject
              </button>
            )}
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Attendance entries are linked to registered courses so AttendEase can compute
          subject-wise percentages and 75% recovery forecasts automatically.
        </p>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingRecord ? 'Edit attendance record' : 'Log attendance'}
      subtitle={
        editingRecord
          ? 'Update the date, status, topic, teacher, or remarks for this class.'
          : 'Record a conducted class session. Duplicate entries for the same subject and date are prevented.'
      }
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="attendance-form"
            disabled={Boolean(duplicateRecord)}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] disabled:cursor-not-allowed disabled:opacity-50 px-4 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            {editingRecord ? 'Save changes' : 'Save record'}
          </button>
        </>
      }
    >
      <form id="attendance-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="att-subject"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Subject <span className="text-red-500">*</span>
            </label>
            <select
              id="att-subject"
              value={subjectId}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className={`${inputBase} ${errors.subjectId ? errorBorder : normalBorder}`}
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name} ({sub.code})
                </option>
              ))}
            </select>
            {errors.subjectId && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.subjectId}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="att-date"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Attendance date <span className="text-red-500">*</span>
            </label>
            <input
              id="att-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date || errors.duplicate) {
                  setErrors((prev) => ({
                    ...prev,
                    date: undefined,
                    duplicate: undefined,
                  }));
                }
              }}
              className={`${inputBase} font-mono tabular-nums ${
                errors.date || duplicateRecord ? errorBorder : normalBorder
              }`}
            />
            {errors.date && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.date}</p>
            )}
          </div>
        </div>

        {duplicateRecord && (
          <div className="flex items-start justify-between gap-3 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/80 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                An entry already exists for this subject on{' '}
                <strong className="font-mono">{formatDateDisplay(date)}</strong> (marked{' '}
                <strong>{duplicateRecord.status}</strong>). Choose another date or edit
                the existing record.
              </span>
            </div>
            {onSwitchToEditRecord && (
              <button
                type="button"
                onClick={() => onSwitchToEditRecord(duplicateRecord)}
                className="shrink-0 font-semibold text-amber-900 dark:text-amber-200 underline underline-offset-2 hover:opacity-80 whitespace-nowrap"
              >
                Edit existing
              </button>
            )}
          </div>
        )}

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Attendance status <span className="text-red-500">*</span>
          </span>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setStatus('Present')}
              aria-pressed={status === 'Present'}
              className={`inline-flex h-9 items-center justify-center gap-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
                status === 'Present'
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-xs ring-1 ring-emerald-600/20 dark:ring-emerald-400/25'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Check className="h-4 w-4 stroke-[2.4]" />
              Present
            </button>
            <button
              type="button"
              onClick={() => setStatus('Absent')}
              aria-pressed={status === 'Absent'}
              className={`inline-flex h-9 items-center justify-center gap-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
                status === 'Absent'
                  ? 'bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 shadow-xs ring-1 ring-red-600/20 dark:ring-red-400/25'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <X className="h-4 w-4 stroke-[2.4]" />
              Absent
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="att-desc"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Class / topic description <span className="text-red-500">*</span>
          </label>
          <input
            id="att-desc"
            type="text"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description)
                setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            placeholder="e.g. B+ trees indexing and disk page splits"
            maxLength={140}
            className={`${inputBase} ${errors.description ? errorBorder : normalBorder}`}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.description}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="att-teacher"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Teacher / faculty name <span className="text-red-500">*</span>
          </label>
          <input
            id="att-teacher"
            type="text"
            value={teacher}
            onChange={(e) => {
              setTeacher(e.target.value);
              if (errors.teacher) setErrors((prev) => ({ ...prev, teacher: undefined }));
            }}
            placeholder="e.g. Dr. Ananya Deshmukh"
            maxLength={80}
            className={`${inputBase} ${errors.teacher ? errorBorder : normalBorder}`}
          />
          {errors.teacher && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.teacher}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="att-remarks"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Remarks{' '}
            <span className="font-normal text-slate-400 dark:text-slate-500">
              (optional)
            </span>
          </label>
          <textarea
            id="att-remarks"
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Notes, assignment reminders, or reason for absence"
            maxLength={240}
            className={`w-full rounded-lg border bg-white dark:bg-slate-900/90 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors resize-none ${normalBorder}`}
          />
        </div>
      </form>
    </Modal>
  );
};
