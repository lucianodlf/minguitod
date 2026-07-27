# Conventions

Module ownership in `src/lib/` — each file is the sole owner of its concern; do not bypass:
- `types.ts` — `Note`, `AppSettings`, `DEFAULT_SETTINGS`. Data-shape changes start here.
- `db.ts` — the only file allowed to touch IndexedDB (`idb`/`openDB`). Exposes `getDB`, `getAllNotes`, `saveNote`, `deleteNote`, `getSettings`, `saveSettings`.
- `store.ts` — Zustand store (`useNotesStore`), the only mutation point for global state (notes, settings, search). Components call the store, never `db.ts` directly.
- `search.ts` — `searchNotes()`, wraps Fuse.js with the fixed weights above; don't re-instantiate Fuse elsewhere.
- `markdown.ts` — single shared `markdown-it` instance (`md`); `renderMarkdown()` / `generateNotePreview()`. Never instantiate markdown-it elsewhere.

Dark mode / theme — two-layer flow, do not collapse into one:
1. FOUC prevention: `layout.tsx` has an inline `<script>` reading `localStorage.getItem('theme')` and applying `.dark` to `<html>` before first paint — deliberately bypasses Zustand/IndexedDB (async, too slow for pre-paint).
2. Source of truth: `AppSettings.theme` in IndexedDB. `store.ts` (`loadSettings()`, `updateSettings()`) applies/removes the `.dark` class on the DOM AND syncs `localStorage.setItem('theme', ...)` on every change, so the layout script has the right value next load.
Never duplicate theme-apply logic in components — always route through the store.

Tailwind v4 dark mode gotcha: v4 defaults to media-query-based `dark:`. This project needs class-based dark mode, so `globals.css` must keep:
```css
@variant dark (&:where(.dark, .dark *));
```
Without this line, every `dark:` class is silently ignored (no error).

Color tokens: CSS custom properties in `globals.css` (`--surface-0..2`, `--text-*`, `--accent*`, `--editor-*`), redefined inside `.dark { }`.
