import { ClipboardList, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { Assignment, SortOption } from '../../types';
import { cn } from '../../utils/cn';
import { getDueUrgency } from '../../utils/date';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { ProgressBar } from '../common/ProgressBar';
import { AdminAssignmentCard } from './AdminAssignmentCard';
import { AssignmentFormModal } from './AssignmentFormModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { StudentStatusModal } from './StudentStatusModal';

type AdminFilter = 'all' | 'active' | 'past_due' | 'completed';

const ADMIN_FILTER_TABS: { value: AdminFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'past_due', label: 'Past Due' },
  { value: 'completed', label: '100% Complete' },
];

export function AdminDashboard() {
  const {
    activeUser,
    students,
    assignments,
    submissions,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    updateSubmissionReview,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [adminFilter, setAdminFilter] = useState<AdminFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('due-asc');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null);
  const [rosterAssignment, setRosterAssignment] = useState<Assignment | null>(null);

  const myAssignments = useMemo(() => {
    if (!activeUser) return [];
    return assignments.filter((a) => a.createdBy === activeUser.id);
  }, [assignments, activeUser]);

  const submissionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const assignment of myAssignments) {
      const assignedSet = new Set(assignment.assignedStudentIds);
      const count = submissions.filter(
        (s) => s.assignmentId === assignment.id && assignedSet.has(s.studentId),
      ).length;
      counts.set(assignment.id, count);
    }
    return counts;
  }, [myAssignments, submissions]);

  const overviewStats = useMemo(() => {
    let totalExpected = 0;
    let totalSubmitted = 0;
    for (const a of myAssignments) {
      totalExpected += a.assignedStudentIds.length;
      totalSubmitted += submissionCounts.get(a.id) ?? 0;
    }
    const avgCompletion =
      totalExpected > 0 ? Math.round((totalSubmitted / totalExpected) * 100) : 0;
    return {
      totalAssignments: myAssignments.length,
      totalSubmitted,
      totalExpected,
      avgCompletion,
    };
  }, [myAssignments, submissionCounts]);

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = myAssignments.filter((a) => {
      const submitted = submissionCounts.get(a.id) ?? 0;
      const total = a.assignedStudentIds.length;
      const isComplete = total > 0 && submitted >= total;
      const isPastDue = getDueUrgency(a.dueDate) === 'overdue';

      if (adminFilter === 'completed' && !isComplete) return false;
      if (adminFilter === 'past_due' && !isPastDue) return false;
      if (adminFilter === 'active' && (isPastDue || isComplete)) return false;

      if (!query) return true;
      return (
        a.title.toLowerCase().includes(query) || a.description.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
      if (sortBy === 'completion-desc') {
        const rateA =
          a.assignedStudentIds.length > 0
            ? (submissionCounts.get(a.id) ?? 0) / a.assignedStudentIds.length
            : 0;
        const rateB =
          b.assignedStudentIds.length > 0
            ? (submissionCounts.get(b.id) ?? 0) / b.assignedStudentIds.length
            : 0;
        return rateB - rateA;
      }
      const timeA = new Date(a.dueDate).getTime();
      const timeB = new Date(b.dueDate).getTime();
      return sortBy === 'due-desc' ? timeB - timeA : timeA - timeB;
    });
  }, [myAssignments, adminFilter, searchQuery, sortBy, submissionCounts]);

  if (!activeUser) return null;

  const openCreateModal = () => {
    setEditingAssignment(null);
    setIsFormOpen(true);
  };

  const hasActiveFilters = searchQuery.trim() !== '' || adminFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Header + Unified Summary Strip */}
      <section aria-labelledby="admin-overview-heading" className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1
              id="admin-overview-heading"
              className="text-2xl font-bold tracking-tight text-balance text-zinc-900 dark:text-zinc-100"
            >
              {activeUser.name}
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {activeUser.department} · Manage published coursework and inspect student submissions.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            <Plus className="size-4" aria-hidden="true" />
            New Assignment
          </button>
        </div>

        <div className="grid divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-2xs sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="p-5">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Published Assignments
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
              {overviewStats.totalAssignments}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Isolated to your professor account
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Submissions Received
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
              {overviewStats.totalSubmitted}
              <span className="text-sm font-normal text-zinc-500 dark:text-zinc-400">
                {' '}
                / {overviewStats.totalExpected}
              </span>
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Across all assigned students
            </p>
          </div>

          <div className="p-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-500 dark:text-zinc-400">
                Average Completion
              </span>
              <Badge variant="indigo">
                <span className="font-mono tabular-nums">{overviewStats.avgCompletion}%</span>
              </Badge>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
              {overviewStats.avgCompletion}%
            </p>
            <div className="mt-3">
              <ProgressBar
                value={overviewStats.totalSubmitted}
                max={overviewStats.totalExpected}
                label="Average completion across all assignments"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter, Search & Sort Toolbar */}
      <section
        aria-label="Filter and sort created assignments"
        className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Created assignments filter"
        >
          {ADMIN_FILTER_TABS.map((tab) => {
            const active = adminFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setAdminFilter(tab.value)}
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
              placeholder="Search your assignments..."
              aria-label="Search your assignments"
              className="w-full rounded-lg border border-stone-200 bg-white py-1.5 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none sm:w-56 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort assignments"
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm text-zinc-700 focus:border-indigo-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <option value="due-asc">Due Date (Earliest)</option>
            <option value="due-desc">Due Date (Latest)</option>
            <option value="completion-desc">Completion Rate</option>
            <option value="title-asc">Title (A–Z)</option>
          </select>
        </div>
      </section>

      {/* Assignment Cards or Empty State */}
      {myAssignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No assignments created yet"
          description="Publish your first assignment with a Drive submission link and assign it to all or selected students."
          actionLabel="Create your first assignment"
          onAction={openCreateModal}
        />
      ) : filteredAssignments.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching assignments"
          description="No assignments match your current search or filter."
          actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
          onAction={
            hasActiveFilters
              ? () => {
                  setSearchQuery('');
                  setAdminFilter('all');
                }
              : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {filteredAssignments.map((assignment) => (
            <li key={assignment.id} className="flex">
              <div className="flex w-full [&>article]:w-full">
                <AdminAssignmentCard
                  assignment={assignment}
                  submittedCount={submissionCounts.get(assignment.id) ?? 0}
                  totalAssigned={assignment.assignedStudentIds.length}
                  onViewRoster={setRosterAssignment}
                  onEdit={(item) => {
                    setEditingAssignment(item);
                    setIsFormOpen(true);
                  }}
                  onDelete={setDeletingAssignment}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <AssignmentFormModal
        key={editingAssignment ? editingAssignment.id : isFormOpen ? 'new' : 'closed'}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingAssignment(null);
        }}
        students={students}
        editingAssignment={editingAssignment}
        onSubmit={(values) => {
          if (editingAssignment) {
            updateAssignment(editingAssignment.id, values);
          } else {
            createAssignment(values);
          }
        }}
      />

      <DeleteConfirmModal
        assignment={deletingAssignment}
        onClose={() => setDeletingAssignment(null)}
        onConfirm={deleteAssignment}
      />

      <StudentStatusModal
        assignment={rosterAssignment}
        students={students}
        submissions={submissions}
        onUpdateReview={updateSubmissionReview}
        onClose={() => setRosterAssignment(null)}
      />
    </div>
  );
}
