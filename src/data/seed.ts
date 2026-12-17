import type { Assignment, SubmissionRecord, User } from '../types';

export const SEED_USERS: User[] = [
  {
    id: 'admin-1',
    name: 'Prof. Elena Vance',
    email: 'elena.vance@joineazy.edu',
    role: 'admin',
    department: 'Computer Science',
    avatarInitials: 'EV',
  },
  {
    id: 'admin-2',
    name: 'Prof. Arjun Mehta',
    email: 'arjun.mehta@joineazy.edu',
    role: 'admin',
    department: 'Software Engineering',
    avatarInitials: 'AM',
  },
  {
    id: 'student-1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@joineazy.edu',
    role: 'student',
    department: 'B.Tech CS · Sem 6',
    avatarInitials: 'AS',
  },
  {
    id: 'student-2',
    name: 'Priya Nair',
    email: 'priya.nair@joineazy.edu',
    role: 'student',
    department: 'B.Tech CS · Sem 6',
    avatarInitials: 'PN',
  },
  {
    id: 'student-3',
    name: 'Rohan Verma',
    email: 'rohan.verma@joineazy.edu',
    role: 'student',
    department: 'B.Tech CS · Sem 6',
    avatarInitials: 'RV',
  },
  {
    id: 'student-4',
    name: 'Ananya Gupta',
    email: 'ananya.gupta@joineazy.edu',
    role: 'student',
    department: 'B.Tech CS · Sem 6',
    avatarInitials: 'AG',
  },
  {
    id: 'student-5',
    name: 'Kabir Patel',
    email: 'kabir.patel@joineazy.edu',
    role: 'student',
    department: 'B.Tech CS · Sem 6',
    avatarInitials: 'KP',
  },
];

export const ALL_STUDENT_IDS = SEED_USERS.filter((u) => u.role === 'student').map((u) => u.id);

function offsetDaysIso(daysFromNow: number, hour = 23, minute = 59): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, minute, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function createSeedAssignments(): Assignment[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'assign-1',
      title: 'Distributed Consensus & Raft Lab',
      description:
        'Implement leader election and log replication in Go or TypeScript. Upload your repository ZIP and architecture notes to the shared Drive folder.',
      dueDate: offsetDaysIso(3, 17, 30),
      driveLink: 'https://drive.google.com/drive/folders/1RaftConsensusLab2026',
      createdBy: 'admin-1',
      targetAudience: 'all',
      assignedStudentIds: [...ALL_STUDENT_IDS],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'assign-2',
      title: 'React Accessibility & Keyboard Audit',
      description:
        'Audit the provided checkout flow for WCAG 2.1 AA compliance, fix focus trapping in modals, and submit your before/after screen recording.',
      dueDate: offsetDaysIso(1, 18, 0),
      driveLink: 'https://drive.google.com/drive/folders/1A11yAuditSubmit2026',
      createdBy: 'admin-1',
      targetAudience: 'all',
      assignedStudentIds: [...ALL_STUDENT_IDS],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'assign-3',
      title: 'Database Indexing & Query Plan Benchmark',
      description:
        'Compare B-Tree vs GIN index performance on 1M synthetic records. Submit your EXPLAIN ANALYZE report as a PDF.',
      dueDate: offsetDaysIso(-2, 23, 59),
      driveLink: 'https://drive.google.com/drive/folders/1DbIndexingBenchmark',
      createdBy: 'admin-1',
      targetAudience: 'selected',
      assignedStudentIds: ['student-1', 'student-2', 'student-3'],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'assign-4',
      title: 'API Rate Limiter Design Document',
      description:
        'Draft a 3-page RFC comparing Token Bucket vs Sliding Window Log for multi-tenant APIs. Include sequence diagrams.',
      dueDate: offsetDaysIso(5, 20, 0),
      driveLink: 'https://drive.google.com/drive/folders/1RateLimiterRFC',
      createdBy: 'admin-2',
      targetAudience: 'all',
      assignedStudentIds: [...ALL_STUDENT_IDS],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'assign-5',
      title: 'Frontend Performance Profiling Case Study',
      description:
        'Capture Chrome DevTools flamegraphs for a list virtualization bottleneck and document your memoization fixes.',
      dueDate: offsetDaysIso(-1, 17, 0),
      driveLink: 'https://drive.google.com/drive/folders/1PerfProfilingStudy',
      createdBy: 'admin-2',
      targetAudience: 'selected',
      assignedStudentIds: ['student-1', 'student-4', 'student-5'],
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

export function createSeedSubmissions(): SubmissionRecord[] {
  const hoursAgo = (h: number) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'sub-1',
      assignmentId: 'assign-1',
      studentId: 'student-1',
      submittedAt: hoursAgo(14),
      submissionUrl: 'https://drive.google.com/file/d/aarav-raft-lab/view',
      note: 'Implemented leader election and heartbeats with unit tests.',
      reviewStatus: 'reviewed',
      professorFeedback: 'Clean state machine and thorough election timeout tests.',
    },
    {
      id: 'sub-2',
      assignmentId: 'assign-1',
      studentId: 'student-2',
      submittedAt: hoursAgo(9),
      submissionUrl: 'https://drive.google.com/file/d/priya-raft-lab/view',
      reviewStatus: 'pending_review',
    },
    { id: 'sub-3', assignmentId: 'assign-1', studentId: 'student-4', submittedAt: hoursAgo(4), reviewStatus: 'pending_review' },
    { id: 'sub-4', assignmentId: 'assign-2', studentId: 'student-2', submittedAt: hoursAgo(20), reviewStatus: 'reviewed' },
    {
      id: 'sub-5',
      assignmentId: 'assign-3',
      studentId: 'student-1',
      submittedAt: hoursAgo(60),
      submissionUrl: 'https://drive.google.com/file/d/aarav-db-benchmark/view',
      note: 'GIN vs B-Tree comparison PDF attached.',
      reviewStatus: 'reviewed',
    },
    { id: 'sub-6', assignmentId: 'assign-3', studentId: 'student-3', submittedAt: hoursAgo(52), reviewStatus: 'needs_revision' },
    {
      id: 'sub-7',
      assignmentId: 'assign-4',
      studentId: 'student-1',
      submittedAt: hoursAgo(6),
      note: 'Included sequence diagram for sliding window.',
      reviewStatus: 'pending_review',
    },
    { id: 'sub-8', assignmentId: 'assign-5', studentId: 'student-5', submittedAt: hoursAgo(30), reviewStatus: 'pending_review' },
  ];
}
