import { CheckCircle2, ExternalLink } from 'lucide-react';
import { useId, useState } from 'react';
import type { Assignment } from '../../types';
import { formatDueDate } from '../../utils/date';
import { isValidExternalUrl } from '../../utils/validation';
import { Modal } from '../common/Modal';

interface SubmitConfirmModalProps {
  assignment: Assignment | null;
  onClose: () => void;
  onConfirm: (assignmentId: string, payload?: { submissionUrl?: string; note?: string }) => void;
}

export function SubmitConfirmModal({
  assignment,
  onClose,
  onConfirm,
}: SubmitConfirmModalProps) {
  const urlInputId = useId();
  const noteInputId = useId();
  const [hasConfirmedUpload, setHasConfirmedUpload] = useState(false);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [note, setNote] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);

  if (!assignment) return null;

  const handleConfirm = () => {
    const trimmedUrl = submissionUrl.trim();
    if (trimmedUrl && !isValidExternalUrl(trimmedUrl)) {
      setUrlError('Enter a valid URL starting with https:// (or leave blank).');
      return;
    }

    onConfirm(assignment.id, {
      submissionUrl: trimmedUrl || undefined,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(assignment)}
      onClose={onClose}
      role="alertdialog"
      maxWidthClass="max-w-xl"
      title="Confirm Assignment Submission"
      description="Follow both steps below to mark this assignment as submitted."
    >
      <div className="space-y-4">
        {/* 2-Step Visual Guide */}
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-stone-200 bg-stone-50 p-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-2 rounded-md bg-white px-2.5 py-2 shadow-2xs dark:bg-zinc-900">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-mono text-[11px] font-semibold text-white">
              1
            </span>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              Upload files to Drive
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-md bg-white px-2.5 py-2 shadow-2xs dark:bg-zinc-900">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-[11px] font-semibold text-white">
              2
            </span>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              Confirm below
            </span>
          </div>
        </div>

        {/* Assignment Summary + Drive Link */}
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
            Open Shared Drive Folder
          </a>
        </div>

        {/* Optional Student Submission Link & Note */}
        <div className="space-y-3">
          <div>
            <label
              htmlFor={urlInputId}
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Your Drive File Link <span className="font-normal text-zinc-500">(optional)</span>
            </label>
            <input
              id={urlInputId}
              type="url"
              value={submissionUrl}
              onChange={(e) => {
                setSubmissionUrl(e.target.value);
                if (urlError) setUrlError(null);
              }}
              aria-invalid={Boolean(urlError)}
              placeholder="https://drive.google.com/file/d/..."
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            {urlError && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{urlError}</p>
            )}
          </div>

          <div>
            <label
              htmlFor={noteInputId}
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Note to Professor <span className="font-normal text-zinc-500">(optional)</span>
            </label>
            <textarea
              id={noteInputId}
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Uploaded PDF + ZIP archive with test results..."
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Required Confirmation Checkbox */}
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
            onClick={handleConfirm}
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
