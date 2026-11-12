// Fuzzy search functionality using Fuse.js
import Fuse from 'fuse.js';
import type { Note } from './types';

export function searchNotes(notes: Note[], query: string): Note[] {
  if (!query.trim()) return notes;

  const fuse = new Fuse(notes, {
    keys: [
      { name: 'title', weight: 0.5 },
      { name: 'tags', weight: 0.35 },
      { name: 'body', weight: 0.3 },
    ],
    threshold: 0.4,
    includeScore: true,
  });

  // `#tag` busca por etiqueta: se quita el `#` para que Fuse compare contra `tags`.
  const results = fuse.search(query.trim().replace(/^#/, ''));
  return results.map((result) => result.item);
}
