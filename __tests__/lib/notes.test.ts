import { createNote, daysLeftInTrash, expiredTrashIds, filterNotes, dailyNoteTitle } from '@/lib/notes';

const base = new Date('2026-11-04T12:00:00Z');
const daysAgo = (n: number) => new Date(base.getTime() - n * 86400000);

describe('createNote', () => {
  it('materializes tags from the body', () => {
    const note = createNote({ body: 'hola #mundo' });
    expect(note.tags).toEqual(['mundo']);
    expect(note.id).toBeTruthy();
    expect(note.deletedAt).toBeNull();
  });
});

describe('filterNotes', () => {
  const notes = [
    createNote({ id: 'a', body: '#x' }),
    createNote({ id: 'b', archived: true, body: '#x' }),
    createNote({ id: 'c', deletedAt: base }),
    createNote({ id: 'd', color: 'boleto' }),
  ];
  const ids = (list: { id: string }[]) => list.map((n) => n.id);

  it('separates notes, archive and trash', () => {
    expect(ids(filterNotes(notes, { view: 'notes' }))).toEqual(['a', 'd']);
    expect(ids(filterNotes(notes, { view: 'archive' }))).toEqual(['b']);
    expect(ids(filterNotes(notes, { view: 'trash' }))).toEqual(['c']);
  });

  it('tag filter includes archived notes but never trashed ones', () => {
    expect(ids(filterNotes(notes, { view: 'notes', tag: 'x' }))).toEqual(['a', 'b']);
  });

  it('filters by color', () => {
    expect(ids(filterNotes(notes, { view: 'notes', color: 'boleto' }))).toEqual(['d']);
    expect(ids(filterNotes(notes, { view: 'notes', color: 'servilleta' }))).toEqual(['a']);
  });
});

describe('trash retention', () => {
  it('expires notes older than 7 days', () => {
    const notes = [createNote({ id: 'old', deletedAt: daysAgo(8) }), createNote({ id: 'new', deletedAt: daysAgo(2) }), createNote({ id: 'live' })];
    expect(expiredTrashIds(notes, base)).toEqual(['old']);
    expect(daysLeftInTrash(notes[1], base)).toBe(5);
  });
});

describe('dailyNoteTitle', () => {
  it('uses ISO date', () => {
    expect(dailyNoteTitle(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
