// IndexedDB persistence layer using idb
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type { Note, AppSettings } from './types';

interface NotesDB extends DBSchema {
  notes: {
    key: string;
    value: Note;
    indexes: { 'by-updated': Date };
  };
  settings: {
    key: string;
    value: StoredSettings;
  };
}

type StoredSettings = AppSettings & { id: string };

let dbInstance: IDBPDatabase<NotesDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<NotesDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<NotesDB>('notes-app-db', 1, {
    upgrade(db) {
      // Create notes store
      const notesStore = db.createObjectStore('notes', { keyPath: 'id' });
      notesStore.createIndex('by-updated', 'updatedAt');

      // Create settings store
      db.createObjectStore('settings', { keyPath: 'id' });
    },
  });

  return dbInstance;
}

// Notes CRUD operations
export async function getAllNotes(): Promise<Note[]> {
  const db = await getDB();
  const notes = await db.getAllFromIndex('notes', 'by-updated');
  return notes.reverse(); // Most recent first
}

export async function getNote(id: string): Promise<Note | undefined> {
  const db = await getDB();
  return db.get('notes', id);
}

export async function saveNote(note: Note): Promise<void> {
  const db = await getDB();
  await db.put('notes', note);
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('notes', id);
}

/** Escribe varias notas en una sola transacción (import, purga). */
export async function saveNotes(notes: Note[]): Promise<void> {
  if (notes.length === 0) return;
  const db = await getDB();
  const tx = db.transaction('notes', 'readwrite');
  await Promise.all([...notes.map((n) => tx.store.put(n)), tx.done]);
}

/** Borra varias notas en una sola transacción (vaciar papelera). */
export async function deleteNotes(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDB();
  const tx = db.transaction('notes', 'readwrite');
  await Promise.all([...ids.map((id) => tx.store.delete(id)), tx.done]);
}

// Settings operations
export async function getSettings(): Promise<AppSettings | undefined> {
  const db = await getDB();
  const stored = await db.get('settings', 'app-settings');
  if (!stored) return undefined;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id, ...settings } = stored;
  return settings;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put('settings', { ...settings, id: 'app-settings' });
}
