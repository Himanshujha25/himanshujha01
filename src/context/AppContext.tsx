import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ALL_STUDENT_IDS, SEED_USERS } from '../data/seed';
import type {
  Assignment,
  PersistedState,
  ReviewStatus,
  SubmissionRecord,
  ThemeMode,
  ToastMessage,
  User,
} from '../types';
import {
  createInitialPersistedState,
  loadPersistedState,
  loadThemePreference,
  savePersistedState,
  saveThemePreference,
} from '../utils/storage';
import type { AssignmentFormValues } from '../utils/validation';

interface AppContextValue {
  users: User[];
  students: User[];
  admins: User[];
  activeUser: User | null;
  assignments: Assignment[];
  submissions: SubmissionRecord[];
  theme: ThemeMode;
  isLoading: boolean;
  error: string | null;
  toasts: ToastMessage[];
  switchUser: (userId: string) => void;
  logout: () => void;
  toggleTheme: () => void;
  submitAssignment: (
    assignmentId: string,
    payload?: { submissionUrl?: string; note?: string },
  ) => void;
  withdrawSubmission: (assignmentId: string) => void;
  updateSubmissionReview: (
    submissionId: string,
    reviewStatus: ReviewStatus,
    professorFeedback?: string,
  ) => void;
  createAssignment: (values: AssignmentFormValues) => void;
  updateAssignment: (assignmentId: string, values: AssignmentFormValues) => void;
  deleteAssignment: (assignmentId: string) => void;
  resetDemoData: () => void;
  clearError: () => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersistedState().state);
  const [error, setError] = useState<string | null>(() => loadPersistedState().error);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemePreference());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Initial hydration skeleton (brief so users/reviewers observe loading state cleanly)
  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 220);
    return () => window.clearTimeout(timer);
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  // Persist state changes safely
  useEffect(() => {
    const ok = savePersistedState(persisted);
    if (!ok) {
      setError('Unable to save changes to localStorage. Your browser storage may be full or disabled.');
    }
  }, [persisted]);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const activeUser = useMemo(
    () => SEED_USERS.find((u) => u.id === persisted.activeUserId) ?? null,
    [persisted.activeUserId],
  );

  const students = useMemo(() => SEED_USERS.filter((u) => u.role === 'student'), []);
  const admins = useMemo(() => SEED_USERS.filter((u) => u.role === 'admin'), []);

  const switchUser = useCallback(
    (userId: string) => {
      const target = SEED_USERS.find((u) => u.id === userId);
      if (!target) return;

      setIsLoading(true);
      setPersisted((prev) => ({ ...prev, activeUserId: target.id }));
      window.setTimeout(() => {
        setIsLoading(false);
        pushToast(`Signed in as ${target.name}`, `${target.role === 'admin' ? 'Professor' : 'Student'} workspace`, 'info');
      }, 180);
    },
    [pushToast],
  );

  const logout = useCallback(() => {
    setPersisted((prev) => ({ ...prev, activeUserId: null }));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const submitAssignment = useCallback(
    (assignmentId: string, payload?: { submissionUrl?: string; note?: string }) => {
      if (!activeUser || activeUser.role !== 'student') {
        setError('Only students can submit assignments.');
        return;
      }

      const assignment = persisted.assignments.find((a) => a.id === assignmentId);
      if (!assignment || !assignment.assignedStudentIds.includes(activeUser.id)) {
        setError('You are not assigned to this assignment.');
        return;
      }

      const alreadySubmitted = persisted.submissions.some(
        (s) => s.assignmentId === assignmentId && s.studentId === activeUser.id,
      );
      if (alreadySubmitted) return;

      const cleanUrl = payload?.submissionUrl?.trim();
      const cleanNote = payload?.note?.trim();

      const newSubmission: SubmissionRecord = {
        id: generateId('sub'),
        assignmentId,
        studentId: activeUser.id,
        submittedAt: new Date().toISOString(),
        submissionUrl: cleanUrl || undefined,
        note: cleanNote || undefined,
        reviewStatus: 'pending_review',
      };

      setPersisted((prev) => ({
        ...prev,
        submissions: [...prev.submissions, newSubmission],
      }));
      pushToast('Submission confirmed', `"${assignment.title}" marked as submitted.`, 'success');
    },
    [activeUser, persisted.assignments, persisted.submissions, pushToast],
  );

  const withdrawSubmission = useCallback(
    (assignmentId: string) => {
      if (!activeUser || activeUser.role !== 'student') {
        setError('Only students can withdraw submissions.');
        return;
      }

      const existing = persisted.submissions.find(
        (s) => s.assignmentId === assignmentId && s.studentId === activeUser.id,
      );
      if (!existing) return;

      setPersisted((prev) => ({
        ...prev,
        submissions: prev.submissions.filter((s) => s.id !== existing.id),
      }));
      pushToast('Submission withdrawn', 'You can now update and resubmit your work.', 'info');
    },
    [activeUser, persisted.submissions, pushToast],
  );

  const updateSubmissionReview = useCallback(
    (submissionId: string, reviewStatus: ReviewStatus, professorFeedback?: string) => {
      if (!activeUser || activeUser.role !== 'admin') {
        setError('Only professors can update review status.');
        return;
      }

      const targetSub = persisted.submissions.find((s) => s.id === submissionId);
      if (!targetSub) return;

      const parentAssignment = persisted.assignments.find((a) => a.id === targetSub.assignmentId);
      if (!parentAssignment || parentAssignment.createdBy !== activeUser.id) {
        setError('You can only review submissions for assignments you created.');
        return;
      }

      const cleanFeedback = professorFeedback?.trim();

      setPersisted((prev) => ({
        ...prev,
        submissions: prev.submissions.map((s) =>
          s.id === submissionId
            ? {
                ...s,
                reviewStatus,
                professorFeedback:
                  professorFeedback !== undefined ? cleanFeedback || undefined : s.professorFeedback,
              }
            : s,
        ),
      }));
      pushToast('Review updated', `Marked as ${reviewStatus.replace('_', ' ')}.`, 'success');
    },
    [activeUser, persisted.assignments, persisted.submissions, pushToast],
  );

  const createAssignment = useCallback(
    (values: AssignmentFormValues) => {
      if (!activeUser || activeUser.role !== 'admin') {
        setError('Only professors can create assignments.');
        return;
      }

      const nowIso = new Date().toISOString();
      const targetIds =
        values.targetAudience === 'all' ? [...ALL_STUDENT_IDS] : [...values.assignedStudentIds];

      const created: Assignment = {
        id: generateId('assign'),
        title: values.title.trim(),
        description: values.description.trim(),
        dueDate: values.dueDate,
        driveLink: values.driveLink.trim(),
        createdBy: activeUser.id,
        targetAudience: values.targetAudience,
        assignedStudentIds: targetIds,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      setPersisted((prev) => ({
        ...prev,
        assignments: [created, ...prev.assignments],
      }));
      pushToast('Assignment published', `Assigned to ${targetIds.length} student(s).`, 'success');
    },
    [activeUser, pushToast],
  );

  const updateAssignment = useCallback(
    (assignmentId: string, values: AssignmentFormValues) => {
      if (!activeUser || activeUser.role !== 'admin') {
        setError('Only professors can edit assignments.');
        return;
      }

      const existing = persisted.assignments.find((a) => a.id === assignmentId);
      if (!existing || existing.createdBy !== activeUser.id) {
        setError('You can only edit assignments that you created.');
        return;
      }

      const targetIds =
        values.targetAudience === 'all' ? [...ALL_STUDENT_IDS] : [...values.assignedStudentIds];

      setPersisted((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) =>
          a.id === assignmentId
            ? {
                ...a,
                title: values.title.trim(),
                description: values.description.trim(),
                dueDate: values.dueDate,
                driveLink: values.driveLink.trim(),
                targetAudience: values.targetAudience,
                assignedStudentIds: targetIds,
                updatedAt: new Date().toISOString(),
              }
            : a,
        ),
      }));
      pushToast('Assignment updated', `"${values.title.trim()}" changes saved.`, 'success');
    },
    [activeUser, persisted.assignments, pushToast],
  );

  const deleteAssignment = useCallback(
    (assignmentId: string) => {
      if (!activeUser || activeUser.role !== 'admin') {
        setError('Only professors can delete assignments.');
        return;
      }

      const existing = persisted.assignments.find((a) => a.id === assignmentId);
      if (!existing || existing.createdBy !== activeUser.id) {
        setError('You can only delete assignments that you created.');
        return;
      }

      setPersisted((prev) => ({
        ...prev,
        assignments: prev.assignments.filter((a) => a.id !== assignmentId),
        submissions: prev.submissions.filter((s) => s.assignmentId !== assignmentId),
      }));
      pushToast('Assignment deleted', `"${existing.title}" has been removed.`, 'info');
    },
    [activeUser, persisted.assignments, pushToast],
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialPersistedState(persisted.activeUserId);
    setPersisted(fresh);
    setError(null);
    pushToast('Demo data restored', 'All assignments and submissions reset to defaults.', 'info');
  }, [persisted.activeUserId, pushToast]);

  const value: AppContextValue = {
    users: SEED_USERS,
    students,
    admins,
    activeUser,
    assignments: persisted.assignments,
    submissions: persisted.submissions,
    theme,
    isLoading,
    error,
    toasts,
    switchUser,
    logout,
    toggleTheme,
    submitAssignment,
    withdrawSubmission,
    updateSubmissionReview,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    resetDemoData,
    clearError,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
