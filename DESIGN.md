# DESIGN.md — Joineazy Academic Studio

## 1. Visual Direction
**Theme:** *Ink & Paper / Modern Academic Studio* — high-clarity, distraction-free coursework management without generic SaaS gradients or glow effects.

## 2. Color Tokens (Tailwind CSS v4)
- **Light Mode Surfaces:**
  - App Canvas: `bg-stone-50` (`#FAFAF9`)
  - Elevated Card / Modal: `bg-white` (`#FFFFFF`) with `border-stone-200` (`#E7E5E4`)
  - Subtle Muted Surface: `bg-stone-100` (`#F5F5F4`)
- **Dark Mode Surfaces:**
  - App Canvas: `dark:bg-zinc-950` (`#09090B`)
  - Elevated Card / Modal: `dark:bg-zinc-900` (`#18181B`) with `dark:border-zinc-800`
  - Subtle Muted Surface: `dark:bg-zinc-800/60`
- **Primary Accent (Single Accent per View):**
  - Academic Indigo: `indigo-600` (`#4F46E5`) / `indigo-500` (dark mode interactive)
- **Semantic Status:**
  - Submitted / Complete: `emerald-600` / `emerald-50` (light), `emerald-400` / `emerald-950/40` (dark)
  - Due Soon (<= 48h): `amber-600` / `amber-50` (light), `amber-400` / `amber-950/40` (dark)
  - Overdue / Destructive: `red-600` / `red-50` (light), `red-400` / `red-950/40` (dark)

## 3. Typography
- **UI Sans:** `Inter` — `text-balance` on headings, `text-pretty` on descriptions.
- **Metrics & Dates:** `JetBrains Mono` + `tabular-nums` on counts (`3 of 5 submitted`), percentages (`60%`), and due dates so columns align cleanly.

## 4. Interaction & Accessibility Rules
- **Motion:** Compositor-only (`transform`, `opacity`) under `200ms` with `ease-out`; honors `prefers-reduced-motion`.
- **Dialogs:** Focus-trapped, `Escape` to close, focus restored to trigger on close.
- **Destructive Actions:** Explicit confirmation modal (`AlertDialog` pattern) before deleting assignments.
- **Empty States:** Always provide one clear next action (e.g., "Create your first assignment" or "Clear filters").
