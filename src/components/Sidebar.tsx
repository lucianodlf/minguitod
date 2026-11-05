'use client';

import { Archive, StickyNote, Tag, Trash2 } from 'lucide-react';
import type { NoteView } from '@/lib/types';
import { useNotesStore } from '@/lib/store';
import { cn } from '@/lib/utils';

interface SidebarProps {
  tags: { tag: string; count: number }[];
  counts: Record<NoteView, number>;
  className?: string;
  /** Variante horizontal para mobile. */
  orientation?: 'vertical' | 'horizontal';
}

const VIEWS: { view: NoteView; label: string; icon: typeof StickyNote }[] = [
  { view: 'notes', label: 'Notas', icon: StickyNote },
  { view: 'archive', label: 'Archivo', icon: Archive },
  { view: 'trash', label: 'Papelera', icon: Trash2 },
];

export function Sidebar({ tags, counts, className, orientation = 'vertical' }: SidebarProps) {
  const view = useNotesStore((s) => s.view);
  const activeTag = useNotesStore((s) => s.activeTag);
  const setView = useNotesStore((s) => s.setView);
  const setActiveTag = useNotesStore((s) => s.setActiveTag);
  const horizontal = orientation === 'horizontal';

  const itemClass = (active: boolean) =>
    cn(
      'group flex items-center gap-3 rounded-lg text-sm font-medium transition-colors outline-none',
      'focus-visible:ring-2 focus-visible:ring-ring',
      horizontal ? 'shrink-0 px-3.5 py-2 border border-border pointer-coarse:min-h-11' : 'w-full px-3 py-2',
      active
        ? 'nav-active-tube bg-foreground text-background border-foreground dark:bg-accent dark:text-foreground dark:border-accent'
        : 'text-foreground/80 hover:bg-accent hover:text-foreground',
    );

  return (
    <nav
      aria-label="Secciones"
      className={cn(horizontal ? 'scroll-fade-x flex gap-2 overflow-x-auto pb-1 -mx-4 px-4' : 'flex flex-col gap-1', className)}
    >
      {VIEWS.map(({ view: v, label, icon: Icon }) => {
        const active = view === v && !activeTag;
        return (
          <button key={v} type="button" className={itemClass(active)} aria-current={active ? 'page' : undefined} onClick={() => setView(v)}>
            <Icon className="size-4 shrink-0" />
            <span className="flex-1 text-left">{label}</span>
            {!horizontal && counts[v] > 0 && (
              <span className={cn('text-xs tabular-nums', active ? 'text-background/70 dark:text-muted-foreground' : 'text-muted-foreground')}>
                {counts[v]}
              </span>
            )}
          </button>
        );
      })}

      {tags.length > 0 && (
        <>
          {!horizontal && (
            <h2 className="mt-5 mb-1 px-3 text-xs font-semibold text-muted-foreground">Etiquetas</h2>
          )}
          {tags.map(({ tag, count }) => {
            const active = activeTag === tag;
            return (
              <button
                key={tag}
                type="button"
                className={itemClass(active)}
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTag(active ? null : tag)}
              >
                <Tag className="size-4 shrink-0" />
                <span className="flex-1 text-left truncate">{tag}</span>
                {!horizontal && (
                  <span className={cn('text-xs tabular-nums', active ? 'text-background/70 dark:text-muted-foreground' : 'text-muted-foreground')}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </>
      )}
    </nav>
  );
}
