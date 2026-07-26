# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto: NotesMD

Notes app, local-first (no backend), 100% client-side (`'use client'`). Markdown editing, fuzzy search, IndexedDB persistence.

## Stack

| Capa | Tecnología |
|---|---|
| Runtime | Node.js v22+ + **pnpm** |
| Framework | Next.js 16 + React 19 + TypeScript 5.9 |
| Estado global | Zustand v5 |
| Markdown | **markdown-it** (único parser, `html: false`) |
| Búsqueda | **Fuse.js** (fuzzy, pesos: title 0.5, body 0.3) |
| Persistencia | IndexedDB via `idb` — DB: `notes-app-db` |
| Editor | CodeMirror 6 |
| CSS | Tailwind CSS 4 + @tailwindcss/typography |
| Tests | **Jest** + Testing Library (config: `jest.config.js`) |

## Comandos

```bash
pnpm install        # Primera vez / tras cambios en package.json
pnpm dev            # Servidor de desarrollo
pnpm build          # Build de producción
pnpm typecheck      # TypeScript sin errores (tsc --noEmit)
pnpm lint           # ESLint
pnpm test           # Jest — todos los tests
pnpm test:watch     # Jest en watch mode
pnpm test:coverage  # Jest con reporte de cobertura
pnpm test -- search.test.ts        # Un solo archivo de test
pnpm test -- -t "nombre del test"  # Un solo test por nombre
```

CI (`.github/workflows/ci.yml`) corre en este orden sobre cada push/PR a `main`: lint → typecheck → test:ci → build. Reproduce ese orden localmente antes de dar algo por terminado.

## Arquitectura

Toda la app vive bajo `src/`, sin capa de backend ni API routes: cada módulo de `src/lib/` es la única fuente de verdad para su dominio, y los componentes solo orquestan.

- `src/lib/types.ts` — `Note`, `AppSettings`, `DEFAULT_SETTINGS`. Cambios de forma de datos empiezan aquí.
- `src/lib/db.ts` — todo el acceso a IndexedDB (`idb`) vive aquí: `getDB`, `getAllNotes`, `saveNote`, `deleteNote`, `getSettings`, `saveSettings`. Nada fuera de este archivo debe tocar IndexedDB directamente.
- `src/lib/store.ts` — Zustand store (`useNotesStore`), único punto de mutación de estado global (notas, settings, búsqueda). Los componentes leen/escriben vía este store, no llaman a `db.ts` directamente.
- `src/lib/search.ts` — `searchNotes()` envuelve Fuse.js con los pesos fijos (title 0.5, body 0.3).
- `src/lib/markdown.ts` — instancia única de `markdown-it` (`md`), `renderMarkdown()` y `generateNotePreview()`. No instanciar markdown-it en otro lugar.
- `src/components/` — `NoteCard`, `NoteEditor` (CodeMirror + preview), `SearchModal` (Ctrl+K).
- `src/app/` — App Router: `page.tsx` (home/lista), `settings/page.tsx`, `layout.tsx` (root layout + script inline de tema), `globals.css` (tokens CSS + Tailwind).

### Tema (dark mode) — flujo de dos capas

1. **FOUC prevention**: `layout.tsx` inyecta un `<script>` inline que lee `localStorage.getItem('theme')` y aplica `.dark` a `<html>` antes del primer render — no pasa por Zustand ni por IndexedDB (tienen latencia async).
2. **Fuente de verdad persistente**: el tema real vive en `AppSettings.theme` en IndexedDB. `store.ts` (`loadSettings()` y `updateSettings()`) aplica la clase `.dark` al DOM y sincroniza `localStorage.setItem('theme', ...)` cada vez que cambia, para que el script de `layout.tsx` tenga el valor correcto en la próxima carga.

No dupliques la lógica de aplicar el tema en componentes — pasa siempre por el store.

**Tailwind v4 requiere activación explícita de dark mode por clase** (por defecto usa media query). `globals.css` debe tener:
```css
@variant dark (&:where(.dark, .dark *));
```
Sin esa línea, todas las clases `dark:` se ignoran silenciosamente.

Paleta de colores como CSS custom properties en `globals.css`: `--surface-0..2`, `--text-*`, `--accent*`, `--editor-*`, redefinidas dentro de `.dark { }`.

## Decisiones clave

- **Markdown-it** es el único parser de markdown. No usar `react-markdown` ni `marked`.
- **XSS:** `html: false` en markdown-it es suficiente en esta etapa. Si se necesita `html: true`, implementar DOMPurify.
- **Tests:** `jest.config.js` usa `next/jest` — no requiere configuración adicional para path aliases ni transforms. Tests en `__tests__/lib/`.
- **Documentación:** `docs/ROADMAP.md` registra mejoras futuras. No existe `TECHNICAL_DOCUMENTATION.md`.
- **Package manager:** solo pnpm. Lockfile: `pnpm-lock.yaml`.
- Ignorar `.kilocode/` — es boilerplate de un template genérico (menciona Bun, no aplica a este stack).
