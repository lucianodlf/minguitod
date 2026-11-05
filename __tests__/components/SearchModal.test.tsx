import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchModal } from '@/components/SearchModal';
import { useNotesStore } from '@/lib/store';
import type { Note } from '@/lib/types';

const mockNotes: Note[] = [
  {
    id: '1',
    title: 'JavaScript Basics',
    body: 'Learn about variables, functions, and loops',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    title: 'React Hooks',
    body: 'useState, useEffect, and custom hooks',
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
  },
  {
    id: '3',
    title: 'TypeScript Guide',
    body: 'Types, interfaces, and generics in TypeScript',
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03'),
  },
];

function setup() {
  useNotesStore.setState({
    notes: mockNotes,
    isSearchOpen: true,
    searchQuery: '',
  });
  const onSelectNote = jest.fn();
  const user = userEvent.setup();
  render(<SearchModal onSelectNote={onSelectNote} />);
  return { onSelectNote, user };
}

describe('SearchModal', () => {
  it('filters results via Fuse.js as the user types', async () => {
    const { user } = setup();
    const input = screen.getByPlaceholderText('Buscar en tus papelitos…');

    await user.type(input, 'React');

    expect(screen.getByText('React Hooks')).toBeInTheDocument();
    expect(screen.queryByText('TypeScript Guide')).not.toBeInTheDocument();
  });

  it('moves selection with ArrowDown', async () => {
    const { user } = setup();

    await user.keyboard('{ArrowDown}');

    const items = screen.getAllByRole('option');
    expect(items[1]).toHaveAttribute('aria-selected', 'true');
  });

  it('calls onSelectNote with the correct note on Enter', async () => {
    const { onSelectNote, user } = setup();

    await user.keyboard('{Enter}');

    expect(onSelectNote).toHaveBeenCalledWith(mockNotes[0]);
  });

  it('closes on Escape', async () => {
    const { user } = setup();

    await user.keyboard('{Escape}');

    expect(useNotesStore.getState().isSearchOpen).toBe(false);
  });
});
