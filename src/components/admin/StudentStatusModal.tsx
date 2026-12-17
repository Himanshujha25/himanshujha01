import { CheckCircle2, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Assignment, SubmissionRecord, User } from '../../types';
import { cn } from '../../utils/cn';
import { formatTimestamp } from '../../utils/date';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ProgressBar } from '../common/ProgressBar';

interface StudentStatusModalProps {
  assignment: Assignment | null;
  students: User[];
  submissions: SubmissionRecord[];
  onClose: () => void;
}

type RosterFilter = 'all' | 'submitted' | 'pending';

export function StudentStatusModal({
  assignment,
  students,
  submissions,
  onClose,
}: StudentStatusModalProps) {
  const [filter, setFilter] = useState<RosterFilter>('all');

  const rows = useMemo(() => {
    if (!assignment) return [];
    const subByStudent = new Map<string, SubmissionRecord>();
    submissions
      .filter((s) => s.assignmentId === assignment.id)
      .forEach((s) => subByStudent.set(s.studentId, s));

    return students
      .filter((student) => assignment.assignedStudentIds.includes(student.id))
      .map((student) => ({
        student,
        submission: subByStudent.get(student.id),
      }));
  }, [assignment, students, submissions]);

  if (!assignment) return null;

  const submittedCount = rows.filter((r) => Boolean(r.submission)).length;
  const totalCount = rows.length;
  const percentage = totalCount > 0 ? Math.round((submittedCount / totalCount) * 100) : 0;

  const visibleRows = rows.filter((r) => {
    if (filter === 'submitted') return Boolean(r.submission);
    if (filter === 'pending') return !r.submission;
    return true;
  });

  return (
    <Modal
      isOpen={Boolean(assignment)}
      onClose={onClose}
      maxWidthClass="max-w-xl"
      title={`Student Roster · ${assignment.title}`}
      description="Individual submission status for every student assigned to this task."
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Class completion rate
            </span>
            <span className="font-mono font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {submittedCount} / {totalCount} ({percentage}%)
            </span>
          </div>
          <ProgressBar
            value={submittedCount}
            max={totalCount}
            label="Class completion rate"
            tone="emerald"
          />
        </div>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Filter student roster">
          {(
            [
              { value: 'all', label: `All (${totalCount})` },
              { value: 'submitted', label: `Submitted (${submittedCount})` },
              { value: 'pending', label: `Not Submitted (${totalCount - submittedCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={filter === tab.value}
              onClick={() => setFilter(tab.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                filter === tab.value
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border border-stone-200 bg-white text-zinc-600 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <ul className="max-h-72 divide-y divide-stone-100 overflow-y-auto rounded-lg border border-stone-200 dark:divide-zinc-800 dark:border-zinc-800">
          {visibleRows.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No students match this filter.
            </li>
          ) : (
            visibleRows.map(({ student, submission }) => (
              <li
                key={student.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                    {student.avatarInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                      {student.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {student.email}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  {submission ? (
                    <>
                      <Badge variant="emerald">
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        Submitted
                      </Badge>
                      <span className="font-mono text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
                        {formatTimestamp(submission.submittedAt)}
                      </span>
                    </>
                  ) : (
                    <Badge variant="neutral">
                      <Clock className="size-3.5" aria-hidden="true" />
                      Not submitted
                    </Badge>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </Modal>
  );
}
