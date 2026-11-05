'use client';

import { useCallback, useMemo } from 'react';
import { Archive } from 'lucide-react';
import { useNotesStore } from '@/lib/store';
import { searchNotes } from '@/lib/search';
import type { Note } from '@/lib/types';
import { generateNotePreview } from '@/lib/markdown';
import { noteColor } from '@/lib/notes';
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
  /** Por defecto abre la nota en el editor. */
  onSelectNote?: (note: Note) => void;
}

export function SearchModal({ onSelectNote }: SearchModalProps) {
  const notes = useNotesStore((s) => s.notes);
  const isSearchOpen = useNotesStore((s) => s.isSearchOpen);
  const setSearchOpen = useNotesStore((s) => s.setSearchOpen);
  const searchQuery = useNotesStore((s) => s.searchQuery);
  const setSearchQuery = useNotesStore((s) => s.setSearchQuery);
  const openEditor = useNotesStore((s) => s.openEditor);

  const live = useMemo(() => notes.filter((n) => !n.deletedAt), [notes]);
  const results = useMemo(() => {
    if (searchQuery) {
      return searchNotes(live, searchQuery).slice(0, 50);
    }
    return live.slice(0, 10); // Show recent notes when no query
  }, [searchQuery, live]);

  const handleSelectNote = useCallback((note: Note) => {
    if (onSelectNote) onSelectNote(note);
    else openEditor(note.id);
    setSearchOpen(false);
    setSearchQuery('');
  }, [onSelectNote, openEditor, setSearchOpen, setSearchQuery]);

  const handleOpenChange = useCallback((open: boolean) => {
    setSearchOpen(open);
    if (!open) setSearchQuery('');
  }, [setSearchOpen, setSearchQuery]);

  return (
    <Dialog open={isSearchOpen} onOpenChange={handleOpenChange}>
      <DialogHeader className="sr-only">
        <DialogTitle>Buscar notas</DialogTitle>
        <DialogDescription>Buscar notas por título, etiqueta o contenido</DialogDescription>
      </DialogHeader>
      <DialogContent className="top-[12dvh] sm:top-[18dvh] translate-y-0 overflow-hidden rounded-2xl! p-0 sm:max-w-xl! bg-card" showCloseButton={false}>
        <Command shouldFilter={false} className="bg-card">
          <CommandInput
            value={searchQuery}
            onValueChange={setSearchQuery}
            placeholder="Buscar en tus papelitos…"
          />
          <CommandList className="max-h-[60dvh]">
            <CommandEmpty>Ningún papelito coincide.</CommandEmpty>
            <CommandGroup heading={searchQuery ? undefined : 'Recientes'}>
              {results.map((note) => (
                <CommandItem
                  key={note.id}
                  value={note.id}
                  onSelect={() => handleSelectNote(note)}
                  className="items-start gap-3"
                >
                  <span
                    aria-hidden
                    className="mt-1.5 size-2.5 shrink-0 rounded-full border border-foreground/20"
                    style={{ backgroundColor: `var(--note-${noteColor(note)})` }}
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5">
                    <h3 className="font-semibold text-foreground truncate">
                      {note.title || 'Sin título'}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {generateNotePreview(note.body)}
                    </p>
                    {(note.tags?.length ?? 0) > 0 && (
                      <p className="text-xs font-medium text-brand truncate">{note.tags!.map((t) => `#${t}`).join(' ')}</p>
                    )}
                  </div>
                  {note.archived && <Archive className="mt-1 size-3.5 shrink-0 text-muted-foreground" aria-label="Archivada" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
