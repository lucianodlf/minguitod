'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Decoration,
  EditorView,
  MatchDecorator,
  ViewPlugin,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  placeholder,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { defaultKeymap, history, historyKeymap, indentLess, indentMore, undo, redo } from '@codemirror/commands';
import { syntaxHighlighting, HighlightStyle, bracketMatching } from '@codemirror/language';
import { autocompletion, acceptCompletion, closeCompletion, completionKeymap, completionStatus } from '@codemirror/autocomplete';
import { tags as t } from '@lezer/highlight';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CopyPlus,
  Eye,
  Link2,
  ListChecks,
  MoreVertical,
  Palette,
  Pencil,
  Pin,
  Redo2,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { Note, NoteColor } from '@/lib/types';
import { useNotesStore, type EditorState as EditorUiState } from '@/lib/store';
import { renderMarkdown } from '@/lib/markdown';
import { getBacklinks } from '@/lib/links';
import { createNote, noteColor } from '@/lib/notes';
import { extractTags } from '@/lib/tags';
import { toChecklist, toggleTaskAtLine } from '@/lib/tasks';
import { countTags } from '@/lib/tags';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Toggle } from '@/components/ui/toggle';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ColorPicker } from '@/components/ColorPicker';
import { handleMarkdownClick } from '@/components/markdown-interactions';
import { useNoteActions } from '@/components/useNoteActions';
import { useNoteLinks } from '@/components/useNoteLinks';
import { slashSource, tagSource, wikilinkSource } from '@/components/editor/completions';
import { cn } from '@/lib/utils';

// Resaltado Markdown en la paleta "Papelitos": tinta, rojo cartel, sepia y ocre (contraste AA).
const lightHighlight = HighlightStyle.define([
  { tag: t.heading1, color: '#1f1b16', fontWeight: '700', fontSize: '1.15em' },
  { tag: t.heading2, color: '#1f1b16', fontWeight: '700', fontSize: '1.08em' },
  { tag: [t.heading3, t.heading4, t.heading5, t.heading6], color: '#1f1b16', fontWeight: '650' },
  { tag: t.strong, color: '#1f1b16', fontWeight: '700' },
  { tag: t.emphasis, color: '#4a3f35', fontStyle: 'italic' },
  { tag: t.strikethrough, color: '#665a4e', textDecoration: 'line-through' },
  { tag: [t.link, t.url], color: '#9a2419' },
  { tag: t.monospace, color: '#7a4a12' },
  { tag: [t.processingInstruction, t.meta, t.punctuation, t.contentSeparator], color: '#8c7f70' },
  { tag: t.quote, color: '#665a4e', fontStyle: 'italic' },
  { tag: [t.keyword, t.atom, t.bool], color: '#9a2419' },
  { tag: [t.string, t.regexp], color: '#4f6b3a' },
  { tag: t.number, color: '#8a5a12' },
  { tag: t.comment, color: '#8c7f70', fontStyle: 'italic' },
]);

const darkHighlight = HighlightStyle.define([
  { tag: t.heading1, color: '#fff7e8', fontWeight: '700', fontSize: '1.15em' },
  { tag: t.heading2, color: '#fff7e8', fontWeight: '700', fontSize: '1.08em' },
  { tag: [t.heading3, t.heading4, t.heading5, t.heading6], color: '#fff7e8', fontWeight: '650' },
  { tag: t.strong, color: '#fff7e8', fontWeight: '700' },
  { tag: t.emphasis, color: '#d9cfbd', fontStyle: 'italic' },
  { tag: t.strikethrough, color: '#ab9f8d', textDecoration: 'line-through' },
  { tag: [t.link, t.url], color: '#f08376' },
  { tag: t.monospace, color: '#e3b866' },
  { tag: [t.processingInstruction, t.meta, t.punctuation, t.contentSeparator], color: '#8f8371' },
  { tag: t.quote, color: '#ab9f8d', fontStyle: 'italic' },
  { tag: [t.keyword, t.atom, t.bool], color: '#f08376' },
  { tag: [t.string, t.regexp], color: '#b5c98f' },
  { tag: t.number, color: '#e3b866' },
  { tag: t.comment, color: '#8f8371', fontStyle: 'italic' },
]);

