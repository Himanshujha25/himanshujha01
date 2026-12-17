import { useId, useState, type FormEvent } from 'react';
import type { Assignment, User } from '../../types';
import { cn } from '../../utils/cn';
import {
  validateAssignmentForm,
  type AssignmentFormErrors,
  type AssignmentFormValues,
} from '../../utils/validation';
import { Modal } from '../common/Modal';

interface AssignmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: User[];
  editingAssignment: Assignment | null;
  onSubmit: (values: AssignmentFormValues) => void;
}

function defaultDueDateValue(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  d.setHours(17, 30, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AssignmentFormModal({
  isOpen,
  onClose,
  students,
  editingAssignment,
  onSubmit,
}: AssignmentFormModalProps) {
  const titleId = useId();
  const descId = useId();
  const dueId = useId();
  const driveId = useId();

  const [values, setValues] = useState<AssignmentFormValues>(() =>
    editingAssignment
      ? {
          title: editingAssignment.title,
          description: editingAssignment.description,
          dueDate: editingAssignment.dueDate.slice(0, 16),
          driveLink: editingAssignment.driveLink,
          targetAudience: editingAssignment.targetAudience,
          assignedStudentIds: [...editingAssignment.assignedStudentIds],
        }
      : {
          title: '',
          description: '',
          dueDate: defaultDueDateValue(),
          driveLink: '',
          targetAudience: 'all',
          assignedStudentIds: students.map((s) => s.id),
        },
  );
  const [errors, setErrors] = useState<AssignmentFormErrors>({});

  const toggleStudent = (studentId: string) => {
    setValues((prev) => {
      const exists = prev.assignedStudentIds.includes(studentId);
      const nextIds = exists
        ? prev.assignedStudentIds.filter((id) => id !== studentId)
        : [...prev.assignedStudentIds, studentId];
      return { ...prev, assignedStudentIds: nextIds };
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateAssignmentForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit(values);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidthClass="max-w-xl"
      title={editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}
      description="Provide assignment instructions, due date, and an external Google Drive submission link."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor={titleId}
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            Title <span className="text-red-600">*</span>
          </label>
          <input
            id={titleId}
            type="text"
            value={values.title}
            onChange={(e) => setValues((prev) => ({ ...prev, title: e.target.value }))}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? `${titleId}-error` : undefined}
            placeholder="e.g., Distributed Systems Lab 3"
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          {errors.title && (
            <p id={`${titleId}-error`} className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={descId}
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
          >
            Description <span className="text-red-600">*</span>
          </label>
          <textarea
            id={descId}
            rows={3}
            value={values.description}
            onChange={(e) => setValues((prev) => ({ ...prev, description: e.target.value }))}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? `${descId}-error` : undefined}
            placeholder="Outline deliverables, file naming format, and grading criteria..."
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          {errors.description && (
            <p id={`${descId}-error`} className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.description}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={dueId}
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Due Date &amp; Time <span className="text-red-600">*</span>
            </label>
            <input
              id={dueId}
              type="datetime-local"
              value={values.dueDate}
              onChange={(e) => setValues((prev) => ({ ...prev, dueDate: e.target.value }))}
              aria-invalid={Boolean(errors.dueDate)}
              aria-describedby={errors.dueDate ? `${dueId}-error` : undefined}
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {errors.dueDate && (
              <p id={`${dueId}-error`} className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.dueDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={driveId}
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              External Drive Link <span className="text-red-600">*</span>
            </label>
            <input
              id={driveId}
              type="url"
              value={values.driveLink}
              onChange={(e) => setValues((prev) => ({ ...prev, driveLink: e.target.value }))}
              aria-invalid={Boolean(errors.driveLink)}
              aria-describedby={errors.driveLink ? `${driveId}-error` : undefined}
              placeholder="https://drive.google.com/drive/folders/..."
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {errors.driveLink && (
              <p id={`${driveId}-error`} className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.driveLink}
              </p>
            )}
          </div>
        </div>

        <fieldset className="rounded-lg border border-stone-200 p-3.5 dark:border-zinc-800">
          <legend className="px-1 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Assign To
          </legend>
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200">
              <input
                type="radio"
                name="targetAudience"
                checked={values.targetAudience === 'all'}
                onChange={() =>
                  setValues((prev) => ({
                    ...prev,
                    targetAudience: 'all',
                    assignedStudentIds: students.map((s) => s.id),
                  }))
                }
                className="text-indigo-600 focus:ring-indigo-500"
              />
              All students ({students.length})
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200">
              <input
                type="radio"
                name="targetAudience"
                checked={values.targetAudience === 'selected'}
                onChange={() =>
                  setValues((prev) => ({
                    ...prev,
                    targetAudience: 'selected',
                    assignedStudentIds:
                      editingAssignment && editingAssignment.targetAudience === 'selected'
                        ? prev.assignedStudentIds
                        : [],
                  }))
                }
                className="text-indigo-600 focus:ring-indigo-500"
              />
              Selected students
            </label>
          </div>

          {values.targetAudience === 'selected' && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {students.map((student) => {
                const checked = values.assignedStudentIds.includes(student.id);
                return (
                  <label
                    key={student.id}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition-colors',
                      checked
                        ? 'border-indigo-300 bg-indigo-50/70 text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-100'
                        : 'border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStudent(student.id)}
                      className="rounded border-stone-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="truncate font-medium">{student.name}</span>
                  </label>
                );
              })}
            </div>
          )}

          {errors.assignedStudentIds && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">
              {errors.assignedStudentIds}
            </p>
          )}
        </fieldset>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            {editingAssignment ? 'Save Changes' : 'Publish Assignment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
