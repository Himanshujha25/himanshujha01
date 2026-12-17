import {
  BookOpenCheck,
  ClipboardList,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../utils/cn';
import { Badge } from '../common/Badge';

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ isMobileOpen, onCloseMobile }: SidebarProps) {
  const { activeUser, assignments, submissions, logout, resetDemoData } = useApp();

  if (!activeUser) return null;

  const isAdmin = activeUser.role === 'admin';

  const relevantCount = isAdmin
    ? assignments.filter((a) => a.createdBy === activeUser.id).length
    : assignments.filter((a) => a.assignedStudentIds.includes(activeUser.id)).length;

  const submittedCount = isAdmin
    ? 0
    : assignments.filter(
        (a) =>
          a.assignedStudentIds.includes(activeUser.id) &&
          submissions.some((s) => s.assignmentId === a.id && s.studentId === activeUser.id),
      ).length;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white dark:bg-indigo-500">
              <BookOpenCheck className="size-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Joineazy
              </span>
              <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                {isAdmin ? 'Professor Studio' : 'Student Portal'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex size-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-stone-100 lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Workspace navigation" className="space-y-1">
          <div className="flex items-center justify-between rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100">
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="size-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              {isAdmin ? 'Assignments' : 'My Coursework'}
            </span>
            <span className="rounded-full bg-white px-2 py-0.5 font-mono text-xs text-indigo-700 tabular-nums shadow-2xs dark:bg-zinc-900 dark:text-indigo-300">
              {relevantCount}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-zinc-600 transition-colors hover:bg-stone-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <Home className="size-4" aria-hidden="true" />
            Home &amp; Sign In
          </button>
        </nav>

        {/* Quick Context Tip */}
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            <ClipboardList className="size-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            {isAdmin ? 'Professor Guide' : 'Submission Guide'}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
            {isAdmin
              ? 'Create assignments for all or selected students, and inspect individual submission timestamps via View Student Status.'
              : `You have completed ${submittedCount} of ${relevantCount} assigned tasks. Upload to Drive first, then click "Yes, I have submitted".`}
          </p>
        </div>
      </div>

      {/* Bottom Profile & Reset */}
      <div className="space-y-2 border-t border-stone-200 pt-4 dark:border-zinc-800">
        <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white dark:bg-indigo-500">
              {activeUser.avatarInitials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {activeUser.name}
              </p>
              <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                {activeUser.department}
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <Badge variant={isAdmin ? 'indigo' : 'emerald'}>
              {isAdmin ? (
                <>
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  Professor
                </>
              ) : (
                <>
                  <GraduationCap className="size-3" aria-hidden="true" />
                  Student
                </>
              )}
            </Badge>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                onCloseMobile();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              Reset data
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-red-900/60 dark:hover:bg-red-950/40 dark:hover:text-red-400"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Workspace sidebar"
        className="hidden w-64 shrink-0 border-r border-stone-200 bg-white lg:block dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="sticky top-0 h-dvh overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-zinc-950/50"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside
            className={cn(
              'relative z-10 h-dvh w-72 max-w-[85vw] border-r border-stone-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900',
            )}
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
