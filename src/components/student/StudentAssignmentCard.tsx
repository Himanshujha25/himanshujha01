import { Calendar, CheckCircle2, Clock, ExternalLink, FileText, UserCheck } from 'lucide-react';
import type { Assignment, SubmissionRecord } from '../../types';
import { cn } from '../../utils/cn';
import { formatDueDate, formatTimestamp, getDueUrgency, getRelativeDueLabel } from '../../utils/date';
import { Badge } from '../common/Badge';

interface StudentAssignmentCardProps {
  assignment: Assignment;
  professorName: string;
  submission?: SubmissionRecord;
  onRequestSubmit: (assignment: Assignment) => void;
  onOpenDetails: (assignment: Assignment) => void;
}

export function StudentAssignmentCard({
  assignment,
  professorName,
  submission,
  onRequestSubmit,
  onOpenDetails,
}: StudentAssignmentCardProps) {
  const isSubmitted = Boolean(submission);
  const urgency = isSubmitted ? 'upcoming' : getDueUrgency(assignment.dueDate);
  const isOverdue = !isSubmitted && urgency === 'overdue';
  const isDueSoon = !isSubmitted && urgency === 'due-soon';

  return (
    <article
      className={cn(
        'flex flex-col justify-between rounded-xl border bg-white p-5 shadow-2xs transition-colors dark:bg-zinc-900',
        isOverdue
          ? 'border-red-300 border-l-4 border-l-red-600 dark:border-red-900/70 dark:border-l-red-500'
          : 'border-stone-200 dark:border-zinc-800',
      )}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {isSubmitted ? (
              <Badge variant="emerald">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Submitted
              </Badge>
            ) : isOverdue ? (
              <Badge variant="red">
                <Clock className="size-3.5" aria-hidden="true" />
                Overdue
              </Badge>
            ) : isDueSoon ? (
              <Badge variant="amber">
                <Clock className="size-3.5" aria-hidden="true" />
                Due Soon
              </Badge>
            ) : (
              <Badge variant="neutral">Pending</Badge>
            )}

            {submission?.reviewStatus === 'reviewed' && (
              <Badge variant="indigo">Reviewed</Badge>
            )}
            {submission?.reviewStatus === 'needs_revision' && (
              <Badge variant="amber">Needs Revision</Badge>
            )}

            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {professorName}
            </span>
          </div>

          {!isSubmitted && (
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                isOverdue
                  ? 'font-semibold text-red-600 dark:text-red-400'
                  : isDueSoon
                    ? 'font-medium text-amber-700 dark:text-amber-400'
                    : 'text-zinc-500 dark:text-zinc-400',
              )}
            >
              {getRelativeDueLabel(assignment.dueDate)}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-base font-semibold text-balance text-zinc-900 dark:text-zinc-100">
          {assignment.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
          {assignment.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
            <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
            Due {formatDueDate(assignment.dueDate)}
          </span>
          {submission && (
            <span className="inline-flex items-center gap-1.5 font-mono text-emerald-700 tabular-nums dark:text-emerald-400">
              <UserCheck className="size-3.5 shrink-0" aria-hidden="true" />
              Submitted {formatTimestamp(submission.submittedAt)}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-stone-100 pt-4 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            Open Drive Folder
          </a>
          <button
            type="button"
            onClick={() => onOpenDetails(assignment)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <FileText className="size-3.5" aria-hidden="true" />
            {isSubmitted ? 'View Receipt' : 'Details'}
          </button>
        </div>

        {!isSubmitted && (
          <button
            type="button"
            onClick={() => onRequestSubmit(assignment)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            Yes, I have submitted
          </button>
        )}
      </div>
    </article>
  );
}
