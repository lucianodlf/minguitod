// Global state management with Zustand — único punto de mutación de estado global.
import { create } from 'zustand';
import type { Note, AppSettings, NoteColor, NoteView } from './types';
import { DEFAULT_SETTINGS } from './types';
import {
  getAllNotes,
  saveNote,
  saveNotes,
  deleteNote,
  deleteNotes,
  getSettings,
  saveSettings,
} from './db';
import { createNote, expiredTrashIds, prepareNote, sortByUpdated } from './notes';
import { mergeNotes, type MergeResult } from './merge';

type ResolvedTheme = 'light' | 'dark';

function resolveTheme(theme: AppSettings['theme']): ResolvedTheme {
  const prefersDark =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return theme === 'dark' || (theme === 'system' && prefersDark) ? 'dark' : 'light';
}

function applyTheme(theme: AppSettings['theme']): ResolvedTheme {
  const resolved = resolveTheme(theme);
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // localStorage puede no estar disponible (modo privado); el tema sigue en IndexedDB.
  }
  return resolved;
}

let systemThemeListenerRegistered = false;

/** Estado del editor: cerrado, nota existente o nota nueva (con borrador opcional). */
export type EditorState =
  | { open: false }
  | { open: true; session: number; noteId: string }
  | { open: true; session: number; noteId: null; draft?: Partial<Pick<Note, 'title' | 'body' | 'color'>> };

let editorSession = 0;

interface NotesStore {
  // State
  notes: Note[];
  settings: AppSettings;
  resolvedTheme: ResolvedTheme;
  isLoading: boolean;
  searchQuery: string;
  isSearchOpen: boolean;
  view: NoteView;
  activeTag: string | null;
  activeColor: NoteColor | null;
  editor: EditorState;

  // Actions
  loadNotes: () => Promise<void>;
  loadSettings: () => Promise<void>;
  addNote: (note: Note) => Promise<void>;
  updateNote: (note: Note) => Promise<void>;
  /** Cambia campos de una nota existente y actualiza `updatedAt`. */
  patchNote: (id: string, fields: Partial<Note>) => Promise<void>;
  /** Borrado definitivo. */
  removeNote: (id: string) => Promise<void>;
  trashNote: (id: string) => Promise<void>;
  restoreNote: (id: string) => Promise<void>;
  emptyTrash: () => Promise<number>;
  duplicateNote: (id: string) => Promise<Note | undefined>;
  importNotes: (notes: Note[]) => Promise<MergeResult>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSearchOpen: (open: boolean) => void;
  setView: (view: NoteView) => void;
  setActiveTag: (tag: string | null) => void;
  setActiveColor: (color: NoteColor | null) => void;
  openEditor: (noteId: string | null, draft?: Partial<Pick<Note, 'title' | 'body' | 'color'>>) => void;
  closeEditor: () => void;
}

export const useNotesStore = create<NotesStore>((set, get) => ({
  // Initial state
  notes: [],
  settings: DEFAULT_SETTINGS,
  resolvedTheme: 'light',
  isLoading: true,
  searchQuery: '',
  isSearchOpen: false,
  view: 'notes',
  activeTag: null,
  activeColor: null,
  editor: { open: false },

  // Load notes from IndexedDB, purgando la papelera vencida
  loadNotes: async () => {
    const all = await getAllNotes();
    const expired = expiredTrashIds(all);
    if (expired.length > 0) await deleteNotes(expired);
    const expiredSet = new Set(expired);
    set({ notes: all.filter((n) => !expiredSet.has(n.id)), isLoading: false });
  },

  // Load settings from IndexedDB
  loadSettings: async () => {
    const stored = await getSettings();
    const settings = { ...DEFAULT_SETTINGS, ...stored };
    if (!stored) await saveSettings(settings);
    set({ settings, resolvedTheme: applyTheme(settings.theme) });

    if (!systemThemeListenerRegistered) {
      systemThemeListenerRegistered = true;
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (get().settings.theme === 'system') {
          set({ resolvedTheme: applyTheme('system') });
        }
      });
    }
  },

  addNote: async (note: Note) => {
    const prepared = prepareNote(note);
    await saveNote(prepared);
    set((state) => ({ notes: [prepared, ...state.notes.filter((n) => n.id !== prepared.id)] }));
  },

  updateNote: async (note: Note) => {
    const prepared = prepareNote(note);
    await saveNote(prepared);
    set((state) => ({
      notes: sortByUpdated(state.notes.map((n) => (n.id === prepared.id ? prepared : n))),
    }));
  },

  patchNote: async (id, fields) => {
    const current = get().notes.find((n) => n.id === id);
    if (!current) return;
    await get().updateNote({ ...current, ...fields, updatedAt: new Date() });
  },

  removeNote: async (id: string) => {
    await deleteNote(id);
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
    }));
  },

  trashNote: async (id) => {
    await get().patchNote(id, { deletedAt: new Date(), pinned: false });
  },

  restoreNote: async (id) => {
    await get().patchNote(id, { deletedAt: null });
  },

  emptyTrash: async () => {
    const ids = get().notes.filter((n) => n.deletedAt).map((n) => n.id);
    await deleteNotes(ids);
    const idSet = new Set(ids);
    set((state) => ({ notes: state.notes.filter((n) => !idSet.has(n.id)) }));
    return ids.length;
  },

  duplicateNote: async (id) => {
    const source = get().notes.find((n) => n.id === id);
    if (!source) return undefined;
    const copy = createNote({
      title: source.title ? `${source.title} (copia)` : '',
      body: source.body,
      color: source.color,
      archived: source.archived,
    });
    await get().addNote(copy);
    return copy;
  },

  importNotes: async (incoming) => {
    const result = mergeNotes(get().notes, incoming.map(prepareNote));
    await saveNotes(result.notes);
    const byId = new Map(get().notes.map((n) => [n.id, n]));
    for (const note of result.notes) byId.set(note.id, note);
    set({ notes: sortByUpdated([...byId.values()]) });
    return result;
  },

  updateSettings: async (newSettings: Partial<AppSettings>) => {
    const settings = { ...get().settings, ...newSettings };
    await saveSettings(settings);
    set({ settings });

    if (newSettings.theme) {
      set({ resolvedTheme: applyTheme(newSettings.theme) });
    }
  },

  // Search actions
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSearchOpen: (open: boolean) => set({ isSearchOpen: open }),

  // Navegación
  setView: (view) => set({ view, activeTag: null, activeColor: null }),
  setActiveTag: (tag) => set({ activeTag: tag, view: 'notes' }),
  setActiveColor: (color) => set({ activeColor: color }),

  // Editor
  openEditor: (noteId, draft) => {
    editorSession += 1;
    set({
      editor: noteId
        ? { open: true, session: editorSession, noteId }
        : { open: true, session: editorSession, noteId: null, draft },
    });
  },
  closeEditor: () => set({ editor: { open: false } }),
}));
