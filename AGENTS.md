# Development Guidelines for AI Agents

## Project Context
This is a Notes App built with Next.js + React, featuring Markdown editing, fuzzy search, and local persistence via IndexedDB. App is fully client-side ('use client').

## Build & Development Commands

```bash
# Core commands (use Bun package manager)
bun install              # Install dependencies
bun dev                  # Start dev server (localhost:3000)
bun build                # Production build
bun start                # Serve production build
bun lint                 # Run ESLint checks
bun typecheck            # TypeScript type checking
bun test                 # Run all tests (Vitest)
bun test:watch           # Run tests in watch mode
bun test:coverage        # Generate coverage report

# Single test file
bun test src/__tests__/example.test.ts
```

## Code Style Guidelines

### Imports & Organization
- Use path aliases: `@/lib`, `@/components`, `@/app`
- React imports first: `import { useState } from 'react'`
- Then third-party: `import { create } from 'zustand'`
- Then relative: `import type { Note } from '@/lib/types'`
- Use `type` keyword for type imports: `import type { Note }`
- Organize: hooks → types → exports → components

### Component Patterns
- **Server vs Client**: Default to Server Components; add `'use client'` only when needed (hooks, event handlers)
- **Naming**: PascalCase for components (`NoteEditor`), camelCase for functions
- **Props**: Use TypeScript interfaces prefixed with component name + `Props` (e.g., `NoteEditorProps`)
- **Exports**: Use `export function Name()` or `export default function` (not arrow functions for components)

### State Management
- **Zustand stores** in `@/lib/store.ts` for global state
- Use `useNotesStore()` for accessing notes, settings, search
- Store methods: `loadNotes()`, `addNote()`, `updateNote()`, `removeNote()`
- Follow `set()`/`get()` pattern for state updates

### Formatting & Spacing
- Indent: 2 spaces (configured in ESLint)
- Line length: Soft limit 100 chars (no hard limit)
- Props spacing: Multi-line for 2+ props, e.g.:
  ```tsx
  <Component
    prop1={value1}
    prop2={value2}
  />
  ```

### Types & Interfaces
- Core types in `@/lib/types.ts`: `Note`, `AppSettings`
- Use interfaces for objects, avoid `any`
- TypeScript `strict: true` enabled—all types must be explicit
- Date handling: Store as `Date` objects, convert in components

### Naming Conventions
- **Variables**: camelCase (`noteId`, `isOpen`, `handleSave`)
- **Constants**: UPPER_SNAKE_CASE (`DEFAULT_SETTINGS`, `MAX_TITLE_LENGTH`)
- **Event handlers**: `handle` prefix (`handleSave`, `handleDelete`)
- **Booleans**: `is`/`has` prefix (`isOpen`, `hasError`, `isPinned`)

### Error Handling
- Use try/catch for async operations
- Return early for validation: `if (!title) return;`
- Graceful degradation for IndexedDB failures (logged to console)
- User-facing errors in UI state (not console logs)

### Styling
- Tailwind CSS 4 with dark mode support
- Use `dark:` prefix for dark mode classes
- Component classes: `bg-blue-600 text-white rounded-lg hover:bg-blue-700`
- Avoid inline styles; use classnames instead

## Common Files & Their Purpose

| File | Purpose |
|------|---------|
| `src/lib/types.ts` | Core interfaces: `Note`, `AppSettings` |
| `src/lib/store.ts` | Zustand global state & actions |
| `src/lib/db.ts` | IndexedDB operations |
| `src/lib/markdown.ts` | Markdown rendering with `markdown-it` |
| `src/lib/search.ts` | Fuzzy search with `fuse.js` |
| `src/components/NoteEditor.tsx` | CodeMirror editor modal |
| `src/components/NoteCard.tsx` | Individual note display |
| `src/components/SearchModal.tsx` | Search modal with fuzzy matching |
| `src/app/page.tsx` | Main notes list (home) |
| `src/app/settings/page.tsx` | Settings page |

## Key Dependencies

- **@codemirror/*** - Markdown editor with syntax highlighting
- **zustand** - State management
- **fuse.js** - Fuzzy search
- **markdown-it** - Markdown parsing
- **idb** - IndexedDB wrapper
- **next/link** - Client-side navigation
- **next/image** - Image optimization

## Memory Bank & Recipes

- Check `.kilocode/recipes/add-database.md` for persistence features
- Update `.kilocode/rules/memory-bank/context.md` after significant changes
- Keep memory bank in sync with project state

## Important Patterns

1. **Autosave**: Debounced with 800ms timeout (see `NoteEditor.tsx:64-68`)
2. **Dark Mode**: Applied via `document.documentElement.classList` (page.tsx:23-29)
3. **Keyboard Shortcuts**: Ctrl+K for search, Ctrl+P for preview, Esc to close
4. **Note IDs**: Generated via `crypto.randomUUID()` once on editor open
5. **Click Outside**: Modals close on background click via ref checks

<!-- gitnexus:start -->
# GitNexus MCP

This project is indexed by GitNexus as **notesmd** (82 symbols, 132 relationships, 3 execution flows).

GitNexus provides a knowledge graph over this codebase — call chains, blast radius, execution flows, and semantic search.

## Always Start Here

For any task involving code understanding, debugging, impact analysis, or refactoring, you must:

1. **Read `gitnexus://repo/{name}/context`** — codebase overview + check index freshness
2. **Match your task to a skill below** and **read that skill file**
3. **Follow the skill's workflow and checklist**

> If step 1 warns the index is stale, run `npx gitnexus analyze` in the terminal first.

## Skills

| Task | Read this skill file |
|------|---------------------|
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus/exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus/impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus/debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus/refactoring/SKILL.md` |

## Tools Reference

| Tool | What it gives you |
|------|-------------------|
| `query` | Process-grouped code intelligence — execution flows related to a concept |
| `context` | 360-degree symbol view — categorized refs, processes it participates in |
| `impact` | Symbol blast radius — what breaks at depth 1/2/3 with confidence |
| `detect_changes` | Git-diff impact — what do your current changes affect |
| `rename` | Multi-file coordinated rename with confidence-tagged edits |
| `cypher` | Raw graph queries (read `gitnexus://repo/{name}/schema` first) |
| `list_repos` | Discover indexed repos |

## Resources Reference

Lightweight reads (~100-500 tokens) for navigation:

| Resource | Content |
|----------|---------|
| `gitnexus://repo/{name}/context` | Stats, staleness check |
| `gitnexus://repo/{name}/clusters` | All functional areas with cohesion scores |
| `gitnexus://repo/{name}/cluster/{clusterName}` | Area members |
| `gitnexus://repo/{name}/processes` | All execution flows |
| `gitnexus://repo/{name}/process/{processName}` | Step-by-step trace |
| `gitnexus://repo/{name}/schema` | Graph schema for Cypher |

## Graph Schema

**Nodes:** File, Function, Class, Interface, Method, Community, Process
**Edges (via CodeRelation.type):** CALLS, IMPORTS, EXTENDS, IMPLEMENTS, DEFINES, MEMBER_OF, STEP_IN_PROCESS

```cypher
MATCH (caller)-[:CodeRelation {type: 'CALLS'}]->(f:Function {name: "myFunc"})
RETURN caller.name, caller.filePath
```

<!-- gitnexus:end -->
