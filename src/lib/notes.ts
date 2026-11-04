// Funciones puras sobre notas: creación, normalización, filtros y papelera.
import type { Note, NoteColor, NoteView } from './types';
import { TRASH_RETENTION_DAYS } from './types';
import { extractTags, hasTag } from './tags';

const DAY_MS = 24 * 60 * 60 * 1000;

export function newNoteId(): string {
  return crypto.randomUUID();
}

/** Crea una nota nueva con valores por defecto. */
export function createNote(fields: Partial<Note> = {}): Note {
  const now = new Date();
  return prepareNote({
    id: newNoteId(),
    title: '',
    body: '',
    createdAt: now,
    updatedAt: now,
    pinned: false,
    archived: false,
    deletedAt: null,
    ...fields,
  });
}

/** Materializa las etiquetas desde el body. Se llama en cada escritura. */
export function prepareNote(note: Note): Note {
  return { ...note, tags: extractTags(note.body) };
}

export function isTrashed(note: Note): boolean {
  return Boolean(note.deletedAt);
}

export function noteColor(note: Pick<Note, 'color'>): NoteColor {
  return note.color ?? 'servilleta';
}

export interface NoteFilter {
  view: NoteView;
  tag?: string | null;
  color?: NoteColor | null;
}

/** Notas visibles en una vista (notas, archivo o papelera) con filtros opcionales. */
export function filterNotes(notes: Note[], { view, tag, color }: NoteFilter): Note[] {
  return notes.filter((note) => {
    if (view === 'trash') return isTrashed(note);
    if (isTrashed(note)) return false;
    // Un filtro por etiqueta muestra también las archivadas, como Keep.
    if (view === 'archive' && !note.archived) return false;
    if (view === 'notes' && note.archived && !tag) return false;
    if (tag && !hasTag(note.tags, tag)) return false;
    if (color && noteColor(note) !== color) return false;
    return true;
  });
}

/** Ids de notas en la papelera que superaron la retención. */
export function expiredTrashIds(notes: Note[], now: Date = new Date()): string[] {
  const limit = now.getTime() - TRASH_RETENTION_DAYS * DAY_MS;
  return notes.filter((n) => n.deletedAt && new Date(n.deletedAt).getTime() < limit).map((n) => n.id);
}

/** Días que le quedan a una nota en la papelera (0 = se borra en la próxima carga). */
export function daysLeftInTrash(note: Note, now: Date = new Date()): number {
  if (!note.deletedAt) return TRASH_RETENTION_DAYS;
  const elapsed = (now.getTime() - new Date(note.deletedAt).getTime()) / DAY_MS;
  return Math.max(0, Math.ceil(TRASH_RETENTION_DAYS - elapsed));
}

/** Ordena: más recientes primero. */
export function sortByUpdated(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

/** Título de la nota diaria (`2026-11-04`), formato de Obsidian por defecto. */
export function dailyNoteTitle(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