const baseTheme = EditorView.theme({
  '&': { height: '100%', backgroundColor: 'transparent' },
  '.cm-scroller': { overflow: 'auto' },
  '.cm-content': { padding: '0.25rem 0 2rem', caretColor: 'var(--editor-cursor)' },
  '.cm-line': { padding: '0 0.25rem' },
  '.cm-gutters': { backgroundColor: 'transparent', border: 'none' },
  '.cm-activeLine': { backgroundColor: 'transparent' },
  '.cm-placeholder': { color: 'var(--muted-foreground)' },
});

// #etiquetas en la fuente con el mismo rojo que en la vista previa
const tagMatcher = new MatchDecorator({
  regexp: /(?<=^|[\s(])#[\p{L}\p{N}_\-/]*\p{L}[\p{L}\p{N}_\-/]*/gu,
  decoration: Decoration.mark({ class: 'cm-md-tag' }),
});

const tagHighlight = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = tagMatcher.createDeco(view);
    }
    update(update: ViewUpdate) {
      this.decorations = tagMatcher.updateDeco(update, this.decorations);
    }
  },
  { decorations: (v) => v.decorations },
);

const LIST_LINE = /^\s*(?:[-*+]|\d+[.)])\s/;

type Snapshot = Pick<Note, 'title' | 'body' | 'color' | 'pinned' | 'archived'>;

function sameSnapshot(a: Snapshot, b: Snapshot): boolean {
  return (
    a.title === b.title &&
    a.body === b.body &&
    (a.color ?? 'servilleta') === (b.color ?? 'servilleta') &&
    Boolean(a.pinned) === Boolean(b.pinned) &&
    Boolean(a.archived) === Boolean(b.archived)
  );
}

interface NoteEditorProps {
  editor: Extract<EditorUiState, { open: true }>;
}

