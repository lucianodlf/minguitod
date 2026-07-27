// Global state management with Zustand
import { create } from 'zustand';
import type { Note, AppSettings } from './types';
import { DEFAULT_SETTINGS } from './types';
import { getAllNotes, saveNote, deleteNote, getSettings, saveSettings } from './db';

function applyTheme(theme: AppSettings['theme']) {
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', isDark);
  localStorage.setItem('theme', theme);
}

let systemThemeListenerRegistered = false;

interface NotesStore {
  // State
  notes: Note[];
  settings: AppSettings;
  isLoading: boolean;
  searchQuery: string;
  isSearchOpen: boolean;

  // Actions
  loadNotes: () => Promise<void>;
  loadSettings: () => Promise<void>;
  addNote: (note: Note) => Promise<void>;
  updateNote: (note: Note) => Promise<void>;
  removeNote: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSearchOpen: (open: boolean) => void;
}

export const useNotesStore = create<NotesStore>((set, get) => ({
  // Initial state
  notes: [],
  settings: DEFAULT_SETTINGS,
  isLoading: true,
  searchQuery: '',
  isSearchOpen: false,

  // Load notes from IndexedDB
  loadNotes: async () => {
    set({ isLoading: true });
    const notes = await getAllNotes();
    set({ notes, isLoading: false });
  },

  // Load settings from IndexedDB
  loadSettings: async () => {
    const settings = await getSettings();
    if (settings) {
      set({ settings });
      applyTheme(settings.theme);
    } else {
      // Save default settings if none exist
      await saveSettings(DEFAULT_SETTINGS);
      set({ settings: DEFAULT_SETTINGS });
      applyTheme(DEFAULT_SETTINGS.theme);
    }

    if (!systemThemeListenerRegistered) {
      systemThemeListenerRegistered = true;
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (get().settings.theme === 'system') {
          applyTheme('system');
        }
      });
    }
  },

  // Add new note
  addNote: async (note: Note) => {
    await saveNote(note);
    set((state) => ({ notes: [note, ...state.notes] }));
  },

  // Update existing note
  updateNote: async (note: Note) => {
    await saveNote(note);
    set((state) => ({
      notes: state.notes.map((n) => (n.id === note.id ? note : n)),
    }));
  },

  // Delete note
  removeNote: async (id: string) => {
    await deleteNote(id);
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
    }));
  },

  // Update settings
  updateSettings: async (newSettings: Partial<AppSettings>) => {
    const settings = { ...get().settings, ...newSettings };
    await saveSettings(settings);
    set({ settings });

    if (newSettings.theme) {
      applyTheme(newSettings.theme);
    }
  },

  // Search actions
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSearchOpen: (open: boolean) => set({ isSearchOpen: open }),
}));
