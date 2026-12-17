# Joineazy — Assignment & Review Dashboard (Task 1)

A responsive, role-isolated student-assignment and review dashboard built with **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Vite**. Designed with an *Ink & Paper / Academic Studio* aesthetic (documented in [`DESIGN.md`](./DESIGN.md)), the application supports **Student** and **Professor (Admin)** workflows with `localStorage` persistence, two-step submission confirmation, per-student class tracking, dark mode, and automated tests.

---

## Key Features

### Authentication & Strict Role Isolation
- **Mock Login + Instant Persona Switcher:** Seeded with **2 Professors** (`Prof. Elena Vance`, `Prof. Arjun Mehta`) and **5 Students** (`Aarav Sharma`, `Priya Nair`, `Rohan Verma`, `Ananya Gupta`, `Kabir Patel`).
- **Data Isolation:**
  - **Students** see *only* assignments targeted to them (`assignedStudentIds.includes(studentId)`).
  - **Professors** see, edit, and delete *only* assignments they created (`createdBy === adminId`).
- **Reset Demo Data:** One-click header control restores seeded assignments and submissions cleanly.

### Student Workspace
- **Progress Overview:** Displays `"X of Y submitted"` with `tabular-nums` alignment, pending/overdue counts, and an accessible completion progress bar.
- **Two-Step Submission Confirmation:**
  1. Click **"Yes, I have submitted"** on any pending assignment card.
  2. A confirmation `alertdialog` opens with a quick **"Verify files in Drive folder"** link and an explicit upload confirmation checkbox before enabling **"Confirm Submission"**.
- **Search, Filter & Sort:** Filter by `All`, `Pending`, `Submitted`, or `Overdue`; search by title, description, or professor; sort by due date or title.
- **Overdue Highlighting:** Past-due unsubmitted assignments are highlighted with a crimson accent border and relative overdue badge (e.g., `2d overdue`).

### Professor (Admin) Workspace
- **Assignment CRUD:** Create, edit, and delete assignments with title, description, due date/time, and external Google Drive URL.
- **Audience Targeting:** Assign to **All Students** or **Selected Students** via multi-select checkboxes.
- **Class Completion & Student Roster Modal:** Each assignment card displays its completion rate (`submitted/assigned (%)`) and opens a filterable **Student Roster** modal showing every assigned student's status (`Submitted` / `Not submitted`) and submission timestamp.
- **Safe URL Validation:** Blocks `javascript:`, `data:`, and malformed URLs on assignment forms.

---

## Setup Steps

### Prerequisites
- **Node.js** `>= 20.x` (tested on `v24.14.0`)
- **npm** `>= 10.x`

### Local Development
```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run unit & integration tests
npm test

# 4. Run linter and production build
npm run lint
npm run build
```

---

## Folder Structure

```text
├── DESIGN.md                         # Visual tokens, typography, and interaction rules
├── index.html                        # Entry HTML with Inter & JetBrains Mono fonts
├── package.json
├── vite.config.ts                    # Vite + Tailwind v4 + Vitest configuration
└── src/
    ├── App.tsx                       # Root shell, error banner, skeleton & role router
    ├── index.css                     # Tailwind v4 setup, dark mode variant, reduced-motion
    ├── main.tsx
    ├── components/
    │   ├── admin/
    │   │   ├── AdminAssignmentCard.tsx
    │   │   ├── AdminDashboard.tsx    # Creator-isolated professor workspace
    │   │   ├── AssignmentFormModal.tsx
    │   │   ├── DeleteConfirmModal.tsx
    │   │   └── StudentStatusModal.tsx
    │   ├── common/
    │   │   ├── Badge.tsx
    │   │   ├── EmptyState.tsx
    │   │   ├── Modal.tsx             # Focus-trapped, Escape-closable dialog primitive
    │   │   ├── ProgressBar.tsx       # GPU scaleX progress indicator
    │   │   ├── Skeleton.tsx
    │   │   └── ToastContainer.tsx
    │   ├── layout/
    │   │   ├── Header.tsx
    │   │   ├── LoginScreen.tsx
    │   │   └── PersonaSwitcher.tsx
    │   └── student/
    │       ├── StudentAssignmentCard.tsx
    │       ├── StudentDashboard.tsx  # Student-isolated coursework workspace
    │       └── SubmitConfirmModal.tsx
    ├── context/
    │   └── AppContext.tsx            # Centralized state, role checks & persistence
    ├── data/
    │   └── seed.ts                   # Seeded 2 professors, 5 students & initial tasks
    ├── test/
    │   ├── setup.ts
    │   ├── validation.test.ts
    │   └── App.test.tsx
    ├── types/
    │   └── index.ts
    └── utils/
        ├── cn.ts
        ├── date.ts
        ├── storage.ts                # Schema-versioned localStorage read/write
        └── validation.ts
```

---

## Component Architecture

```text
App (AppProvider)
 └── AppContent
      ├── Header
      │    ├── PersonaSwitcher (switch between 2 Admins / 5 Students)
      │    ├── ThemeToggle (Light / Dark)
      │    ├── ResetDemoData
      │    └── SignOut
      ├── LoginScreen (when activeUser === null)
      ├── AdminDashboard (when activeUser.role === 'admin')
      │    ├── AdminAssignmentCard[]
      │    ├── AssignmentFormModal (Create / Edit + URL & student validation)
      │    ├── DeleteConfirmModal (AlertDialog)
      │    └── StudentStatusModal (Per-student status & completion rate)
      ├── StudentDashboard (when activeUser.role === 'student')
      │    ├── StudentAssignmentCard[]
      │    └── SubmitConfirmModal (Two-step confirmation AlertDialog)
      └── ToastContainer (aria-live notifications)
```

---

## Key Design Decisions

1. **Normalized `assignments` + `submissions` State:** Instead of nesting submission booleans inside each assignment object, submissions are stored as a separate `SubmissionRecord[]` array keyed by `(assignmentId, studentId)`. This prevents stale student lists when an admin edits `assignedStudentIds` and records exact submission timestamps cleanly.
2. **Schema-Versioned `localStorage` Persistence:** `src/utils/storage.ts` validates stored JSON on boot. If storage is corrupted or incompatible, the app surfaces a non-crashing recovery banner with a **"Restore Defaults"** button.
3. **Accessibility-First Modals & Controls:** Custom `Modal` supports `role="dialog"` / `role="alertdialog"`, focus trapping, `Escape` dismissal, and focus restoration to the triggering element. All progress bars use native `role="progressbar"` ARIA attributes, and numeric metrics use `tabular-nums`.
4. **Compositor-Only Progress Animations:** `ProgressBar` animates `transform: scaleX(...)` rather than `width`, avoiding layout thrashing and honoring `prefers-reduced-motion`.
5. **Strict Client-Side Guardrails:** `AppContext` enforces ownership (`createdBy === activeUser.id`) on edits/deletes and assignment membership on student submissions, while `validation.ts` blocks unsafe URL schemes (`javascript:`, `data:`).

---

## Deployment

- **Vercel / Netlify:** Connect the public GitHub repository with build command `npm run build` and output directory `dist`. No environment variables or backend services are required.
