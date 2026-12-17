export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading workspace">
      <div className="rounded-xl border border-stone-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="h-4 w-36 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
        <div className="mt-3 h-7 w-64 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
        <div className="mt-4 h-2 w-full animate-pulse rounded-full bg-stone-200 dark:bg-zinc-800" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-stone-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between">
              <div className="h-5 w-24 animate-pulse rounded-full bg-stone-200 dark:bg-zinc-800" />
              <div className="h-4 w-20 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
            </div>
            <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="mt-2 h-4 w-full animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="mt-1 h-4 w-2/3 animate-pulse rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="mt-5 flex justify-between">
              <div className="h-9 w-28 animate-pulse rounded-lg bg-stone-200 dark:bg-zinc-800" />
              <div className="h-9 w-36 animate-pulse rounded-lg bg-stone-200 dark:bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
