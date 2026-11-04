// Merge last-write-wins por `updatedAt`. Lo usan el import de archivos y, a futuro, el sync remoto.
import type { Note } from './types';

export interface MergeResult {
  notes: Note[];
  added: number;
  updated: number;
  unchanged: number;
}

function time(value: Date | string | undefined | null): number {
  if (!value) return 0;
  const t = new Date(value).getTime();
  return Number.isNaN(t) ? 0 : t;
}

/**
 * Combina `incoming` sobre `current` por id. Gana la versión con `updatedAt` más reciente;
 * en empate se conserva la local. Devuelve solo las notas que hay que escribir.
 */
export function mergeNotes(current: Note[], incoming: Note[]): MergeResult {
  const byId = new Map(current.map((n) => [n.id, n]));
  const toWrite: Note[] = [];
  let added = 0;
  let updated = 0;
  let unchanged = 0;

  for (const note of incoming) {
    const local = byId.get(note.id);
    if (!local) {
      toWrite.push(note);
      byId.set(note.id, note);
      added += 1;
    } else if (time(note.updatedAt) > time(local.updatedAt)) {
      toWrite.push(note);
      byId.set(note.id, note);
      updated += 1;
    } else {
      unchanged += 1;
    }
  }

  return { notes: toWrite, added, updated, unchanged };
}
