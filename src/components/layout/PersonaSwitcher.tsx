import { Check, ChevronDown, GraduationCap, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../utils/cn';
import { Badge } from '../common/Badge';

export function PersonaSwitcher() {
  const { activeUser, admins, students, switchUser } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (!activeUser) return null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Switch user persona"
        className="flex items-center gap-2.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-left text-sm shadow-2xs transition-colors hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white dark:bg-indigo-500">
          {activeUser.avatarInitials}
        </span>
        <span className="hidden sm:flex sm:flex-col">
          <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {activeUser.name}
          </span>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {activeUser.role === 'admin' ? 'Professor · Admin' : 'Student'}
          </span>
        </span>
        <ChevronDown
          className={cn(
            'size-4 text-zinc-400 transition-transform duration-150',
            isOpen && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Select persona"
          className="fixed inset-x-4 top-16 z-40 rounded-xl border border-stone-200 bg-white p-2 shadow-lg sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-72 sm:origin-top-right dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Professors (Admin)
            </span>
          </div>
          <div className="space-y-0.5">
            {admins.map((user) => {
              const selected = user.id === activeUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    switchUser(user.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                    selected
                      ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100'
                      : 'text-zinc-700 hover:bg-stone-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-stone-200 text-[11px] font-semibold text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100">
                      {user.avatarInitials}
                    </span>
                    <span className="truncate font-medium">{user.name}</span>
                  </span>
                  {selected ? (
                    <Check className="size-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  ) : (
                    <Badge variant="indigo">Admin</Badge>
                  )}
                </button>
              );
            })}
          </div>

          <div className="my-2 border-t border-stone-200 dark:border-zinc-800" />

          <div className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="size-3.5" aria-hidden="true" />
              Students
            </span>
          </div>
          <div className="space-y-0.5">
            {students.map((user) => {
              const selected = user.id === activeUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    switchUser(user.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                    selected
                      ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100'
                      : 'text-zinc-700 hover:bg-stone-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-stone-200 text-[11px] font-semibold text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100">
                      {user.avatarInitials}
                    </span>
                    <span className="truncate font-medium">{user.name}</span>
                  </span>
                  {selected && (
                    <Check className="size-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
