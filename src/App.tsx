import { AlertTriangle } from 'lucide-react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { DashboardSkeleton } from './components/common/Skeleton';
import { ToastContainer } from './components/common/ToastContainer';
import { Header } from './components/layout/Header';
import { LoginScreen } from './components/layout/LoginScreen';
import { StudentDashboard } from './components/student/StudentDashboard';
import { AppProvider, useApp } from './context/AppContext';

function AppContent() {
  const { activeUser, isLoading, error, clearError, resetDemoData } = useApp();

  return (
    <div className="min-h-dvh bg-stone-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Header />

      {error && (
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetDemoData}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Restore Defaults
              </button>
              <button
                type="button"
                onClick={clearError}
                className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-900/40"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {!activeUser ? (
        <LoginScreen />
      ) : (
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          {isLoading ? (
            <DashboardSkeleton />
          ) : activeUser.role === 'admin' ? (
            <AdminDashboard />
          ) : (
            <StudentDashboard />
          )}
        </main>
      )}

      <ToastContainer />
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
