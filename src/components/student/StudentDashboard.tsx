import { BookOpen, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { Assignment, SortOption, StudentFilterStatus } from '../../types';
import { cn } from '../../utils/cn';
import { getDueUrgency } from '../../utils/date';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { ProgressBar } from '../common/ProgressBar';
import { StudentAssignmentCard } from './StudentAssignmentCard';
import { StudentAssignmentDetailModal } from './StudentAssignmentDetailModal';
import { SubmitConfirmModal } from './SubmitConfirmModal';

type DueDateFilter = 'all' | 'soon' | 'week' | 'past';

const FILTER_TABS: { value: StudentFilterStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'overdue', label: 'Overdue' },
];

export function StudentDashboard() {
  const { activeUser, users, assignments, submissions, submitAssignment, withdrawSubmission } =
    useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StudentFilterStatus>('all');
  const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('due-asc');
  const [pendingSubmitAssignment, setPendingSubmitAssignment] = useState<Assignment | null>(null);
  const [detailAssignment, setDetailAssignment] = useState<Assignment | null>(null);

  const professorMap = useMemo(() => {
    const map = new Map<string, string>();
    users.forEach((u) => map.set(u.id, u.name));
    return map;
  }, [users]);

  const myAssignments = useMemo(() => {
    if (!activeUser) return [];
    return assignments.filter((a) => a.assignedStudentIds.includes(activeUser.id));
  }, [assignments, activeUser]);

  const mySubmissionMap = useMemo(() => {
    const map = new Map<string, (typeof submissions)[number]>();
    if (!activeUser) return map;
    submissions
      .filter((s) => s.studentId === activeUser.id)
      .forEach((s) => map.set(s.assignmentId, s));
    return map;
  }, [submissions, activeUser]);

  const stats = useMemo(() => {
    const total = myAssignments.length;
    let submittedCount = 0;
    let overdueCount = 0;
    for (const a of myAssignments) {
      if (mySubmissionMap.has(a.id)) {
        submittedCount += 1;
      } else if (getDueUrgency(a.dueDate) === 'overdue') {
        overdueCount += 1;
      }
    }
    const pendingCount = total - submittedCount;
    return { total, submittedCount, pendingCount, overdueCount };
  }, [myAssignments, mySubmissionMap]);

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const now = Date.now();
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    const filtered = myAssignments.filter((a) => {
      const isSubmitted = mySubmissionMap.has(a.id);
      const urgency = getDueUrgency(a.dueDate);
      const isOverdue = !isSubmitted && urgency === 'overdue';

      if (statusFilter === 'submitted' && !isSubmitted) return false;
      if (statusFilter === 'pending' && isSubmitted) return false;
      if (statusFilter === 'overdue' && !isOverdue) return false;

      if (dueDateFilter !== 'all') {
        const dueMs = new Date(a.dueDate).getTime();
        const diff = dueMs - now;
        if (dueDateFilter === 'past' && diff >= 0) return false;
        if (dueDateFilter === 'soon' && (diff < 0 || diff > 48 * 60 * 60 * 1000)) return false;
        if (dueDateFilter === 'week' && (diff < 0 || diff > sevenDaysMs)) return false;
      }

      if (query) {
        const profName = (professorMap.get(a.createdBy) ?? '').toLowerCase();
        const matches =
          a.title.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query) ||
          profName.includes(query);
        if (!matches) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
      const timeA = new Date(a.dueDate).getTime();
      const timeB = new Date(b.dueDate).getTime();
      return sortBy === 'due-desc' ? timeB - timeA : timeA - timeB;
    });
  }, [
    myAssignments,
    mySubmissionMap,
    statusFilter,
    dueDateFilter,
    searchQuery,
    sortBy,
    professorMap,
  ]);

  if (!activeUser) return null;

  const hasActiveFilters =
    searchQuery.trim() !== '' || statusFilter !== 'all' || dueDateFilter !== 'all';
  const completionPct =
    stats.total > 0 ? Math.round((stats.submittedCount / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header + Unified Summary Strip */}
      <section aria-labelledby="student-progress-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h1
            id="student-progress-heading"
            className="text-2xl font-bold tracking-tight text-balance text-zinc-900 dark:text-zinc-100"
          >
            Welcome back, {activeUser.name.split(' ')[0]}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {activeUser.department} · Upload to Drive first, then confirm submission.
          </p>
        </div>

        <div className="grid divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-2xs sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="p-5 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Coursework Progress
              </span>
              <Badge variant="emerald">
                <span className="font-mono tabular-nums">
                  {stats.submittedCount} of {stats.total} submitted
                </span>
              </Badge>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <p className="font-mono text-2xl font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
                {completionPct}%
              </p>
              <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                {stats.pendingCount} pending
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar
                value={stats.submittedCount}
                max={stats.total}
                label="Overall assignment completion"
                tone="emerald"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center p-5">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Deadline Status
            </span>
            <p
              className={cn(
                'mt-2 font-mono text-2xl font-bold tabular-nums',
                stats.overdueCount > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400',
              )}
            >
              {stats.overdueCount > 0 ? `${stats.overdueCount} Overdue` : 'On Track'}
            </p>
            <p className="mt-1 text-xs text-pretty text-zinc-500 dark:text-zinc-400">
              {stats.overdueCount > 0
                ? 'Requires immediate submission.'
                : 'All pending tasks are within deadline.'}
            </p>
          </div>
        </div>
      </section>

      {/* Search, Status, Due Date & Sort Toolbar */}
      <section
        aria-label="Filter and sort assignments"
        className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Assignment status filter"
        >
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.value)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  active
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border border-stone-200 bg-white text-zinc-600 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assignments..."
              aria-label="Search assignments"
              className="w-full rounded-lg border border-stone-200 bg-white py-1.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none sm:w-52 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <select
            value={dueDateFilter}
            onChange={(e) => setDueDateFilter(e.target.value as DueDateFilter)}
            aria-label="Filter by due date"
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm text-zinc-700 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value="all">All Due Dates</option>
            <option value="soon">Due in 48h</option>
            <option value="week">Due This Week</option>
            <option value="past">Past Due</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort assignments"
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm text-zinc-700 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value="due-asc">Due Date (Earliest)</option>
            <option value="due-desc">Due Date (Latest)</option>
            <option value="title-asc">Title (A–Z)</option>
          </select>
        </div>
      </section>

      {/* Assignment Grid or Empty State */}
      {myAssignments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No assignments assigned yet"
          description="Your professors have not assigned any coursework to your account yet."
        />
      ) : filteredAssignments.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching assignments"
          description="No assignments match your current search or filters."
          actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
          onAction={
            hasActiveFilters
              ? () => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setDueDateFilter('all');
                }
              : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {filteredAssignments.map((assignment) => (
            <li key={assignment.id} className="flex">
              <div className="flex w-full [&>article]:w-full">
                <StudentAssignmentCard
                  assignment={assignment}
                  professorName={professorMap.get(assignment.createdBy) ?? 'Professor'}
                  submission={mySubmissionMap.get(assignment.id)}
                  onRequestSubmit={setPendingSubmitAssignment}
                  onOpenDetails={setDetailAssignment}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <SubmitConfirmModal
        key={pendingSubmitAssignment?.id ?? 'closed'}
        assignment={pendingSubmitAssignment}
        onClose={() => setPendingSubmitAssignment(null)}
        onConfirm={submitAssignment}
      />

      <StudentAssignmentDetailModal
        key={detailAssignment ? `detail-${detailAssignment.id}` : 'detail-closed'}
        assignment={detailAssignment}
        professorName={
          detailAssignment
            ? (professorMap.get(detailAssignment.createdBy) ?? 'Professor')
            : 'Professor'
        }
        submission={detailAssignment ? mySubmissionMap.get(detailAssignment.id) : undefined}
        onClose={() => setDetailAssignment(null)}
        onRequestSubmit={setPendingSubmitAssignment}
        onWithdraw={withdrawSubmission}
      />
    </div>
  );
}
