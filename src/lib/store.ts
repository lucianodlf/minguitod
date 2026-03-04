// Global state management with Zustand
import { create } from 'zustand';
import type { Note, AppSettings } from './types';
import { DEFAULT_SETTINGS } from './types';
import { getAllNotes, saveNote, deleteNote, getSettings, saveSettings } from './db';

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
      // Apply theme on load and sync to localStorage for FOUC prevention
      if (settings.theme === 'dark') {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      }
    } else {
      // Save default settings if none exist
      await saveSettings(DEFAULT_SETTINGS);
      set({ settings: DEFAULT_SETTINGS });
      localStorage.setItem('theme', DEFAULT_SETTINGS.theme);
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
    
    // Apply theme immediately if it changed, sync to localStorage
    if (newSettings.theme) {
      if (newSettings.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('theme', newSettings.theme);
    }
  },

  // Search actions
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSearchOpen: (open: boolean) => set({ isSearchOpen: open }),
}));
