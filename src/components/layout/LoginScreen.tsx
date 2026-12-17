import { ArrowRight, GraduationCap, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../common/Badge';

export function LoginScreen() {
  const { admins, students, switchUser } = useApp();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <Badge variant="indigo">Mock Workspace Access</Badge>
        <h1 className="mt-3 text-3xl font-bold text-balance text-zinc-900 sm:text-4xl dark:text-zinc-100">
          Choose a role to enter the Assignment Studio
        </h1>
        <p className="mt-2.5 text-base text-pretty text-zinc-600 dark:text-zinc-400">
          Each persona sees strictly isolated data. Sign in as a Professor to publish and track
          assignments, or as a Student to review coursework and confirm Drive submissions.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* Professors */}
        <section aria-labelledby="professors-heading">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            <ShieldCheck className="size-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 id="professors-heading">Professors (Admin)</h2>
          </div>
          <ul className="space-y-3">
            {admins.map((admin) => (
              <li key={admin.id}>
                <button
                  type="button"
                  onClick={() => switchUser(admin.id)}
                  className="group flex w-full items-center justify-between rounded-xl border border-stone-200 bg-white p-4 text-left shadow-2xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {admin.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                        {admin.name}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {admin.department} · {admin.email}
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

        {/* Students */}
        <section aria-labelledby="students-heading">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            <GraduationCap className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 id="students-heading">Students</h2>
          </div>
          <ul className="space-y-3">
            {students.map((student) => (
              <li key={student.id}>
                <button
                  type="button"
                  onClick={() => switchUser(student.id)}
                  className="group flex w-full items-center justify-between rounded-xl border border-stone-200 bg-white p-4 text-left shadow-2xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-stone-100 text-sm font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                      {student.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                        {student.name}
                      </p>
                      <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {student.department} · {student.email}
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
