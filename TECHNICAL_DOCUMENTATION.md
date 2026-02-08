# Technical Documentation - Notes App

## Overview

This is a modern, feature-rich notes application built with Next.js 16, React 19, and TypeScript. The app provides a seamless note-taking experience with markdown support, real-time preview, search functionality, and persistent storage using IndexedDB.

## Technology Stack

### Core Framework & Libraries

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 16.x | React framework with App Router for server-side rendering and routing |
| **React** | 19.x | UI library for building component-based interfaces |
| **TypeScript** | 5.9.x | Type-safe JavaScript for better developer experience |
| **Tailwind CSS** | 4.x | Utility-first CSS framework for styling |
| **Bun** | Latest | Fast JavaScript runtime and package manager |

### Key Dependencies

| Library | Purpose |
|---------|---------|
| **Zustand** | Lightweight state management for global app state |
| **CodeMirror 6** | Advanced code editor for markdown editing |
| **Marked** | Markdown parser for rendering previews |
| **DOMPurify** | HTML sanitization for secure markdown rendering |

### Development Tools

- **ESLint** - Code linting with Next.js configuration
- **TypeScript Compiler** - Type checking
- **PostCSS** - CSS processing for Tailwind CSS 4

## Architecture

### Project Structure

```
src/
├── app/                      # Next.js App Router
│   ├── layout.tsx            # Root layout with metadata
│   ├── page.tsx              # Home page (main notes view)
│   ├── globals.css           # Global styles and Tailwind imports
│   ├── favicon.ico           # Site icon
│   └── settings/             # Settings page
│       └── page.tsx
├── components/               # React components
│   ├── NoteCard.tsx          # Individual note card in grid/list view
│   ├── NoteEditor.tsx        # Full-screen note editor modal
│   └── SearchModal.tsx       # Search overlay with keyboard navigation
└── lib/                      # Utilities and business logic
    ├── db.ts                 # IndexedDB operations
    ├── markdown.ts           # Markdown parsing and rendering
    ├── search.ts             # Search algorithm implementation
    ├── store.ts              # Zustand state management
    └── types.ts              # TypeScript type definitions
```

### Architecture Patterns

#### 1. **Client-Side Architecture**

The app is fully client-side rendered using React's `'use client'` directive. This approach provides:
- Instant interactions without server round-trips
- Offline-first capability with IndexedDB
- Rich client-side features (CodeMirror, real-time search)

#### 2. **State Management (Zustand)**

Global state is managed with Zustand, providing:
- **Notes array**: All user notes
- **Settings**: User preferences (theme, view mode, max note height)
- **Search state**: Query and modal visibility
- **Actions**: CRUD operations for notes and settings

```typescript
interface NotesStore {
  // State
  notes: Note[];
  settings: AppSettings;
  isLoading: boolean;
  searchQuery: string;
  isSearchOpen: boolean;

  // Actions
  loadNotes: () => Promise<void>;
  addNote: (note: Note) => Promise<void>;
  updateNote: (note: Note) => Promise<void>;
  removeNote: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
}
```

#### 3. **Data Persistence (IndexedDB)**

All data is stored locally in the browser using IndexedDB:
- **Database**: `NotesDB`
- **Stores**: 
  - `notes` - User notes with auto-incrementing keys
  - `settings` - App configuration

**Benefits:**
- No backend required
- Offline functionality
- Fast read/write operations
- Large storage capacity

#### 4. **Component Architecture**

**Container Components:**
- `page.tsx` - Main container managing note list and modals
- `settings/page.tsx` - Settings management

**Presentational Components:**
- `NoteCard` - Displays note preview with pin/delete actions
- `NoteEditor` - Full-featured editor with markdown support
- `SearchModal` - Keyboard-navigable search interface

### Data Flow

```
User Action
    ↓
Component Event Handler
    ↓
Zustand Action
    ↓
IndexedDB Operation
    ↓
State Update
    ↓
Component Re-render
```

## Key Features

### 1. **Note Management**

- **Create**: Click "Nueva nota" button or "Crear nota..." input
- **Edit**: Click any note card to open editor
- **Delete**: Trash icon with confirmation modal
- **Pin**: Bookmark icon to pin important notes to top
- **Auto-save**: Debounced save (800ms) while typing

### 2. **Markdown Editor (CodeMirror 6)**

**Features:**
- Syntax highlighting for markdown
- Line numbers (optional)
- Undo/redo with history (Ctrl+Z / Ctrl+Y)
- Tab key navigation (Title → Editor body)
- No line highlighting (cursor only)

**Extensions:**
```typescript
[
  history(),                    // Undo/redo support
  markdown(),                   // Markdown syntax
  syntaxHighlighting(),         // Code highlighting
  keymap.of([...defaultKeymap, ...historyKeymap])
]
```

### 3. **Markdown Preview**

- Toggle between edit and preview modes
- Keyboard shortcut: `Ctrl+P`
- Sanitized HTML rendering with DOMPurify
- Support for:
  - Headers (H1-H6)
  - Lists (ordered/unordered)
  - Code blocks
  - Blockquotes
  - Links
  - Emphasis (bold, italic)

### 4. **Search Functionality**

**Algorithm:**
- Fuzzy search across title and body
- Case-insensitive matching
- Relevance scoring based on:
  - Title matches (higher weight)
  - Body matches
  - Match position (earlier = higher score)

**UI:**
- Keyboard shortcut: `Ctrl+K` or `⌘K`
- Arrow keys for navigation
- Enter to select
- ESC to close

### 5. **Pin System**

