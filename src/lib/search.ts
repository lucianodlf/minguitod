// Fuzzy search functionality using Fuse.js
import Fuse from 'fuse.js';
import type { Note } from './types';

export function searchNotes(notes: Note[], query: string): Note[] {
  if (!query.trim()) return notes;

  const fuse = new Fuse(notes, {
    keys: [
      { name: 'title', weight: 0.5 },
      { name: 'body', weight: 0.3 },
      // Future fields when implemented in data model:
      // { name: 'tags', weight: 0.2 },
    ],
    threshold: 0.4,
    includeScore: true,
  });

  const results = fuse.search(query);
  return results.map((result) => result.item);
}
