import { CheckCircle2, Clock, Download, ExternalLink } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Assignment, ReviewStatus, SubmissionRecord, User } from '../../types';
import { cn } from '../../utils/cn';
import { formatTimestamp } from '../../utils/date';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { ProgressBar } from '../common/ProgressBar';

interface StudentStatusModalProps {
  assignment: Assignment | null;
  students: User[];
  submissions: SubmissionRecord[];
  onUpdateReview: (submissionId: string, status: ReviewStatus, feedback?: string) => void;
  onClose: () => void;
}

type RosterFilter = 'all' | 'submitted' | 'pending';

export function StudentStatusModal({
  assignment,
  students,
  submissions,
  onUpdateReview,
  onClose,
}: StudentStatusModalProps) {
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});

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

  const handleExportCsv = () => {
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const header = [
      'Student Name',
      'Email',
      'Status',
      'Submitted At',
      'Review Status',
      'Drive Link',
      'Student Note',
      'Professor Feedback',
    ];
    const dataRows = rows.map(({ student, submission }) => [
      student.name,
      student.email,
      submission ? 'Submitted' : 'Not Submitted',
      submission ? submission.submittedAt : '',
      submission?.reviewStatus ?? '',
      submission?.submissionUrl ?? '',
      submission?.note ?? '',
      submission?.professorFeedback ?? '',
    ]);

    const csv = [header, ...dataRows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${assignment.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-roster.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      isOpen={Boolean(assignment)}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      title={`Student Roster · ${assignment.title}`}
      description="Inspect individual submissions, attached Drive links, and update review status."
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter student roster">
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

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>

        <ul className="max-h-80 divide-y divide-stone-100 overflow-y-auto rounded-lg border border-stone-200 dark:divide-zinc-800 dark:border-zinc-800">
          {visibleRows.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
              No students match this filter.
            </li>
          ) : (
            visibleRows.map(({ student, submission }) => (
              <li key={student.id} className="space-y-2 px-4 py-3.5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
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

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {submission ? (
                      <>
                        <Badge variant="emerald">
                          <CheckCircle2 className="size-3.5" aria-hidden="true" />
                          Submitted
                        </Badge>
                        <select
                          aria-label={`Review status for ${student.name}`}
                          value={submission.reviewStatus ?? 'pending_review'}
                          onChange={(e) =>
                            onUpdateReview(submission.id, e.target.value as ReviewStatus)
                          }
                          className="rounded-md border border-stone-200 bg-white px-2 py-1 text-xs font-medium text-zinc-700 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                        >
                          <option value="pending_review">Pending Review</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="needs_revision">Needs Revision</option>
                        </select>
                      </>
                    ) : (
                      <Badge variant="neutral">
                        <Clock className="size-3.5" aria-hidden="true" />
                        Not submitted
                      </Badge>
                    )}
                  </div>
                </div>

                {submission && (
                  <div className="ml-11 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="font-mono tabular-nums">
                        {formatTimestamp(submission.submittedAt)}
                      </span>
                      {submission.submissionUrl && (
                        <a
                          href={submission.submissionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          <ExternalLink className="size-3" aria-hidden="true" />
                          Student Drive File
                        </a>
                      )}
                      {submission.note && (
                        <span className="italic text-zinc-600 dark:text-zinc-300">
                          “{submission.note}”
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        aria-label={`Feedback for ${student.name}`}
                        value={feedbackDrafts[submission.id] ?? submission.professorFeedback ?? ''}
                        onChange={(e) =>
                          setFeedbackDrafts((prev) => ({
                            ...prev,
                            [submission.id]: e.target.value,
                          }))
                        }
                        placeholder="Add optional feedback for student..."
                        className="min-w-0 flex-1 rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateReview(
                            submission.id,
                            submission.reviewStatus ?? 'pending_review',
                            feedbackDrafts[submission.id] ?? submission.professorFeedback ?? '',
                          )
                        }
                        className="shrink-0 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))
          )}
        </ul>
      </div>
    </Modal>
  );
}
