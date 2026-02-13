# Active Context: Notes App with Markdown Editor

## Current State

**App Status**: ✅ Fully functional notes application

The app is a complete notes application with Markdown editing, fuzzy search, and local persistence via IndexedDB. Fully client-side ('use client').

## Recently Completed

- [x] Base Next.js 16 setup with App Router
- [x] TypeScript configuration with strict mode
- [x] Tailwind CSS 4 integration with dark mode
- [x] ESLint configuration
- [x] Memory bank documentation
- [x] Recipe system for common features
- [x] Notes CRUD with IndexedDB persistence
- [x] Fuzzy search with fuse.js
- [x] Markdown editor with CodeMirror 6
- [x] **Improved CodeMirror editor**: line numbers, dark theme, GFM support
- [x] **Replaced markdown-it with react-markdown**: better security, GFM, syntax highlighting
- [x] **Fixed dark/light theme toggle**: now applies theme immediately
- [x] **Improved editor UI**: rounded corners, better colors, backdrop blur

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/app/page.tsx` | Home page with notes list | ✅ Ready |
| `src/app/layout.tsx` | Root layout | ✅ Ready |
| `src/app/globals.css` | Global styles + CodeMirror theme | ✅ Ready |
| `src/app/settings/page.tsx` | Settings page | ✅ Ready |
| `src/components/NoteEditor.tsx` | CodeMirror editor modal | ✅ Improved |
| `src/components/NoteCard.tsx` | Note card display | ✅ Ready |
| `src/components/SearchModal.tsx` | Fuzzy search modal | ✅ Ready |
| `src/lib/store.ts` | Zustand state management | ✅ Fixed |
| `src/lib/db.ts` | IndexedDB operations | ✅ Ready |
| `src/lib/markdown.ts` | Markdown utilities | ✅ Ready |
| `src/lib/search.ts` | Fuzzy search logic | ✅ Ready |
| `src/lib/types.ts` | Core types (Note, AppSettings) | ✅ Ready |

## Key Dependencies

### Editor & Markdown
- **@codemirror/view** - Editor view
- **@codemirror/state** - Editor state
- **@codemirror/lang-markdown** - Markdown language support
- **@codemirror/language-data** - Code block syntax highlighting
- **@codemirror/commands** - Editor commands (undo, redo)
- **@codemirror/language** - Syntax highlighting
- **react-markdown** - Markdown rendering (replaced markdown-it)
- **remark-gfm** - GitHub Flavored Markdown support
- **rehype-highlight** - Code syntax highlighting in preview
- **highlight.js** - Syntax highlighting themes

### State & Storage
- **zustand** - State management
- **idb** - IndexedDB wrapper
- **fuse.js** - Fuzzy search

## Theme System

The app supports dark/light themes:
- Theme stored in IndexedDB via `AppSettings.theme`
- Applied by adding/removing `dark` class on `document.documentElement`
- Theme changes apply immediately via `updateSettings()` in store
- CodeMirror editor has custom dark/light themes that sync with app theme

## Editor Features

### CodeMirror Configuration
- Line numbers enabled
- Active line highlighting
- Bracket matching
- GitHub Flavored Markdown support
- Code block syntax highlighting
- Tab key indentation (2 spaces)
- Custom dark/light themes

### Preview (react-markdown)
- GFM support (tables, task lists, strikethrough)
- Syntax highlighting for code blocks
- Custom styled components
- Responsive tables

## Session History

| Date | Changes |
|------|---------|
| Initial | Template created with base setup |
| 2026-02-13 | Improved CodeMirror with line numbers, dark theme, GFM |
| 2026-02-13 | Replaced markdown-it with react-markdown for better security |
| 2026-02-13 | Fixed dark/light theme toggle not applying correctly |
| 2026-02-13 | Improved editor UI with rounded corners, better colors |