export function NoteEditor({ editor }: NoteEditorProps) {
  const initialNote = useNotesStore((s) => (editor.noteId ? s.notes.find((n) => n.id === editor.noteId) : undefined));
  const addNote = useNotesStore((s) => s.addNote);
  const updateNote = useNotesStore((s) => s.updateNote);
  const closeEditor = useNotesStore((s) => s.closeEditor);
  const setActiveTag = useNotesStore((s) => s.setActiveTag);
  const allNotes = useNotesStore((s) => s.notes);
  const resolvedTheme = useNotesStore((s) => s.resolvedTheme);
  const showLineNumbers = useNotesStore((s) => s.settings.lineNumbers);
  const actions = useNoteActions();
  const { wikilinkExists, openWikilink } = useNoteLinks();

  const draft = editor.noteId === null ? editor.draft : undefined;
  const [noteId] = useState(() => initialNote?.id ?? createNote().id);
  const [title, setTitle] = useState(initialNote?.title ?? draft?.title ?? '');
  const [body, setBody] = useState(initialNote?.body ?? draft?.body ?? '');
  const [color, setColor] = useState<NoteColor>(initialNote ? noteColor(initialNote) : (draft?.color ?? 'servilleta'));
  const [pinned, setPinned] = useState(Boolean(initialNote?.pinned));
  const [archived, setArchived] = useState(Boolean(initialNote?.archived));
  const [isPreview, setIsPreview] = useState(false);
  const [editorNode, setEditorNode] = useState<HTMLDivElement | null>(null);

  const viewRef = useRef<EditorView | null>(null);
  const existsRef = useRef(Boolean(initialNote));
  const createdAtRef = useRef<Date>(initialNote?.createdAt ?? new Date());
  const savedRef = useRef<Snapshot>(
    initialNote ?? { title: '', body: '', color: 'servilleta', pinned: false, archived: false },
  );
  const titleRef = useRef<HTMLInputElement>(null);

  // Datos para el autocompletado, leídos en vivo desde el store
  const completionData = useMemo(
    () => ({
      notes: () => useNotesStore.getState().notes.filter((n) => !n.deletedAt && n.id !== noteId),
      tags: () => countTags(useNotesStore.getState().notes.filter((n) => !n.deletedAt)).map((x) => x.tag),
    }),
    [noteId],
  );

  const current: Snapshot = useMemo(
    () => ({ title, body, color, pinned, archived }),
    [title, body, color, pinned, archived],
  );

  // Guardado: solo si cambió algo (abrir y cerrar no reordena las notas)
  const save = useCallback(async () => {
    if (sameSnapshot(current, savedRef.current)) return;
    if (!existsRef.current && !current.title.trim() && !current.body.trim()) return;
    const latest = useNotesStore.getState().notes.find((n) => n.id === noteId);
    const note: Note = {
      ...(latest ?? {}),
      id: noteId,
      title: current.title.trim(),
      body: current.body,
      color: current.color,
      pinned: current.pinned,
      archived: current.archived,
      createdAt: createdAtRef.current,
      updatedAt: new Date(),
      deletedAt: latest?.deletedAt ?? null,
    };
    savedRef.current = current;
    if (existsRef.current) await updateNote(note);
    else {
      existsRef.current = true;
      await addNote(note);
    }
  }, [current, noteId, updateNote, addNote]);

  // Autosave con debounce de 800 ms
  useEffect(() => {
    const timeout = setTimeout(save, 800);
    return () => clearTimeout(timeout);
  }, [save]);

  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const handleClose = useCallback(() => {
    void saveRef.current();
    closeEditor();
  }, [closeEditor]);

  // Nota nueva: foco en el título; nota existente: foco en el cuerpo
  useEffect(() => {
    if (!initialNote && !draft?.title) titleRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // CodeMirror
  useEffect(() => {
    if (!editorNode || isPreview) return;

    const state = EditorState.create({
      doc: body,
      extensions: [
        ...(showLineNumbers ? [lineNumbers(), highlightActiveLineGutter()] : []),
        highlightActiveLine(),
        history(),
        bracketMatching(),
        EditorView.lineWrapping,
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        tagHighlight,
        syntaxHighlighting(resolvedTheme === 'dark' ? darkHighlight : lightHighlight, { fallback: true }),
        autocompletion({
          override: [wikilinkSource(completionData), tagSource(completionData), slashSource()],
          icons: false,
        }),
        placeholder('Escribí en Markdown… / para comandos, [[ para enlazar, # para etiquetas'),
        Prec.highest(
          keymap.of([
            {
              key: 'Tab',
              run: (view) => {
                if (completionStatus(view.state) === 'active') return acceptCompletion(view);
                // Solo indenta ítems de lista; en el resto Tab sale del editor (sin trampa de foco)
                const line = view.state.doc.lineAt(view.state.selection.main.head);
                return LIST_LINE.test(line.text) ? indentMore(view) : false;
              },
              shift: (view) => {
                const line = view.state.doc.lineAt(view.state.selection.main.head);
                return LIST_LINE.test(line.text) ? indentLess(view) : false;
              },
            },
            {
              key: 'Mod-Enter',
              run: () => {
                handleClose();
                return true;
              },
            },
          ]),
        ),
        keymap.of([...completionKeymap, ...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) setBody(update.state.doc.toString());
        }),
        baseTheme,
        EditorView.theme({}, { dark: resolvedTheme === 'dark' }),
      ],
    });

    const view = new EditorView({ state, parent: editorNode });
    viewRef.current = view;
    if (initialNote || draft?.title) view.focus();

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // El documento inicial se toma al montar; los cambios posteriores vienen del propio editor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorNode, isPreview, resolvedTheme, showLineNumbers, completionData]);

  // Atajos globales del editor
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setIsPreview((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const liveNotes = useMemo(() => allNotes.filter((n) => !n.deletedAt), [allNotes]);
  const backlinks = useMemo(() => getBacklinks(liveNotes, { id: noteId, title }), [liveNotes, noteId, title]);
  const noteTags = useMemo(() => extractTags(body), [body]);
  const previewHtml = useMemo(() => (isPreview ? renderMarkdown(body, { wikilinkExists }) : ''), [isPreview, body, wikilinkExists]);

  const goToNote = (open: () => void) => {
    void saveRef.current();
    open();
  };

  const persisted = allNotes.some((n) => n.id === noteId);
  const latestNote = (): Note | undefined => useNotesStore.getState().notes.find((n) => n.id === noteId);

  const handleArchive = async () => {
    await saveRef.current();
    const note = latestNote();
    if (note) {
      closeEditor();
      await actions.archive(note);
    } else {
      setArchived((v) => !v);
    }
  };

  const handleTrash = async () => {
    await saveRef.current();
    const note = latestNote();
    closeEditor();
    if (note) await actions.trash(note);
  };

  const handleDuplicate = async () => {
    await saveRef.current();
    const note = latestNote();
    if (note) {
      const copy = await actions.duplicate(note);
      if (copy) useNotesStore.getState().openEditor(copy.id);
    }
  };

  const toggleChecklist = () => {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const start = view.state.doc.lineAt(from).from;
    const end = view.state.doc.lineAt(to).to;
    const text = view.state.sliceDoc(start, end) || '';
    view.dispatch({ changes: { from: start, to: end, insert: toChecklist(text || ' ') } });
    view.focus();
  };

  const updatedLabel = initialNote
    ? new Date(initialNote.updatedAt).toLocaleString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <Dialog open onOpenChange={(open) => !open && handleClose()}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        onEscapeKeyDown={(e) => {
          const view = viewRef.current;
          if (view && completionStatus(view.state) !== null) {
            e.preventDefault();
            closeCompletion(view);
          }
        }}
        className={cn(
          'flex flex-col gap-0 p-0 overflow-hidden border-border',
          'max-w-none w-full h-dvh rounded-none top-0 left-0 translate-x-0 translate-y-0',
          'sm:max-w-3xl! sm:h-auto sm:min-h-[min(50dvh,440px)] sm:max-h-[min(88dvh,860px)] sm:rounded-2xl sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2',
        )}
        style={{ backgroundColor: `var(--note-${color})` }}
      >
        <DialogTitle className="sr-only">{title || 'Nota sin título'}</DialogTitle>
        <DialogDescription className="sr-only">Editor de nota en Markdown</DialogDescription>

        {/* Título */}
        <div className="flex items-center gap-1 px-3 pt-3 sm:px-6 sm:pt-5">
          <Button variant="ghost" size="icon" className="sm:hidden -ml-1" onClick={handleClose} aria-label="Volver">
            <ArrowLeft className="size-5" />
          </Button>
          <input
            ref={titleRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey && !isPreview)) {
                e.preventDefault();
                viewRef.current?.focus();
              }
            }}
            placeholder="Título"
            aria-label="Título de la nota"
            className="flex-1 min-w-0 bg-transparent border-none outline-none font-serif text-2xl font-semibold tracking-[-0.02em] text-foreground placeholder:text-muted-foreground"
          />
          <Toggle
            pressed={pinned}
            onPressedChange={setPinned}
            aria-label={pinned ? 'Desfijar nota' : 'Fijar nota'}
            title={pinned ? 'Desfijar' : 'Fijar'}
            className="shrink-0 data-[state=on]:bg-transparent data-[state=on]:text-brand hover:data-[state=on]:bg-foreground/5"
          >
            <Pin className="size-5" fill={pinned ? 'currentColor' : 'none'} />
          </Toggle>
        </div>

        {/* Cuerpo */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 py-2 sm:px-6">
          {isPreview ? (
            <div
              className="h-full overflow-auto custom-scrollbar prose prose-sm sm:prose-base max-w-none pb-8"
              onClick={(e) =>
                handleMarkdownClick(e, {
                  onToggleTask: (line) => setBody((b) => toggleTaskAtLine(b, line)),
                  onTag: (tag) => {
                    handleClose();
                    setActiveTag(tag);
                  },
                  onWikilink: (target) => goToNote(() => openWikilink(target)),
                })
              }
              dangerouslySetInnerHTML={{
                __html: body.trim() ? previewHtml : '<p class="text-muted-foreground">Sin contenido todavía.</p>',
              }}
            />
          ) : (
            <div ref={setEditorNode} className="h-full" />
          )}
        </div>

        {/* Etiquetas y backlinks */}
        {((isPreview && noteTags.length > 0) || backlinks.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5 px-3 sm:px-6 pb-2 text-xs text-muted-foreground">
            {isPreview && noteTags.map((tag) => (
              <span key={tag} className="rounded-full bg-foreground/[0.06] px-2 py-0.5 font-medium text-foreground/80">
                #{tag}
              </span>
            ))}
            {backlinks.length > 0 && (
              <span className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
                <Link2 className="size-3.5" aria-hidden />
                <span>Enlazada desde</span>
                {backlinks.slice(0, 5).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className="font-medium text-brand underline underline-offset-2 hover:no-underline"
                    onClick={() => goToNote(() => useNotesStore.getState().openEditor(n.id))}
                  >
                    {n.title || 'Sin título'}
                  </button>
                ))}
                {backlinks.length > 5 && <span>+{backlinks.length - 5}</span>}
              </span>
            )}
          </div>
        )}

        {/* Barra inferior estilo Keep */}
        <div className="flex items-center gap-0.5 border-t border-foreground/10 px-2 py-2 sm:px-4">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Cambiar color" title="Color">
                <Palette className="size-[18px]" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-3" align="start" side="top">
              <ColorPicker value={color} onChange={setColor} />
            </PopoverContent>
          </Popover>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleChecklist}
            disabled={isPreview}
            aria-label="Convertir en checklist"
            title="Checklist"
          >
            <ListChecks className="size-[18px]" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleArchive}
            aria-label={archived ? 'Desarchivar' : 'Archivar'}
            title={archived ? 'Desarchivar' : 'Archivar'}
          >
            {archived ? <ArchiveRestore className="size-[18px]" /> : <Archive className="size-[18px]" />}
          </Button>
          <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Más acciones" title="Más">
                  <MoreVertical className="size-[18px]" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="top">
                <DropdownMenuItem disabled={isPreview} onSelect={() => viewRef.current && undo(viewRef.current)}>
                  <Undo2 /> Deshacer
                  <DropdownMenuShortcut>Ctrl+Z</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem disabled={isPreview} onSelect={() => viewRef.current && redo(viewRef.current)}>
                  <Redo2 /> Rehacer
                  <DropdownMenuShortcut>Ctrl+Y</DropdownMenuShortcut>
                </DropdownMenuItem>
                {persisted && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={handleDuplicate}>
                      <CopyPlus /> Duplicar
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onSelect={handleTrash}>
                      <Trash2 /> Mandar a la papelera
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

          <span className="ml-auto hidden sm:inline text-xs text-muted-foreground tabular-nums pr-2">
            {updatedLabel ? `Guardada ${updatedLabel}` : persisted ? 'Guardada' : 'Nota nueva'}
          </span>
          <Toggle
            pressed={isPreview}
            onPressedChange={setIsPreview}
            aria-label={isPreview ? 'Editar' : 'Vista previa'}
            title={`${isPreview ? 'Editar' : 'Vista previa'} (Ctrl+P)`}
            className="ml-auto sm:ml-0"
          >
            {isPreview ? <Pencil className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </Toggle>
          <Button variant="ghost" onClick={handleClose} className="font-semibold">
            Cerrar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
