'use client';

import { useCallback, useMemo } from 'react';
import { useNotesStore } from '@/lib/store';
import { searchNotes } from '@/lib/search';
import type { Note } from '@/lib/types';
import { generateNotePreview } from '@/lib/markdown';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface SearchModalProps {
  onSelectNote: (note: Note) => void;
}

export function SearchModal({ onSelectNote }: SearchModalProps) {
  const { notes, isSearchOpen, setSearchOpen, searchQuery, setSearchQuery } = useNotesStore();

  const results = useMemo(() => {
    if (searchQuery) {
      return searchNotes(notes, searchQuery);
    }
    return notes.slice(0, 10); // Show recent notes when no query
  }, [searchQuery, notes]);

  const handleSelectNote = useCallback((note: Note) => {
    onSelectNote(note);
    setSearchOpen(false);
    setSearchQuery('');
  }, [onSelectNote, setSearchOpen, setSearchQuery]);

  const handleOpenChange = useCallback((open: boolean) => {
    setSearchOpen(open);
    if (!open) setSearchQuery('');
  }, [setSearchOpen, setSearchQuery]);

  return (
    <Dialog open={isSearchOpen} onOpenChange={handleOpenChange}>
      <DialogHeader className="sr-only">
        <DialogTitle>Buscar notas</DialogTitle>
        <DialogDescription>Buscar notas por título o contenido</DialogDescription>
      </DialogHeader>
      <DialogContent className="top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0" showCloseButton={false}>
        <Command shouldFilter={false}>
          <CommandInput
            value={searchQuery}
            onValueChange={setSearchQuery}
            placeholder="Buscar notas..."
          />
          <CommandList>
            <CommandEmpty>No se encontraron notas</CommandEmpty>
            <CommandGroup>
              {results.map((note) => (
                <CommandItem
                  key={note.id}
                  value={note.id}
                  onSelect={() => handleSelectNote(note)}
                >
                  <div className="flex flex-col gap-1 py-1">
                    <h3 className="font-semibold text-foreground">
                      {note.title || 'Sin título'}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {generateNotePreview(note.body)}
                    </p>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
