import { ClipboardList, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { Assignment, SortOption } from '../../types';
import { Badge } from '../common/Badge';
import { EmptyState } from '../common/EmptyState';
import { ProgressBar } from '../common/ProgressBar';
import { AdminAssignmentCard } from './AdminAssignmentCard';
import { AssignmentFormModal } from './AssignmentFormModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { StudentStatusModal } from './StudentStatusModal';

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
  const [sortBy, setSortBy] = useState<SortOption>('due-asc');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null);
  const [rosterAssignment, setRosterAssignment] = useState<Assignment | null>(null);

  // Strict Admin isolation: only assignments created by the logged-in professor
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
  }, [myAssignments, searchQuery, sortBy, submissionCounts]);

  if (!activeUser) return null;

  const openCreateModal = () => {
    setEditingAssignment(null);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Professor Overview KPIs */}
      <section aria-labelledby="admin-overview-heading" className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-indigo-600 uppercase dark:text-indigo-400">
              Professor Workspace · {activeUser.department}
            </p>
            <h1
              id="admin-overview-heading"
              className="mt-1 text-2xl font-bold text-balance text-zinc-900 dark:text-zinc-100"
            >
              {activeUser.name}
            </h1>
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

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Published Assignments
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-zinc-900 tabular-nums dark:text-zinc-100">
              {overviewStats.totalAssignments}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Only visible to you &amp; assigned students
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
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
              Across all active cohorts
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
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

      {/* Search & Sort Toolbar */}
      <section aria-label="Search and sort created assignments" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Your Assignments ({filteredAssignments.length})
        </h2>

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
          description="No assignments match your current search query."
          actionLabel="Clear search"
          onAction={() => setSearchQuery('')}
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
