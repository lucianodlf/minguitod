'use client';

import { useCallback, useMemo } from 'react';
import { useNotesStore } from '@/lib/store';
import { titleKey, resolveWikilink } from '@/lib/links';

/** Índice de títulos y navegación por wikilinks (abre la nota o crea una nueva con ese título). */
export function useNoteLinks() {
  const notes = useNotesStore((s) => s.notes);
  const openEditor = useNotesStore((s) => s.openEditor);

  const titles = useMemo(
    () => new Set(notes.filter((n) => !n.deletedAt && n.title.trim()).map((n) => titleKey(n.title))),
    [notes],
  );

  const wikilinkExists = useCallback((target: string) => titles.has(titleKey(target)), [titles]);

  const openWikilink = useCallback(
    (target: string) => {
      const live = useNotesStore.getState().notes.filter((n) => !n.deletedAt);
      const found = resolveWikilink(live, target);
      if (found) openEditor(found.id);
      else openEditor(null, { title: target.trim() });
    },
    [openEditor],
  );

  return { wikilinkExists, openWikilink };
}
