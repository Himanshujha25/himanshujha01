import type { TargetAudience } from '../types';

export interface AssignmentFormValues {
  title: string;
  description: string;
  dueDate: string;
  driveLink: string;
  targetAudience: TargetAudience;
  assignedStudentIds: string[];
}

export type AssignmentFormErrors = Partial<Record<keyof AssignmentFormValues, string>>;

/**
 * Validates that a URL is a safe https:// (or http:// for local dev) link.
 * Explicitly blocks javascript:, data:, and malformed URLs.
 */
export function isValidExternalUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateAssignmentForm(values: AssignmentFormValues): AssignmentFormErrors {
  const errors: AssignmentFormErrors = {};

  if (!values.title.trim()) {
    errors.title = 'Assignment title is required.';
  } else if (values.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  }

  if (!values.description.trim()) {
    errors.description = 'Please provide instructions or a short description.';
  } else if (values.description.trim().length < 10) {
    errors.description = 'Description should be at least 10 characters.';
  }

  if (!values.dueDate) {
    errors.dueDate = 'Due date and time are required.';
  } else if (Number.isNaN(new Date(values.dueDate).getTime())) {
    errors.dueDate = 'Please enter a valid date and time.';
  }

  if (!values.driveLink.trim()) {
    errors.driveLink = 'External Drive submission link is required.';
  } else if (!isValidExternalUrl(values.driveLink)) {
    errors.driveLink = 'Enter a valid URL starting with https:// (e.g., https://drive.google.com/...).';
  }

  if (values.targetAudience === 'selected' && values.assignedStudentIds.length === 0) {
    errors.assignedStudentIds = 'Select at least one student when targeting selected students.';
  }

  return errors;
}
