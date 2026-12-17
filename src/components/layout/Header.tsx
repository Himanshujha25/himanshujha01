import { BookOpenCheck, LogOut, Menu, Moon, RotateCcw, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PersonaSwitcher } from './PersonaSwitcher';

interface HeaderProps {
  onOpenMobileMenu?: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const { activeUser, theme, toggleTheme, resetDemoData, logout } = useApp();

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-xs dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          {activeUser && onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-700 hover:bg-stone-100 lg:hidden dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Menu className="size-4" aria-hidden="true" />
            </button>
          )}

          <div className={activeUser ? 'flex items-center gap-2.5 lg:hidden' : 'flex items-center gap-2.5'}>
            <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white dark:bg-indigo-500">
              <BookOpenCheck className="size-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Joineazy
              </span>
              <span className="hidden text-xs text-zinc-500 sm:block dark:text-zinc-400">
                Assignment &amp; Review Studio
              </span>
            </div>
          </div>

          {activeUser && (
            <div className="hidden lg:block">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {activeUser.role === 'admin' ? 'Professor Dashboard' : 'Student Dashboard'}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {activeUser.department}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeUser && <PersonaSwitcher />}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-700 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {theme === 'dark' ? (
              <Sun className="size-4" aria-hidden="true" />
            ) : (
              <Moon className="size-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            aria-label="Reset demo data"
            title="Reset demo data"
            className="hidden size-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-700 transition-colors hover:bg-stone-100 sm:inline-flex dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>

          {activeUser && (
            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              title="Back to Home / Sign out"
              className="inline-flex size-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-zinc-700 transition-colors hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
