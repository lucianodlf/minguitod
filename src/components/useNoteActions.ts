'use client';

import { useCallback } from 'react';
import { toast } from 'sonner';
import { useNotesStore } from '@/lib/store';
import type { Note } from '@/lib/types';

/** Acciones sobre notas con feedback y "Deshacer", como en Keep. */
export function useNoteActions() {
  const patchNote = useNotesStore((s) => s.patchNote);
  const trashNote = useNotesStore((s) => s.trashNote);
  const restoreNote = useNotesStore((s) => s.restoreNote);
  const removeNote = useNotesStore((s) => s.removeNote);
  const duplicateNote = useNotesStore((s) => s.duplicateNote);

  const archive = useCallback(
    async (note: Note) => {
      const archived = !note.archived;
      await patchNote(note.id, { archived, pinned: archived ? false : note.pinned });
      toast(archived ? 'Nota archivada' : 'Nota desarchivada', {
        action: { label: 'Deshacer', onClick: () => patchNote(note.id, { archived: note.archived, pinned: note.pinned }) },
      });
    },
    [patchNote],
  );

  const trash = useCallback(
    async (note: Note) => {
      await trashNote(note.id);
      toast('Nota en la papelera', {
        action: { label: 'Deshacer', onClick: () => patchNote(note.id, { deletedAt: null, pinned: note.pinned }) },
      });
    },
    [trashNote, patchNote],
  );

  const restore = useCallback(
    async (note: Note) => {
      await restoreNote(note.id);
      toast('Nota restaurada');
    },
    [restoreNote],
  );

  const deleteForever = useCallback(
    async (note: Note) => {
      await removeNote(note.id);
      toast('Nota borrada para siempre');
    },
    [removeNote],
  );

  const duplicate = useCallback(
    async (note: Note) => {
      const copy = await duplicateNote(note.id);
      if (copy) toast('Nota duplicada');
      return copy;
    },
    [duplicateNote],
  );

  const copyMarkdown = useCallback(async (note: Note) => {
    const text = note.title ? `# ${note.title}\n\n${note.body}` : note.body;
    try {
      await navigator.clipboard.writeText(text);
      toast('Markdown copiado');
    } catch {
      toast.error('No se pudo copiar al portapapeles');
    }
  }, []);

  return { archive, trash, restore, deleteForever, duplicate, copyMarkdown };
}
