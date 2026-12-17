import { Trash2 } from 'lucide-react';
import type { Assignment } from '../../types';
import { Modal } from '../common/Modal';

interface DeleteConfirmModalProps {
  assignment: Assignment | null;
  onClose: () => void;
  onConfirm: (assignmentId: string) => void;
}

export function DeleteConfirmModal({
  assignment,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!assignment) return null;

  return (
    <Modal
      isOpen={Boolean(assignment)}
      onClose={onClose}
      role="alertdialog"
      title="Delete Assignment?"
      description="This permanently removes the assignment and all associated student submission records."
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-red-200 bg-red-50/70 p-3.5 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200">
          <span className="font-semibold">{assignment.title}</span>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(assignment.id);
              onClose();
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-red-700"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Delete Assignment
          </button>
        </div>
      </div>
    </Modal>
  );
}
