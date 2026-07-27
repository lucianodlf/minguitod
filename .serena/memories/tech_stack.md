# Tech Stack

- Runtime: Node.js v22+ (pinned via `.nvmrc`), package manager: pnpm only (lockfile `pnpm-lock.yaml`). Never use npm/yarn/bun.
- Next.js 16 + React 19 + TypeScript 5.9, App Router.
- State: Zustand v5 (single store, see `mem:conventions`).
- Markdown: markdown-it 14 — the only markdown parser in the project (no react-markdown, no marked). Configured with `html: false` (XSS mitigation; revisit with DOMPurify if `html: true` ever needed).
- Search: Fuse.js 7, fixed weights title 0.5 / body 0.3.
- Persistence: IndexedDB via `idb` 8, database name `notes-app-db`.
- Editor: CodeMirror 6.
- CSS: Tailwind CSS 4 (`@tailwindcss/postcss`, CSS-first config) + `@tailwindcss/typography`.
- Tests: Jest 29 + Testing Library, via `next/jest` (no manual transform/path-alias config needed).
- Path alias: `@/*` -> `./src/*`.
