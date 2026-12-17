import { Calendar, CheckCircle2, ExternalLink, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { Assignment, SubmissionRecord } from '../../types';
import { formatDueDate, formatTimestamp } from '../../utils/date';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';

interface StudentAssignmentDetailModalProps {
  assignment: Assignment | null;
  professorName: string;
  submission?: SubmissionRecord;
  onClose: () => void;
  onRequestSubmit: (assignment: Assignment) => void;
  onWithdraw: (assignmentId: string) => void;
}

export function StudentAssignmentDetailModal({
  assignment,
  professorName,
  submission,
  onClose,
  onRequestSubmit,
  onWithdraw,
}: StudentAssignmentDetailModalProps) {
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  if (!assignment) return null;

  const reviewBadge =
    submission?.reviewStatus === 'reviewed' ? (
      <Badge variant="emerald">Reviewed by Professor</Badge>
    ) : submission?.reviewStatus === 'needs_revision' ? (
      <Badge variant="amber">Needs Revision</Badge>
    ) : submission ? (
      <Badge variant="indigo">Pending Review</Badge>
    ) : null;

  return (
    <Modal
      isOpen={Boolean(assignment)}
      onClose={onClose}
      maxWidthClass="max-w-xl"
      title={assignment.title}
      description={`Assigned by ${professorName}`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1 font-mono text-xs text-zinc-700 tabular-nums dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            <Calendar className="size-3.5" aria-hidden="true" />
            Due {formatDueDate(assignment.dueDate)}
          </span>
          {reviewBadge}
        </div>

        <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <h3 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
            Instructions
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-pretty text-zinc-700 dark:text-zinc-300">
            {assignment.description}
          </p>
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-indigo-400 dark:hover:bg-zinc-800"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            Open Shared Drive Folder
          </a>
        </div>

        {submission ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900/70 dark:bg-emerald-950/30">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Submission Receipt
              </span>
              <span className="font-mono text-xs text-emerald-700 tabular-nums dark:text-emerald-400">
                {formatTimestamp(submission.submittedAt)}
              </span>
            </div>

            {submission.submissionUrl && (
              <p className="mt-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                <span className="font-semibold">Submitted Link: </span>
                <a
                  href={submission.submissionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {submission.submissionUrl}
                </a>
              </p>
            )}

            {submission.note && (
              <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">
                <span className="font-semibold">Your Note: </span>
                {submission.note}
              </p>
            )}

            {submission.professorFeedback && (
              <div className="mt-3 rounded-md border border-stone-200 bg-white p-2.5 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Professor Feedback:{' '}
                </span>
                {submission.professorFeedback}
              </div>
            )}

            <div className="mt-4 border-t border-emerald-200/70 pt-3 dark:border-emerald-900/50">
              {!confirmWithdraw ? (
                <button
                  type="button"
                  onClick={() => setConfirmWithdraw(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Withdraw &amp; Resubmit
                </button>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-red-700 dark:text-red-300">
                    Reset status to Pending?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmWithdraw(false)}
                      className="rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      Keep
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onWithdraw(assignment.id);
                        onClose();
                      }}
                      className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Yes, Withdraw
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestSubmit(assignment);
              }}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              Yes, I have submitted
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
