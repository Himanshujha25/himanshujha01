import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  FolderUp,
  GraduationCap,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import type { Role } from '../../types';
import { cn } from '../../utils/cn';
import { Badge } from '../common/Badge';

const HIGHLIGHTS = [
  {
    icon: Lock,
    title: 'Strict Role Isolation',
    description:
      'Students only see assignments targeted to them; professors only manage coursework they created.',
  },
  {
    icon: FolderUp,
    title: 'Two-Step Drive Verification',
    description:
      'Students upload to Google Drive and confirm submission through a two-step verification dialog.',
  },
  {
    icon: Users,
    title: 'Live Class Completion Roster',
    description:
      'Professors track every assigned student’s submission status and timestamp in real time.',
  },
];

export function LoginScreen() {
  const { admins, students, switchUser } = useApp();
  const [selectedRole, setSelectedRole] = useState<Role>('student');
  const [email, setEmail] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const visiblePersonas = selectedRole === 'admin' ? admins : students;

  const handleEmailSignIn = (e: FormEvent) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setLoginError('Enter your Joineazy email or pick a demo account below.');
      return;
    }

    const match = visiblePersonas.find((u) => u.email.toLowerCase() === normalized);
    if (!match) {
      setLoginError(
        `No ${selectedRole === 'admin' ? 'professor' : 'student'} account found for "${email.trim()}". Try one of the demo accounts below.`,
      );
      return;
    }

    setLoginError(null);
    switchUser(match.id);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Home Overview */}
        <section aria-labelledby="home-hero-heading" className="space-y-6 lg:col-span-7">
          <div>
            <Badge variant="indigo">
              <BookOpenCheck className="size-3.5" aria-hidden="true" />
              Joineazy Academic Studio
            </Badge>
            <h1
              id="home-hero-heading"
              className="mt-4 text-3xl font-bold tracking-tight text-balance text-zinc-900 sm:text-4xl dark:text-zinc-100"
            >
              Manage coursework, verify Drive submissions, and track class progress in one place.
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
              A focused workspace for professors and students. Sign in with your role on the right
              to explore live assignment tracking—all changes persist automatically in your browser.
            </p>
          </div>

          <ul className="grid gap-3.5 sm:grid-cols-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
                    <Icon className="size-4" aria-hidden="true" />
                  </div>
                  <h2 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
                    {item.description}
                  </p>
                </li>
              );
            })}
          </ul>

          {/* Clear 3-step visual workflow */}
          <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
              How the workflow works
            </h2>
            <ol className="mt-3 grid gap-3 sm:grid-cols-3">
              <li className="flex items-start gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-zinc-900 font-mono text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  1
                </span>
                <div className="text-xs">
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">Sign in by Role</p>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                    Choose Student or Professor view.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-zinc-900 font-mono text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                  2
                </span>
                <div className="text-xs">
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">Submit or Publish</p>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                    Upload to Drive &amp; confirm in two steps.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-xs font-semibold text-white">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                </span>
                <div className="text-xs">
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">Track Completion</p>
                  <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                    Live progress bars &amp; student rosters.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* Right: Sign-In Card */}
        <section
          aria-labelledby="login-card-heading"
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2
            id="login-card-heading"
            className="text-lg font-bold text-zinc-900 dark:text-zinc-100"
          >
            Sign in to your workspace
          </h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Select your role, enter a seeded email, or pick a quick demo account.
          </p>

          {/* Role Toggle Tabs */}
          <div
            role="tablist"
            aria-label="Select account role"
            className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-stone-100 p-1 dark:bg-zinc-800/80"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedRole === 'student'}
              onClick={() => {
                setSelectedRole('student');
                setLoginError(null);
              }}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors',
                selectedRole === 'student'
                  ? 'bg-white text-zinc-900 shadow-2xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100',
              )}
            >
              <GraduationCap className="size-3.5" aria-hidden="true" />
              Student ({students.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedRole === 'admin'}
              onClick={() => {
                setSelectedRole('admin');
                setLoginError(null);
              }}
              className={cn(
                'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors',
                selectedRole === 'admin'
                  ? 'bg-white text-zinc-900 shadow-2xs dark:bg-zinc-900 dark:text-zinc-100'
                  : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100',
              )}
            >
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Professor ({admins.length})
            </button>
          </div>

          {/* Email Sign-In Form */}
          <form onSubmit={handleEmailSignIn} noValidate className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                University Email
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  placeholder={
                    selectedRole === 'admin'
                      ? 'elena.vance@joineazy.edu'
                      : 'aarav.sharma@joineazy.edu'
                  }
                  aria-invalid={Boolean(loginError)}
                  className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                >
                  Sign In
                </button>
              </div>
              {loginError && (
                <p role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  {loginError}
                </p>
              )}
            </div>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-stone-200 dark:bg-zinc-800" />
            <span className="text-[11px] font-medium text-zinc-500 uppercase dark:text-zinc-400">
              Quick Demo Access
            </span>
            <div className="h-px flex-1 bg-stone-200 dark:bg-zinc-800" />
          </div>

          {/* One-click Demo Persona List */}
          <ul className="space-y-2">
            {visiblePersonas.map((persona) => (
              <li key={persona.id}>
                <button
                  type="button"
                  onClick={() => switchUser(persona.id)}
                  className="group flex w-full items-center justify-between rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                        persona.role === 'admin'
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                          : 'bg-stone-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200',
                      )}
                    >
                      {persona.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {persona.name}
                      </p>
                      <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                        {persona.email}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="size-4 shrink-0 text-zinc-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
