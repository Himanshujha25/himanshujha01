export type DueUrgency = 'overdue' | 'due-soon' | 'upcoming';

/**
 * Formats an ISO date string into a concise, readable date + time string.
 */
export function formatDueDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Formats a submission timestamp for audit logs and student drawers.
 */
export function formatTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Unknown time';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Determines urgency relative to the current time.
 * Submitted assignments should not be flagged as overdue by callers.
 */
export function getDueUrgency(isoDate: string, now: Date = new Date()): DueUrgency {
  const due = new Date(isoDate);
  if (Number.isNaN(due.getTime())) return 'upcoming';

  const diffMs = due.getTime() - now.getTime();
  if (diffMs < 0) return 'overdue';

  const fortyEightHoursMs = 48 * 60 * 60 * 1000;
  if (diffMs <= fortyEightHoursMs) return 'due-soon';

  return 'upcoming';
}

/**
 * Returns a short relative time label such as "2d overdue", "Due in 5h", or "Due in 4d".
 */
export function getRelativeDueLabel(isoDate: string, now: Date = new Date()): string {
  const due = new Date(isoDate);
  if (Number.isNaN(due.getTime())) return '';

  const diffMs = due.getTime() - now.getTime();
  const absHours = Math.round(Math.abs(diffMs) / (1000 * 60 * 60));
  const absDays = Math.round(Math.abs(diffMs) / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    if (absHours < 24) return `${Math.max(1, absHours)}h overdue`;
    return `${absDays}d overdue`;
  }

  if (absHours < 1) return 'Due in <1h';
  if (absHours < 24) return `Due in ${absHours}h`;
  return `Due in ${absDays}d`;
}
