'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { LayoutGrid, List, Moon, Palette, Plus, Search, Settings as SettingsIcon, Sun, SunMoon, Trash2, X } from 'lucide-react';
import { useNotesStore } from '@/lib/store';
import { filterNotes } from '@/lib/notes';
import { countTags } from '@/lib/tags';
import { NOTE_COLOR_LABELS, type Note, type NoteView } from '@/lib/types';
import { NoteCard } from '@/components/NoteCard';
import { NoteEditor } from '@/components/NoteEditor';
import { SearchModal } from '@/components/SearchModal';
import { QuickCapture } from '@/components/QuickCapture';
import { Sidebar } from '@/components/Sidebar';
import { Isotipo } from '@/components/Isotipo';
import { ShortcutsDialog } from '@/components/ShortcutsDialog';
import { ColorPicker } from '@/components/ColorPicker';
import { useNoteLinks } from '@/components/useNoteLinks';
import { useNoteActions } from '@/components/useNoteActions';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';

const VIEW_TITLES: Record<NoteView, string> = { notes: 'Notas', archive: 'Archivo', trash: 'Papelera' };

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || Boolean(el.closest('.cm-editor'));
}

export default function Home() {
  const notes = useNotesStore((s) => s.notes);
  const settings = useNotesStore((s) => s.settings);
  const isLoading = useNotesStore((s) => s.isLoading);
  const view = useNotesStore((s) => s.view);
  const activeTag = useNotesStore((s) => s.activeTag);
  const activeColor = useNotesStore((s) => s.activeColor);
  const editor = useNotesStore((s) => s.editor);
  const loadNotes = useNotesStore((s) => s.loadNotes);
  const loadSettings = useNotesStore((s) => s.loadSettings);
  const setSearchOpen = useNotesStore((s) => s.setSearchOpen);
  const updateSettings = useNotesStore((s) => s.updateSettings);
  const setActiveTag = useNotesStore((s) => s.setActiveTag);
  const setActiveColor = useNotesStore((s) => s.setActiveColor);
  const openEditor = useNotesStore((s) => s.openEditor);
  const emptyTrash = useNotesStore((s) => s.emptyTrash);
  const { wikilinkExists, openWikilink } = useNoteLinks();
  const actions = useNoteActions();

  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [toDelete, setToDelete] = useState<Note | null>(null);
  // El cartel se "enciende" una sola vez por sesión (ver DESIGN.md › Neón)
  const wordmarkDRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    try {
      if (!sessionStorage.getItem('neon-lit')) {
        sessionStorage.setItem('neon-lit', '1');
        wordmarkDRef.current?.setAttribute('data-ignite', 'true');
      }
    } catch {
      /* sin storage: el cartel queda encendido sin animación */
    }
  }, []);

  useEffect(() => {
    loadNotes();
    loadSettings();
    // Atajo "Nota nueva" del manifest PWA
    const params = new URLSearchParams(window.location.search);
    if (params.has('nueva')) {
      openEditor(null);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [loadNotes, loadSettings, openEditor]);

  // Atajos globales estilo Keep
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      const state = useNotesStore.getState();
      if (state.editor.open || state.isSearchOpen || document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (e.key === 'c') {
        e.preventDefault();
        if (state.view !== 'notes') state.setView('notes');
        requestAnimationFrame(() => document.getElementById('quick-capture')?.focus());
      } else if (e.key === 'n') {
        e.preventDefault();
        openEditor(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setSearchOpen, openEditor]);

  const live = useMemo(() => notes.filter((n) => !n.deletedAt), [notes]);
  const tags = useMemo(() => countTags(live), [live]);
  const counts = useMemo<Record<NoteView, number>>(
    () => ({
      notes: live.filter((n) => !n.archived).length,
      archive: live.filter((n) => n.archived).length,
      trash: notes.length - live.length,
    }),
    [notes, live],
  );
  const visible = useMemo(
    () => filterNotes(notes, { view, tag: activeTag, color: activeColor }),
    [notes, view, activeTag, activeColor],
  );
  const pinned = view === 'trash' ? [] : visible.filter((n) => n.pinned);
  const others = view === 'trash' ? visible : visible.filter((n) => !n.pinned);

  const cycleTheme = () => {
    const next = { light: 'dark', dark: 'system', system: 'light' } as const;
    updateSettings({ theme: next[settings.theme] });
  };
  const themeLabel = { light: 'claro', dark: 'oscuro', system: 'del sistema' }[settings.theme];

  const openNote = (note: Note) => openEditor(note.id);
  const layoutClass =
    settings.viewMode === 'grid'
      ? 'columns-1 sm:columns-2 lg:columns-3 2xl:columns-4 gap-4'
      : 'mx-auto max-w-2xl';

  const renderCards = (list: Note[]) => (
    <div className={layoutClass}>
      {list.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          maxHeight={settings.maxNoteHeight}
          wikilinkExists={wikilinkExists}
          onOpenWikilink={openWikilink}
          onOpen={openNote}
          onDeleteForever={setToDelete}
        />
      ))}
    </div>
  );

  const heading = activeTag ? `#${activeTag}` : VIEW_TITLES[view];

  return (
    <div className="min-h-dvh bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/95 supports-[backdrop-filter]:backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-2.5 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="MinguitoD, inicio">
            <Isotipo className="size-9" />
            <span className="hidden sm:block font-serif text-[1.45rem] font-bold tracking-[-0.02em] leading-none">
              Minguito<span ref={wordmarkDRef} className="wordmark-d">D</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="search-trigger mx-auto flex h-11 w-full max-w-xl items-center gap-3 rounded-xl bg-muted px-3.5 text-left text-sm text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="size-4 shrink-0" />
            <span className="flex-1 truncate">Buscar en tus papelitos</span>
            <kbd className="hidden sm:inline rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[0.7rem] text-muted-foreground">
              /
            </kbd>
          </button>

          <div className="flex shrink-0 items-center gap-1">
            <ToggleGroup
              type="single"
              value={settings.viewMode}
              onValueChange={(value) => value && updateSettings({ viewMode: value as 'grid' | 'list' })}
              className="hidden md:flex"
            >
              <ToggleGroupItem value="grid" aria-label="Vista en grilla" title="Grilla">
                <LayoutGrid className="size-4" />
              </ToggleGroupItem>
              <ToggleGroupItem value="list" aria-label="Vista en lista" title="Lista">
                <List className="size-4" />
              </ToggleGroupItem>
            </ToggleGroup>
            <span aria-hidden className="mx-1 hidden h-5 w-px bg-border md:block" />
            <Button variant="ghost" size="icon" className="touch-44" onClick={cycleTheme} aria-label={`Tema ${themeLabel}. Cambiar tema`} title={`Tema ${themeLabel}`}>
              {settings.theme === 'light' && <Sun className="size-[18px]" />}
              {settings.theme === 'dark' && <Moon className="size-[18px]" />}
              {settings.theme === 'system' && <SunMoon className="size-[18px]" />}
            </Button>
            <Button variant="ghost" size="icon" className="touch-44" asChild>
              <Link href="/settings" aria-label="Configuración" title="Configuración">
                <SettingsIcon className="size-[18px]" />
              </Link>
            </Button>
          </div>
        </div>
        <div className="bufanda" aria-hidden />
      </header>

      <div className="mx-auto flex max-w-[1600px] gap-6 px-4 sm:px-6">
        {/* Barra lateral (desktop) */}
        <aside className="hidden md:block w-56 shrink-0 pt-6">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto custom-scrollbar pb-6">
            <Sidebar tags={tags} counts={counts} />
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-28 pt-4 md:pt-6">
          {/* Navegación (mobile) */}
          <Sidebar tags={tags} counts={counts} orientation="horizontal" className="md:hidden mb-4" />

          {view === 'notes' && !isLoading && (
            <div className="mb-8">
              <QuickCapture activeTag={activeTag} className={settings.viewMode === 'grid' ? 'md:mx-0' : undefined} />
            </div>
          )}

          {/* Encabezado de la vista + filtros */}
          <div className="mb-4 flex min-h-9 flex-wrap items-center gap-2">
            <h1 className="font-serif text-[1.6rem] leading-tight font-semibold tracking-[-0.02em]">{heading}</h1>
            {activeTag && (
              <Button variant="ghost" size="icon-sm" aria-label="Quitar filtro de etiqueta" title="Quitar filtro" onClick={() => setActiveTag(null)}>
                <X className="size-4" />
              </Button>
            )}
            <div className="ml-auto flex items-center gap-1">
              {view !== 'trash' && (visible.length > 0 || activeColor) && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant={activeColor ? 'secondary' : 'ghost'} size="sm" aria-label="Filtrar por color">
                      {activeColor ? (
                        <span className="size-3.5 rounded-full border border-foreground/20" style={{ backgroundColor: `var(--note-${activeColor})` }} />
                      ) : (
                        <Palette className="size-4" />
                      )}
                      {activeColor ? NOTE_COLOR_LABELS[activeColor] : 'Color'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-3" align="end">
                    <ColorPicker value={activeColor} onChange={(c) => setActiveColor(c === activeColor ? null : c)} />
                    {activeColor && (
                      <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setActiveColor(null)}>
                        Todos los colores
                      </Button>
                    )}
                  </PopoverContent>
                </Popover>
              )}
              {view === 'trash' && counts.trash > 0 && (
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => setConfirmEmpty(true)}>
                  <Trash2 className="size-4" />
                  Vaciar papelera
                </Button>
              )}
            </div>
          </div>
          {view === 'trash' && (
            <p className="mb-6 text-sm text-muted-foreground">Las notas de la papelera se borran solas después de 7 días.</p>
          )}

          {isLoading ? (
            <div className={layoutClass} aria-busy="true" aria-label="Cargando notas">
              {[120, 180, 90, 150, 110, 170].map((h, i) => (
                <div key={i} className="mb-4 break-inside-avoid rounded-xl bg-muted animate-pulse" style={{ height: h }} />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <EmptyState view={view} filtered={Boolean(activeTag || activeColor)} />
          ) : (
            <div className={settings.viewMode === 'list' ? 'mx-auto max-w-2xl' : undefined}>
              {pinned.length > 0 && (
                <section className="mb-8" aria-labelledby="fijadas">
                  <h2 id="fijadas" className="mb-3 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Fijadas
                  </h2>
                  {renderCards(pinned)}
                </section>
              )}
              {others.length > 0 && (
                <section aria-labelledby="otras">
                  {pinned.length > 0 ? (
                    <h2 id="otras" className="mb-3 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      Otras
                    </h2>
                  ) : (
                    <h2 id="otras" className="sr-only">
                      Todas las notas
                    </h2>
                  )}
                  {renderCards(others)}
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Nota nueva (mobile) */}
      {view === 'notes' && (
        <Button
          size="lg"
          className="md:hidden fixed bottom-5 right-5 z-20 h-14 rounded-2xl px-5 shadow-[var(--shadow-lift)]"
          onClick={() => openEditor(null, activeTag ? { body: `\n\n#${activeTag}` } : undefined)}
        >
          <Plus className="size-5" />
          Nota
        </Button>
      )}

      {editor.open && <NoteEditor key={editor.session} editor={editor} />}
      <SearchModal />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />

      <AlertDialog open={confirmEmpty} onOpenChange={setConfirmEmpty}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Vaciar la papelera?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borran para siempre {counts.trash} {counts.trash === 1 ? 'nota' : 'notas'}. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => emptyTrash()}>
              Vaciar papelera
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Borrar para siempre?</AlertDialogTitle>
            <AlertDialogDescription>
              “{toDelete?.title || 'Sin título'}” se borra de este navegador. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => toDelete && actions.deleteForever(toDelete)}>
              Borrar para siempre
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EmptyState({ view, filtered }: { view: NoteView; filtered: boolean }) {
  if (filtered) {
    return <p className="py-16 text-center text-muted-foreground">Ningún papelito coincide con el filtro.</p>;
  }
  if (view === 'archive') {
    return <p className="py-16 text-center text-muted-foreground">Las notas que archives quedan acá, fuera del camino.</p>;
  }
  if (view === 'trash') {
    return <p className="py-16 text-center text-muted-foreground">La papelera está vacía.</p>;
  }
  return (
    <div className="flex flex-col items-center py-14 text-center">
      <div className="relative mb-6">
        <div
          className={cn(
            'globo-cartel mx-auto max-w-xs rounded-2xl bg-card px-5 py-3 font-serif text-lg font-semibold text-foreground',
            'border border-border shadow-[var(--shadow-lift)]',
            "after:absolute after:left-10 after:-bottom-[9px] after:size-4 after:rotate-45 after:bg-card after:border-b after:border-r after:border-border after:content-['']",
          )}
        >
          ¡Anotalo en un papelito, que después se olvida!
        </div>
      </div>
      <Isotipo className="size-28" />
      <p className="mt-4 max-w-sm text-muted-foreground">
        Escribí arriba
        <span className="pointer-coarse:hidden">
          {' '}o apretá <kbd className="rounded border border-border bg-muted px-1 font-mono text-xs">c</kbd>
        </span>
        . Usá{' '}
        <code className="font-mono text-sm">#etiquetas</code>, <code className="font-mono text-sm">- [ ]</code> para checklists y{' '}
        <code className="font-mono text-sm">[[otra nota]]</code> para enlazar.
      </p>
    </div>
  );
}
