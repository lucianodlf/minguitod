import { render, screen, fireEvent } from '@testing-library/react';
import { NoteCard } from '@/components/NoteCard';
import { useNotesStore } from '@/lib/store';
import { createNote } from '@/lib/notes';

jest.mock('@/lib/db', () => ({
  saveNote: jest.fn(() => Promise.resolve()),
  saveNotes: jest.fn(() => Promise.resolve()),
  deleteNote: jest.fn(() => Promise.resolve()),
  deleteNotes: jest.fn(() => Promise.resolve()),
  getAllNotes: jest.fn(() => Promise.resolve([])),
  getSettings: jest.fn(() => Promise.resolve(undefined)),
  saveSettings: jest.fn(() => Promise.resolve()),
}));

function setup(fields = {}) {
  const note = createNote({ title: 'Compras', body: '- [ ] yerba\n- [x] azúcar\n\nver [[Receta]] #casa', ...fields });
  useNotesStore.setState({ notes: [note], activeTag: null, view: 'notes' });
  const onOpen = jest.fn();
  const onOpenWikilink = jest.fn();
  render(
    <NoteCard
      note={note}
      maxHeight={300}
      wikilinkExists={(t) => t === 'Receta'}
      onOpenWikilink={onOpenWikilink}
      onOpen={onOpen}
    />,
  );
  return { note, onOpen, onOpenWikilink };
}

describe('NoteCard', () => {
  it('renders title, checklist progress and tags', () => {
    setup();
    expect(screen.getByRole('heading', { name: 'Compras' })).toBeInTheDocument();
    expect(screen.getByLabelText('1 de 2 tareas hechas')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '#casa' })).toBeInTheDocument();
  });

  it('toggles a task without opening the note', async () => {
    const { note, onOpen } = setup();
    fireEvent.click(screen.getAllByRole('checkbox')[0]);
    await Promise.resolve();
    await Promise.resolve();
    expect(onOpen).not.toHaveBeenCalled();
    expect(useNotesStore.getState().notes.find((n) => n.id === note.id)?.body).toContain('- [x] yerba');
  });

  it('filters by tag when clicking a tag chip', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: '#casa' }));
    expect(useNotesStore.getState().activeTag).toBe('casa');
  });

  it('follows wikilinks and opens the note on card click', () => {
    const { onOpen, onOpenWikilink, note } = setup();
    fireEvent.click(screen.getByText('Receta'));
    expect(onOpenWikilink).toHaveBeenCalledWith('Receta');
    fireEvent.click(screen.getByRole('heading', { name: 'Compras' }));
    expect(onOpen).toHaveBeenCalledWith(note);
  });

  it('shows restore actions in the trash', () => {
    setup({ deletedAt: new Date() });
    expect(screen.getByRole('button', { name: /Restaurar/ })).toBeInTheDocument();
    expect(screen.getByText(/Se borra en 7 d/)).toBeInTheDocument();
  });
});
