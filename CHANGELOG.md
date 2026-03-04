# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- **IndexedDB corrompida en primer uso**: el script de pre-init en `layout.tsx` llamaba a `indexedDB.open()` sin `onupgradeneeded`, lo que creaba la DB en v1 sin los object stores (`notes`, `settings`). Reemplazado por `localStorage` (patrón estándar para dark mode pre-init en Next.js)
- **Sincronización de tema**: `store.ts` ahora sincroniza el tema en `localStorage` al cargar y al cambiar, para que el script de pre-init siempre tenga el valor correcto

### Added

- **CI workflow** (`ci.yml`): GitHub Actions pipeline que valida lint, typecheck, tests y build en PRs y pushes a `main`
- **`.nvmrc`**: Fija la versión de Node.js en `22.13.0` como fuente única de verdad
- **`packageManager`** en `package.json`: declara `pnpm@10.30.2` para que el runner CI instale la versión exacta
- **`@tailwindcss/typography`**: plugin oficial para estilos del preview markdown (`prose`, `prose-slate`, `prose-invert`)
- **Jest** (`jest.config.js`, `jest.setup.ts`): suite de tests con `next/jest` y Testing Library — 36 tests unitarios
- **Design tokens CSS**: custom properties `--surface-0..2`, `--text-*`, `--accent`, `--editor-*` para consistencia entre modos
- **Syntax highlighting personalizado** en CodeMirror: `HighlightStyle` para dark y light mode con contraste WCAG AA/AAA verificado en todos los tokens (headings, bold, italic, links, code, keywords)
- **Script de pre-inicialización** en `layout.tsx`: lee IndexedDB antes del hydration para aplicar el tema sin flash (FOUC)
- **Roadmap** (`docs/ROADMAP.md`): registro de mejoras futuras planificadas
- **Research CI/CD** (`docs/research-ci-cd-github-actions.md`): análisis técnico del pipeline, badges, y estrategia de changelog
- **`pnpm-lock.yaml`**: lockfile de pnpm reemplaza `package-lock.json`

### Changed

- **Package manager**: migrado de npm a **pnpm** (`pnpm install`, `pnpm dev`, `pnpm build`)
- **Nombre del proyecto**: `nextjs-template` → `notesmd` en `package.json`
- **Parser markdown unificado**: eliminado `react-markdown` + `remark-gfm` + `rehype-highlight` + `highlight.js`; solo queda `markdown-it` con `html: false`
- **Preview markdown**: `NoteEditor` usa `renderMarkdown()` + `dangerouslySetInnerHTML` en lugar del stack react-markdown
- **Búsqueda Fuse.js**: pesos explícitos configurados — `title: 0.5`, `body: 0.3` (antes sin pesos)
- **Colores dark mode en markdown preview**: restyle completo con escala semántica (H1→H4 con colores distintos, blockquote con tint, tables, inline code)
- **`README.md`**: reescrito con stack real, badges de estado (CI, Node, Next.js, TypeScript, License), atajos de teclado, y referencia al roadmap
- **`CLAUDE.md`**: stack y decisiones actualizados (pnpm, Jest, markdown-it)
- **`AGENTS.md`**: simplificado, eliminadas referencias a Bun y Vitest
- **`tsconfig.json`**: removidos `vitest.config.ts` y `vitest.setup.ts` del campo `exclude`
- **Tests reescritos** para Jest: `search.test.ts`, `markdown.test.ts`, `types.test.ts`

### Fixed

- **Dark mode inoperativo** (bug crítico): Tailwind CSS v4 requiere `@variant dark (&:where(.dark, .dark *))` explícito en `globals.css` para usar dark mode basado en clase — sin esta línea las clases `dark:*` son ignoradas
- **`useEffect` duplicado** en `page.tsx`: eliminada lógica de aplicación de tema redundante con el store Zustand
- **Lógica de tema duplicada** en `settings/page.tsx`: eliminada, solo queda `updateSettings({ theme })` que delega al store

### Removed

- **`react-markdown`**, `remark-gfm`, `rehype-highlight`, `highlight.js`: reemplazados por markdown-it unificado
- **Vitest**: `vitest.config.ts`, `vitest.setup.ts` y dependencias eliminadas; reemplazado por Jest
- **`package-lock.json`**, `bun.lock`: reemplazados por `pnpm-lock.yaml`
- **`TECHNICAL_DOCUMENTATION.md`**: eliminado (desactualizado e inconsistente con el stack real)
- **`docs/DEVELOPMENT.md`**: contenido integrado en `CLAUDE.md` y `docs/ROADMAP.md`
