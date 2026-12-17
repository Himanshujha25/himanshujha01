import { Calendar, Edit3, ExternalLink, Trash2, Users } from 'lucide-react';
import type { Assignment } from '../../types';
import { formatDueDate, getDueUrgency } from '../../utils/date';
import { Badge } from '../common/Badge';
import { ProgressBar } from '../common/ProgressBar';

interface AdminAssignmentCardProps {
  assignment: Assignment;
  submittedCount: number;
  totalAssigned: number;
  onViewRoster: (assignment: Assignment) => void;
  onEdit: (assignment: Assignment) => void;
  onDelete: (assignment: Assignment) => void;
}

export function AdminAssignmentCard({
  assignment,
  submittedCount,
  totalAssigned,
  onViewRoster,
  onEdit,
  onDelete,
}: AdminAssignmentCardProps) {
  const completionPct =
    totalAssigned > 0 ? Math.round((submittedCount / totalAssigned) * 100) : 0;
  const urgency = getDueUrgency(assignment.dueDate);

  return (
    <article className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={assignment.targetAudience === 'all' ? 'indigo' : 'neutral'}>
              <Users className="size-3.5" aria-hidden="true" />
              {assignment.targetAudience === 'all'
                ? `All Students (${totalAssigned})`
                : `${totalAssigned} Selected`}
            </Badge>
            {urgency === 'overdue' && <Badge variant="red">Past Due</Badge>}
            {urgency === 'due-soon' && <Badge variant="amber">Due Soon</Badge>}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(assignment)}
              aria-label={`Edit ${assignment.title}`}
              title="Edit assignment"
              className="inline-flex size-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-stone-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <Edit3 className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(assignment)}
              aria-label={`Delete ${assignment.title}`}
              title="Delete assignment"
              className="inline-flex size-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <h3 className="mt-3 text-base font-semibold text-balance text-zinc-900 dark:text-zinc-100">
          {assignment.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-pretty text-zinc-600 dark:text-zinc-400">
          {assignment.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
            <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
            Due {formatDueDate(assignment.dueDate)}
          </span>
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            Drive Folder
          </a>
        </div>

        <div className="mt-4 rounded-lg border border-stone-100 bg-stone-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-zinc-600 dark:text-zinc-400">Class completion</span>
            <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {submittedCount}/{totalAssigned} ({completionPct}%)
            </span>
          </div>
          <ProgressBar
            value={submittedCount}
            max={totalAssigned}
            label={`Class completion for ${assignment.title}`}
            tone={completionPct === 100 ? 'emerald' : 'indigo'}
          />
        </div>
      </div>

      <div className="mt-4 pt-1">
        <button
          type="button"
          onClick={() => onViewRoster(assignment)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <Users className="size-3.5" aria-hidden="true" />
          View Student Status ({submittedCount}/{totalAssigned})
        </button>
      </div>
    </article>
  );
}
