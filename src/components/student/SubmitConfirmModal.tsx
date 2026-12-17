import { CheckCircle2, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Assignment } from '../../types';
import { formatDueDate } from '../../utils/date';
import { Modal } from '../common/Modal';

interface SubmitConfirmModalProps {
  assignment: Assignment | null;
  onClose: () => void;
  onConfirm: (assignmentId: string) => void;
}

export function SubmitConfirmModal({
  assignment,
  onClose,
  onConfirm,
}: SubmitConfirmModalProps) {
  const [hasConfirmedUpload, setHasConfirmedUpload] = useState(false);

  useEffect(() => {
    setHasConfirmedUpload(false);
  }, [assignment?.id]);

  if (!assignment) return null;

  return (
    <Modal
      isOpen={Boolean(assignment)}
      onClose={onClose}
      role="alertdialog"
      title="Confirm Assignment Submission"
      description="This marks your assignment as submitted. Make sure your files are uploaded to the Drive folder first."
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {assignment.title}
          </p>
          <p className="mt-1 font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            Due {formatDueDate(assignment.dueDate)}
          </p>
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            Verify files in Drive folder
          </a>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-stone-200 p-3 text-sm text-zinc-700 transition-colors hover:bg-stone-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800/50">
          <input
            type="checkbox"
            checked={hasConfirmedUpload}
            onChange={(e) => setHasConfirmedUpload(e.target.checked)}
            className="mt-0.5 size-4 rounded border-stone-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>
            I confirm that I have uploaded my final submission to the external Drive link above.
          </span>
        </label>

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
            disabled={!hasConfirmedUpload}
            title={
              hasConfirmedUpload
                ? 'Confirm submission'
                : 'Check the confirmation box above to continue'
            }
            onClick={() => {
              onConfirm(assignment.id);
              onClose();
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Confirm Submission
          </button>
        </div>
      </div>
    </Modal>
  );
}
