import { mergeNotes } from '@/lib/merge';
import type { Note } from '@/lib/types';

const n = (id: string, updated: string, title = id): Note => ({
  id,
  title,
  body: '',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date(updated),
});

describe('mergeNotes (last-write-wins)', () => {
  it('adds new notes and keeps the most recent version', () => {
    const local = [n('a', '2026-02-01', 'local'), n('b', '2026-02-01', 'local')];
    const incoming = [n('a', '2026-03-01', 'remota'), n('b', '2026-01-01', 'vieja'), n('c', '2026-01-01')];
    const result = mergeNotes(local, incoming);
    expect(result).toMatchObject({ added: 1, updated: 1, unchanged: 1 });
    expect(result.notes.map((x) => `${x.id}:${x.title}`)).toEqual(['a:remota', 'c:c']);
  });

  it('keeps the local note on ties', () => {
    expect(mergeNotes([n('a', '2026-02-01')], [n('a', '2026-02-01', 'otra')]).notes).toEqual([]);
  });
});
