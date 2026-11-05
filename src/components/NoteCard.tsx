'use client';

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Copy,
  CopyPlus,
  MoreVertical,
  Palette,
  Pin,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { Note } from '@/lib/types';
import { renderMarkdown } from '@/lib/markdown';
import { daysLeftInTrash, noteColor } from '@/lib/notes';
import { taskProgress, toggleTaskAtLine } from '@/lib/tasks';
import { useNotesStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ColorPicker } from '@/components/ColorPicker';
import { handleMarkdownClick } from '@/components/markdown-interactions';
import { useNoteActions } from '@/components/useNoteActions';

interface NoteCardProps {
  note: Note;
  maxHeight: number;
  wikilinkExists: (target: string) => boolean;
  onOpenWikilink: (target: string) => void;
  onOpen: (note: Note) => void;
  onDeleteForever?: (note: Note) => void;
}

function NoteCardImpl({ note, maxHeight, wikilinkExists, onOpenWikilink, onOpen, onDeleteForever }: NoteCardProps) {
  const patchNote = useNotesStore((s) => s.patchNote);
  const setActiveTag = useNotesStore((s) => s.setActiveTag);
  const actions = useNoteActions();
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const trashed = Boolean(note.deletedAt);
  const color = noteColor(note);

  const contentRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);

  // Recién creada (captura rápida, duplicar): animación de "cae sobre la mesa", una sola vez
  useEffect(() => {
    const el = articleRef.current;
    if (!el || Date.now() - new Date(note.createdAt).getTime() > 1500) return;
    el.setAttribute('data-fresh', 'true');
    const clear = () => el.removeAttribute('data-fresh');
    el.addEventListener('animationend', clear, { once: true });
    return () => el.removeEventListener('animationend', clear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [overflowing, setOverflowing] = useState(false);
  const html = useMemo(() => renderMarkdown(note.body, { wikilinkExists, hideTrailingTags: true }), [note.body, wikilinkExists]);
  const progress = useMemo(() => taskProgress(note.body), [note.body]);

  // El fade inferior solo aparece si el contenido se corta
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const check = () => setOverflowing(el.scrollHeight > el.clientHeight + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [html, maxHeight]);

  const updated = new Date(note.updatedAt).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
  const toolbarVisible = menuOpen || paletteOpen;

  const open = () => {
    if (!trashed) onOpen(note);
  };

  return (
    <article
      ref={articleRef}
      data-pinned={note.pinned ? 'true' : 'false'}
      data-color={color}
      className={cn(
        'papelito group relative flex flex-col rounded-xl border border-border text-card-foreground break-inside-avoid mb-4',
        'focus-within:outline-none',
        trashed ? 'cursor-default' : 'cursor-pointer',
      )}
      style={{ backgroundColor: `var(--note-${color})` }}
      onClick={(e) => {
        if (
          handleMarkdownClick(e, {
            onToggleTask: trashed ? undefined : (line) => patchNote(note.id, { body: toggleTaskAtLine(note.body, line) }),
            onTag: setActiveTag,
            onWikilink: onOpenWikilink,
          })
        )
          return;
        open();
      }}
    >
      <div className={cn('flex items-start gap-2', note.title ? 'px-4 pt-4' : 'absolute right-4 top-4 z-10')}>
        <h3 className="flex-1 min-w-0 font-serif text-[1.075rem] leading-snug font-semibold tracking-[-0.01em] break-words">
          {note.title ? (
            note.title
          ) : (
            <span className="sr-only">Nota sin título</span>
          )}
        </h3>
        {!trashed && (
          <Button
            variant="ghost"
            size="icon-sm"
            className={cn(
              'touch-44 -mr-2 -mt-1 pointer-coarse:-my-2.5 shrink-0 text-muted-foreground hover:text-foreground',
              note.pinned ? 'text-foreground' : 'pointer-coarse:hidden pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 focus-visible:opacity-100',
            )}
            aria-label={note.pinned ? 'Desfijar nota' : 'Fijar nota'}
            aria-pressed={Boolean(note.pinned)}
            title={note.pinned ? 'Desfijar' : 'Fijar'}
            onClick={(e) => {
              e.stopPropagation();
              patchNote(note.id, { pinned: !note.pinned });
            }}
          >
            <Pin className="size-4" fill={note.pinned ? 'currentColor' : 'none'} />
          </Button>
        )}
      </div>

      {progress.total > 0 && progress.done === progress.total && (
        <span className="sello" aria-hidden>
          ¡Listo!
        </span>
      )}

      {/* Contenido: Markdown renderizado con fade al llegar a la altura máxima */}
      <button
        type="button"
        className="card-open absolute inset-0 rounded-xl opacity-0 pointer-events-none"
        onClick={(e) => {
          e.stopPropagation();
          open();
        }}
        disabled={trashed}
      >
        Abrir nota {note.title || 'sin título'}
      </button>
      {note.body.trim() ? (
        <div
          ref={contentRef}
          className={cn('prose prose-card max-w-none px-4 overflow-hidden break-words', note.title ? 'pt-1' : 'pt-4 pr-10', overflowing && 'note-fade')}
          style={{ maxHeight: `${maxHeight}px` }}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        !note.title && <p className="px-4 pt-4 text-sm text-muted-foreground italic">Nota vacía</p>
      )}

      {/* Pie: etiquetas, progreso de checklist y fecha; en desktop la fecha cede su lugar a las acciones al pasar */}
      <div className="mt-auto flex flex-wrap items-center gap-1.5 px-4 pt-3 pb-3 text-xs text-muted-foreground">
        {(note.tags ?? []).slice(0, 4).map((tag) => (
          <button
            key={tag}
            type="button"
            className="rounded-full bg-foreground/[0.06] px-2.5 py-1 font-medium text-foreground/80 hover:bg-foreground/10 pointer-coarse:py-1.5"
            onClick={(e) => {
              e.stopPropagation();
              setActiveTag(tag);
            }}
          >
            #{tag}
          </button>
        ))}
        {progress.total > 0 && (
          <span className="tabular-nums" aria-label={`${progress.done} de ${progress.total} tareas hechas`}>
            {progress.done}/{progress.total}
          </span>
        )}
        {note.archived && !trashed && <span>Archivada</span>}
        <span
          className={cn(
            'ml-auto tabular-nums',
            !trashed && (toolbarVisible ? 'pointer-fine:hidden' : 'pointer-fine:group-hover:hidden pointer-fine:group-focus-within:hidden'),
          )}
        >
          {trashed ? `Se borra en ${daysLeftInTrash(note)} d` : updated}
        </span>

        {!trashed && (
          <div
            className={cn(
              'pointer-fine:ml-auto -my-1.5 -mr-2 items-center gap-0.5',
              toolbarVisible
                ? 'flex'
                : 'flex pointer-fine:hidden pointer-fine:group-hover:flex pointer-fine:group-focus-within:flex',
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <Popover open={paletteOpen} onOpenChange={setPaletteOpen}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon-sm" className="touch-44" aria-label="Cambiar color" title="Color">
                  <Palette className="size-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-3" align="end" onClick={(e) => e.stopPropagation()}>
                <ColorPicker
                  value={color}
                  onChange={(c) => {
                    patchNote(note.id, { color: c });
                    setPaletteOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>
            <Button
              variant="ghost"
              size="icon-sm"
              className="pointer-coarse:hidden"
              aria-label={note.archived ? 'Desarchivar' : 'Archivar'}
              title={note.archived ? 'Desarchivar' : 'Archivar'}
              onClick={() => actions.archive(note)}
            >
              {note.archived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="pointer-coarse:hidden"
              aria-label="Mandar a la papelera"
              title="Papelera"
              onClick={() => actions.trash(note)}
            >
              <Trash2 className="size-4" />
            </Button>
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" className="touch-44" aria-label="Más acciones" title="Más">
                  <MoreVertical className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-52" onClick={(e) => e.stopPropagation()}>
                <DropdownMenuItem className="pointer-fine:hidden" onSelect={() => patchNote(note.id, { pinned: !note.pinned })}>
                  <Pin /> {note.pinned ? 'Desfijar' : 'Fijar'}
                </DropdownMenuItem>
                <DropdownMenuItem className="pointer-fine:hidden" onSelect={() => actions.archive(note)}>
                  {note.archived ? <ArchiveRestore /> : <Archive />} {note.archived ? 'Desarchivar' : 'Archivar'}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => actions.duplicate(note)}>
                  <CopyPlus /> Duplicar
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => actions.copyMarkdown(note)}>
                  <Copy /> Copiar Markdown
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => actions.trash(note)}>
                  <Trash2 /> Mandar a la papelera
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {trashed && (
        <div className="flex items-center gap-0.5 px-2 pb-2" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="sm" className="touch-44 text-foreground/80" onClick={() => actions.restore(note)}>
            <RotateCcw className="size-4" />
            Restaurar
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="touch-44 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => onDeleteForever?.(note)}
          >
            <Trash2 className="size-4" />
            Borrar para siempre
          </Button>
        </div>
      )}
    </article>
  );
}

export const NoteCard = memo(NoteCardImpl);
