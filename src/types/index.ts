export type Role = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  avatarInitials: string;
}

export type TargetAudience = 'all' | 'selected';

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO date string (YYYY-MM-DDTHH:mm)
  driveLink: string;
  createdBy: string; // Admin user ID
  targetAudience: TargetAudience;
  assignedStudentIds: string[]; // Explicit list of student IDs (populated for both 'all' and 'selected')
  createdAt: string;
  updatedAt: string;
}

export type ReviewStatus = 'pending_review' | 'reviewed' | 'needs_revision';

export interface SubmissionRecord {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string; // ISO timestamp
  submissionUrl?: string;
  note?: string;
  reviewStatus?: ReviewStatus;
  professorFeedback?: string;
}

export interface PersistedState {
  version: number;
  activeUserId: string | null;
  assignments: Assignment[];
  submissions: SubmissionRecord[];
}

export type StudentFilterStatus = 'all' | 'pending' | 'submitted' | 'overdue';
export type SortOption = 'due-asc' | 'due-desc' | 'title-asc' | 'completion-desc';
export type ThemeMode = 'light' | 'dark';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
}