**Behavior:**
- Pinned notes appear at top of list
- Visual separator between pinned and unpinned
- Pin icon:
  - **Pinned**: Filled bookmark (always visible)
  - **Unpinned**: Outline bookmark (visible on hover)

### 6. **Theme System**

**Modes:**
- Light mode (default)
- Dark mode

**Implementation:**
- Tailwind's `dark:` variant
- Persisted in settings
- Toggle button in header
- Applies to all components including CodeMirror

### 7. **View Modes**

- **Grid View**: Responsive grid (1-4 columns based on screen size)
- **List View**: Single column, centered layout

### 8. **Keyboard Shortcuts**

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` / `⌘K` | Open search |
| `Ctrl+P` | Toggle preview mode |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Ctrl+Enter` | Save and close note |
| `Esc` | Close modal/search |
| `Tab` | Move from title to editor |
| `↑` / `↓` | Navigate search results |
| `Enter` | Select search result |

## Data Models

### Note

```typescript
interface Note {
  id: string;              // UUID
  title: string;           // Note title
  body: string;            // Markdown content
  createdAt: Date;         // Creation timestamp
  updatedAt: Date;         // Last modification timestamp
  pinned?: boolean;        // Pin status
}
```

### AppSettings

```typescript
interface AppSettings {
  maxNoteHeight: number;   // Max height for note cards (px)
  theme: 'light' | 'dark'; // Color theme
  viewMode: 'grid' | 'list'; // Layout mode
}
```

## Performance Optimizations

### 1. **Debounced Auto-save**
- 800ms delay prevents excessive IndexedDB writes
- Saves on unmount to prevent data loss

### 2. **Memoized Search Results**
```typescript
const results = useMemo(() => {
  return searchNotes(notes, searchQuery);
}, [searchQuery, notes]);
```

### 3. **Efficient Re-renders**
- Zustand's selector pattern prevents unnecessary re-renders
- React.memo for expensive components (if needed)

### 4. **CodeMirror Optimization**
- Single editor instance (not destroyed on preview toggle)
- Lazy loading of extensions

### 5. **IndexedDB Batching**
- Single transaction per operation
- Async operations don't block UI

## Styling System

### Tailwind CSS 4

**Configuration:**
- CSS-first configuration (v4 style)
- PostCSS plugin: `@tailwindcss/postcss`
- Custom utilities in `globals.css`

### Custom Styles

**Scrollbar:**
```css
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 4px;
}
```

**Dark Mode:**
- Automatic class-based switching
- Consistent across all components
- CodeMirror theme integration

### Responsive Design

**Breakpoints:**
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px

**Grid Columns:**
- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 3 columns
- Large: 4 columns

## Security

### 1. **XSS Prevention**
- DOMPurify sanitizes all markdown HTML output
- Prevents malicious script injection

### 2. **Type Safety**
- TypeScript strict mode enabled
- Runtime type validation where needed

### 3. **Client-Side Only**
- No server-side data exposure
- All data stays in user's browser

## Browser Compatibility

**Supported Browsers:**
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

**Required APIs:**
- IndexedDB
- ES2020+ features
- CSS Grid
- Flexbox

## Development Workflow

### Commands

```bash
bun install        # Install dependencies
bun dev            # Start dev server (http://localhost:3000)
bun build          # Production build
bun start          # Start production server
bun lint           # Run ESLint
bun typecheck      # Run TypeScript type checking
```

### Code Quality

**Pre-commit Checklist:**
1. Run `bun typecheck` - No TypeScript errors
2. Run `bun lint` - No ESLint errors
3. Test in both light and dark modes
4. Test keyboard shortcuts
5. Verify auto-save works

### Git Workflow

```bash
git add -A
git commit -m "descriptive message"
git push
```

## Future Enhancements

### Potential Features

1. **Export/Import**
   - Export notes as JSON/Markdown
   - Import from other note apps

2. **Tags/Categories**
   - Organize notes with tags
   - Filter by category

3. **Rich Text Editor**
   - WYSIWYG option alongside markdown
   - Image upload support

4. **Sync**
   - Cloud backup
   - Multi-device sync

5. **Collaboration**
   - Share notes via link
   - Real-time collaboration

6. **Advanced Search**
   - Regular expressions
   - Date range filters
   - Tag-based search

7. **Templates**
   - Pre-defined note templates
   - Custom template creation

8. **Encryption**
   - End-to-end encryption for sensitive notes
   - Password protection

## Troubleshooting

### Common Issues

**Issue: Notes not saving**
- Check browser console for IndexedDB errors
- Verify browser supports IndexedDB
- Check available storage quota

**Issue: Dark mode not working**
- Clear browser cache
- Check if `dark` class is on `<html>` element
- Verify Tailwind CSS is loaded

**Issue: Search not working**
- Verify notes are loaded (check Zustand state)
- Check search algorithm in `lib/search.ts`
- Look for console errors

**Issue: CodeMirror not rendering**
- Check if editor ref is attached
- Verify CodeMirror extensions are loaded
- Check for JavaScript errors

## Contributing

### Code Style

- Use TypeScript for all new files
- Follow ESLint rules
- Use functional components with hooks
- Prefer `const` over `let`
- Use descriptive variable names

### Component Guidelines

1. **Props**: Define interface for all props
2. **State**: Use Zustand for global, useState for local
3. **Effects**: Minimize useEffect usage
4. **Styling**: Use Tailwind classes, avoid inline styles
5. **Accessibility**: Include ARIA labels and keyboard support

## License

This project is open source and available under the MIT License.

## Contact & Support

For issues, questions, or contributions, please refer to the project repository.

---

**Last Updated:** February 2026
**Version:** 1.0.0
