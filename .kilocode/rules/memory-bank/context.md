# Active Context: NotesMD

## Current State

**App Status:** ✅ Fully functional notes application — stack alineado y limpio.

Aplicación de notas con edición Markdown, búsqueda fuzzy y persistencia local via IndexedDB. Totalmente client-side (`'use client'`).

---

## Stack

| Capa | Tecnología | Versión |
|---|---|---|
| Runtime | Node.js + pnpm | v22.13.0 / pnpm v10+ |
| Framework | Next.js + React + TypeScript | 16.x / 19.x / 5.9.x |
| Estado | Zustand | v5.0.11 |
| Markdown | markdown-it (único parser) | ^14.1.0 |
| Búsqueda | Fuse.js (fuzzy, con pesos) | ^7.1.0 |
| Persistencia | IndexedDB via `idb` (DB: `notes-app-db`) | ^8.0.3 |
| Editor | CodeMirror 6 | ^6.x |
| CSS | Tailwind CSS 4 + @tailwindcss/typography | ^4.x |
| Tests | Jest + Testing Library | 29.x / 16.x |

---

## Decisiones Técnicas Clave

- **Markdown:** `markdown-it` es el único parser. `html: false` como medida de seguridad XSS. No se usa DOMPurify en esta etapa.
- **Sanitización:** Al mantener `html: false`, el HTML crudo nunca llega al DOM. Evaluar DOMPurify si en el futuro se requiere `html: true`.
- **Package manager:** pnpm (migrado desde npm). Lockfile: `pnpm-lock.yaml`.
- **Tests:** Jest con `next/jest` (transform automático). Config en `jest.config.js` + `jest.setup.ts`.
- **Documentación:** `docs/` contiene investigación y roadmap. `docs/ROADMAP.md` es el registro de mejoras futuras.

---

## Estructura de Archivos

| Archivo/Directorio | Propósito |
|---|---|
| `src/app/page.tsx` | Home — lista de notas |
| `src/app/layout.tsx` | Root layout |
| `src/app/globals.css` | Estilos globales + CodeMirror + scrollbar |
| `src/app/settings/page.tsx` | Página de configuración |
| `src/components/NoteEditor.tsx` | Editor CodeMirror + preview via markdown-it |
| `src/components/NoteCard.tsx` | Tarjeta de nota |
| `src/components/SearchModal.tsx` | Modal de búsqueda fuzzy |
| `src/lib/store.ts` | Zustand store (notas + settings + search) |
| `src/lib/db.ts` | CRUD IndexedDB |
| `src/lib/markdown.ts` | `renderMarkdown()` + `generateNotePreview()` |
| `src/lib/search.ts` | `searchNotes()` con Fuse.js |
| `src/lib/types.ts` | Tipos: `Note`, `AppSettings`, `DEFAULT_SETTINGS` |
| `__tests__/lib/` | Tests Jest de librerías |
| `docs/` | Investigación, roadmap, CI/CD research |
| `jest.config.js` | Configuración Jest via next/jest |
| `jest.setup.ts` | Setup: importa @testing-library/jest-dom |

---

## Historial

| Fecha | Cambios |
|---|---|
| Initial | Template creado con setup base |
| 2026-02-13 | CodeMirror mejorado, react-markdown, fix de tema |
| 2026-02-24 | Alineación stack: pnpm, markdown-it unificado, Jest, Fuse.js con pesos, docs/ reorganizado |
