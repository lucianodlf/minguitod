import { useNotesStore } from '@/lib/store';
import { createNote } from '@/lib/notes';
import * as db from '@/lib/db';

jest.mock('@/lib/db', () => ({
  saveNote: jest.fn(() => Promise.resolve()),
  saveNotes: jest.fn(() => Promise.resolve()),
  deleteNote: jest.fn(() => Promise.resolve()),
  deleteNotes: jest.fn(() => Promise.resolve()),
  getAllNotes: jest.fn(() => Promise.resolve([])),
  getSettings: jest.fn(() => Promise.resolve(undefined)),
  saveSettings: jest.fn(() => Promise.resolve()),
}));

const store = () => useNotesStore.getState();

beforeEach(() => {
  jest.clearAllMocks();
  useNotesStore.setState({ notes: [] });
});

describe('store', () => {
  it('materializes tags on add and update', async () => {
    const note = createNote({ body: 'hola' });
    await store().addNote(note);
    await store().patchNote(note.id, { body: 'hola #mundo' });
    expect(store().notes[0].tags).toEqual(['mundo']);
  });

  it('moves notes to the trash, restores them and empties the trash', async () => {
    const note = createNote({ title: 'a', pinned: true });
    await store().addNote(note);
    await store().trashNote(note.id);
    expect(store().notes[0]).toMatchObject({ pinned: false });
    expect(store().notes[0].deletedAt).toBeInstanceOf(Date);
    await store().restoreNote(note.id);
    expect(store().notes[0].deletedAt).toBeNull();
    await store().trashNote(note.id);
    expect(await store().emptyTrash()).toBe(1);
    expect(store().notes).toEqual([]);
    expect(db.deleteNotes).toHaveBeenCalledWith([note.id]);
  });

  it('purges expired trash on load', async () => {
    const old = createNote({ deletedAt: new Date(Date.now() - 10 * 86400000) });
    const live = createNote();
    (db.getAllNotes as jest.Mock).mockResolvedValueOnce([live, old]);
    await store().loadNotes();
    expect(store().notes.map((n) => n.id)).toEqual([live.id]);
    expect(db.deleteNotes).toHaveBeenCalledWith([old.id]);
  });

  it('duplicates notes and imports with last-write-wins', async () => {
    const note = createNote({ title: 'Mate', body: '#yerba', color: 'mate' });
    await store().addNote(note);
    const copy = await store().duplicateNote(note.id);
    expect(copy).toMatchObject({ title: 'Mate (copia)', color: 'mate' });
    const result = await store().importNotes([{ ...note, title: 'Mate nuevo', updatedAt: new Date(Date.now() + 1000) }]);
    expect(result.updated).toBe(1);
    expect(store().notes.find((n) => n.id === note.id)?.title).toBe('Mate nuevo');
  });

  it('opens the editor with a new session each time', () => {
    store().openEditor(null, { title: 'x' });
    const first = store().editor;
    store().openEditor('abc');
    const second = store().editor;
    expect(first.open && second.open && second.session > first.session).toBe(true);
    store().closeEditor();
    expect(store().editor.open).toBe(false);
  });
});
