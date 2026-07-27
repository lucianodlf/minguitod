# Core

NotesMD: local-first notes app, no backend, 100% client-side (`'use client'` throughout).

Source map:
- `src/lib/` — domain logic, one module per concern (see `mem:conventions` for the ownership rules).
- `src/components/` — `NoteCard`, `NoteEditor` (CodeMirror + markdown preview), `SearchModal` (Ctrl+K fuzzy search).
- `src/app/` — Next.js App Router: `page.tsx` (home/list), `settings/page.tsx`, `layout.tsx` (root layout + inline theme-init script), `globals.css` (CSS tokens + Tailwind).
- `__tests__/lib/` — Jest tests, mirrors `src/lib/`.
- `.kilocode/` — stale generic Next.js template boilerplate (mentions Bun, not this stack). Ignore; not maintained.

For stack/versions see `mem:tech_stack`. For commands see `mem:suggested_commands`. For code conventions and module-ownership invariants see `mem:conventions`. For definition-of-done see `mem:task_completion`.
