import React, { useEffect, useState } from 'react';
import { Subject } from '../../types/attendance';
import { Modal } from '../ui/Modal';

export interface SubjectFormValues {
  name: string;
  code: string;
  faculty: string;
  semester: string;
  totalClasses: number;
}

interface SubjectModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: SubjectFormValues) => void;
  existingSubjects: Subject[];
  editingSubject?: Subject | null;
  defaultSemester?: string;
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

export const SubjectModal: React.FC<SubjectModalProps> = ({
  open,
  onClose,
  onSubmit,
  existingSubjects,
  editingSubject = null,
  defaultSemester = 'Semester 4',
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [faculty, setFaculty] = useState('');
  const [semester, setSemester] = useState(defaultSemester);
  const [totalClasses, setTotalClasses] = useState('40');
  const [errors, setErrors] = useState<Partial<Record<keyof SubjectFormValues, string>>>({});

  useEffect(() => {
    if (!open) return;
    if (editingSubject) {
      setName(editingSubject.name);
      setCode(editingSubject.code);
      setFaculty(editingSubject.faculty);
      setSemester(editingSubject.semester);
      setTotalClasses(String(editingSubject.totalClasses));
    } else {
      setName('');
      setCode('');
      setFaculty('');
      setSemester(defaultSemester || 'Semester 4');
      setTotalClasses('40');
    }
    setErrors({});
  }, [open, editingSubject, defaultSemester]);

  const validate = (): SubjectFormValues | null => {
    const nextErrors: Partial<Record<keyof SubjectFormValues, string>> = {};
    const trimmedName = name.trim();
    const trimmedCode = code.trim().toUpperCase();
    const trimmedFaculty = faculty.trim();
    const parsedTotal = Number(totalClasses);

    if (trimmedName.length < 2) {
      nextErrors.name = 'Enter a subject name (at least 2 characters).';
    }
    if (trimmedCode.length < 2) {
      nextErrors.code = 'Enter a subject code (e.g. B23CI0306).';
    } else {
      const duplicateCode = existingSubjects.some(
        (s) =>
          s.code.trim().toUpperCase() === trimmedCode &&
          s.id !== editingSubject?.id
      );
      if (duplicateCode) {
        nextErrors.code = `Subject code "${trimmedCode}" already exists.`;
      }
    }
    if (trimmedFaculty.length < 2) {
      nextErrors.faculty = 'Enter the faculty or teacher name.';
    }
    if (!semester.trim()) {
      nextErrors.semester = 'Select a semester.';
    }
    if (!Number.isInteger(parsedTotal) || parsedTotal < 1 || parsedTotal > 250) {
      nextErrors.totalClasses = 'Enter a whole number between 1 and 250.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return null;

    return {
      name: trimmedName,
      code: trimmedCode,
      faculty: trimmedFaculty,
      semester: semester.trim(),
      totalClasses: parsedTotal,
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
  const normalBorder = 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600';
  const errorBorder = 'border-red-500 dark:border-red-500';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingSubject ? 'Edit subject' : 'Add subject'}
      subtitle={
        editingSubject
          ? `Update course details for ${editingSubject.code}.`
          : 'Register a course to track its lectures and attendance percentage.'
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
            form="subject-form"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#5B4FE8] hover:bg-[#4A3ED6] px-4 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            {editingSubject ? 'Save changes' : 'Add subject'}
          </button>
        </>
      }
    >
      <form id="subject-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="subject-name"
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Subject name <span className="text-red-500">*</span>
          </label>
          <input
            id="subject-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="e.g. Operating Systems"
            maxLength={90}
            className={`${inputBase} ${errors.name ? errorBorder : normalBorder}`}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.name}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="subject-code"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Subject code <span className="text-red-500">*</span>
            </label>
            <input
              id="subject-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errors.code) setErrors((prev) => ({ ...prev, code: undefined }));
              }}
              placeholder="e.g. B23CI0306"
              maxLength={24}
              className={`${inputBase} font-mono uppercase ${
                errors.code ? errorBorder : normalBorder
              }`}
            />
            {errors.code && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.code}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="subject-semester"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Semester <span className="text-red-500">*</span>
            </label>
            <select
              id="subject-semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className={`${inputBase} ${errors.semester ? errorBorder : normalBorder}`}
            >
              {SEMESTERS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
            {errors.semester && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.semester}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="subject-faculty"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Faculty / teacher name <span className="text-red-500">*</span>
            </label>
            <input
              id="subject-faculty"
              type="text"
              value={faculty}
              onChange={(e) => {
                setFaculty(e.target.value);
                if (errors.faculty)
                  setErrors((prev) => ({ ...prev, faculty: undefined }));
              }}
              placeholder="e.g. Dr. Ramesh Bhat"
              maxLength={80}
              className={`${inputBase} ${errors.faculty ? errorBorder : normalBorder}`}
            />
            {errors.faculty && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.faculty}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="subject-total"
              className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Planned classes <span className="text-red-500">*</span>
            </label>
            <input
              id="subject-total"
              type="number"
              min={1}
              max={250}
              step={1}
              value={totalClasses}
              onChange={(e) => {
                setTotalClasses(e.target.value);
                if (errors.totalClasses)
                  setErrors((prev) => ({ ...prev, totalClasses: undefined }));
              }}
              className={`${inputBase} font-mono tabular-nums ${
                errors.totalClasses ? errorBorder : normalBorder
              }`}
            />
            {errors.totalClasses && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.totalClasses}
              </p>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Planned classes track your semester syllabus target. Attendance percentage is always
          calculated from actual conducted classes recorded in the log.
        </p>
      </form>
    </Modal>
  );
};
