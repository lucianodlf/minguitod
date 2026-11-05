'use client';

import { useEffect, useRef, useState } from 'react';
import { ListChecks, Maximize2, Palette, Pin } from 'lucide-react';
import type { NoteColor } from '@/lib/types';
import { useNotesStore } from '@/lib/store';
import { createNote } from '@/lib/notes';
import { toChecklist } from '@/lib/tasks';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Toggle } from '@/components/ui/toggle';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ColorPicker } from '@/components/ColorPicker';

interface QuickCaptureProps {
  /** Etiqueta activa: se agrega al cuerpo de la nota nueva. */
  activeTag?: string | null;
  className?: string;
}

/** "Tomar una nota…" inline, como Keep: se expande al enfocarlo y guarda al salir. */
export function QuickCapture({ activeTag, className }: QuickCaptureProps) {
  const addNote = useNotesStore((s) => s.addNote);
  const openEditor = useNotesStore((s) => s.openEditor);
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [color, setColor] = useState<NoteColor>('servilleta');
  const [pinned, setPinned] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const reset = () => {
    setTitle('');
    setBody('');
    setColor('servilleta');
    setPinned(false);
    setExpanded(false);
  };

  const withTag = (text: string) =>
    activeTag && !text.includes(`#${activeTag}`) ? `${text}${text ? '\n\n' : ''}#${activeTag}` : text;

  const commit = async () => {
    if (title.trim() || body.trim()) {
      await addNote(createNote({ title: title.trim(), body: withTag(body), color, pinned }));
    }
    reset();
  };

  // Cerrar (y guardar) al hacer click fuera, salvo que el click sea en el popover de color
  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target) || paletteOpen) return;
      if ((target as Element).closest?.('[data-slot="popover-content"]')) return;
      void commit();
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  });

  // Textarea autoajustable
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 360)}px`;
  }, [body, expanded]);

  const expandToEditor = () => {
    const draft = { title, body: withTag(body), color };
    reset();
    openEditor(null, draft);
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        'mx-auto w-full max-w-xl rounded-xl border border-border transition-shadow',
        expanded ? 'shadow-[var(--shadow-lift)] border-transparent' : 'hover:border-foreground/25',
        className,
      )}
      style={{ backgroundColor: `var(--note-${color})` }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
          e.preventDefault();
          e.stopPropagation();
          void commit();
          (document.activeElement as HTMLElement | null)?.blur();
        }
      }}
    >
      {expanded && (
        <div className="flex items-center gap-1 px-4 pt-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                bodyRef.current?.focus();
              }
            }}
            placeholder="Título"
            aria-label="Título de la nota nueva"
            className="flex-1 min-w-0 bg-transparent outline-none font-serif text-lg font-semibold tracking-[-0.01em] placeholder:text-muted-foreground"
          />
          <Toggle size="sm" pressed={pinned} onPressedChange={setPinned} aria-label="Fijar nota" title="Fijar">
            <Pin className="size-4" fill={pinned ? 'currentColor' : 'none'} />
          </Toggle>
        </div>
      )}
      <textarea
        ref={bodyRef}
        id="quick-capture"
        value={body}
        rows={1}
        onFocus={() => setExpanded(true)}
        onChange={(e) => setBody(e.target.value)}
        placeholder={expanded ? 'Anotá en Markdown…' : 'Anotá un papelito…'}
        aria-label="Nota nueva"
        className={cn(
          'block w-full resize-none bg-transparent px-4 outline-none placeholder:text-muted-foreground',
          expanded ? 'py-2 text-[0.95rem] leading-relaxed' : 'py-3.5 font-medium',
        )}
      />
      {expanded && (
        <div className="flex items-center gap-0.5 px-2 pb-2">
          <Popover open={paletteOpen} onOpenChange={setPaletteOpen}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Color" title="Color">
                <Palette className="size-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-3" align="start">
              <ColorPicker
                value={color}
                onChange={(c) => {
                  setColor(c);
                  setPaletteOpen(false);
                  bodyRef.current?.focus();
                }}
              />
            </PopoverContent>
          </Popover>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Convertir en checklist"
            title="Checklist"
            onClick={() => {
              setBody((b) => toChecklist(b || ' ').replace(/ $/, ''));
              bodyRef.current?.focus();
            }}
          >
            <ListChecks className="size-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Abrir en el editor" title="Editor completo" onClick={expandToEditor}>
            <Maximize2 className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" className="ml-auto font-semibold" onClick={() => void commit()}>
            Listo
          </Button>
        </div>
      )}
    </div>
  );
}
