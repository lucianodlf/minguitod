'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { EditorView } from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { defaultKeymap, history, historyKeymap, undo, redo } from '@codemirror/commands';
import { keymap as keymapFacet } from '@codemirror/view';
import { syntaxHighlighting, HighlightStyle, bracketMatching } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { lineNumbers, highlightActiveLineGutter, highlightActiveLine } from '@codemirror/view';
import { Undo2, Redo2, Eye, Pencil, Trash2, Pin, X } from 'lucide-react';
import type { Note } from '@/lib/types';
import { useNotesStore } from '@/lib/store';
import { renderMarkdown } from '@/lib/markdown';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Toggle } from '@/components/ui/toggle';
import { Separator } from '@/components/ui/separator';

interface NoteEditorProps {
  note: Note | null;
  onClose: () => void;
}

// Custom dark theme for CodeMirror — colores del fondo/gutter/cursor gobernados por globals.css vía --editor-*
const darkTheme = EditorView.theme({
  '.cm-content': {
    caretColor: '#60a5fa',
  },
}, { dark: true });

// Light theme for CodeMirror
const lightTheme = EditorView.theme({
  '.cm-content': {
    caretColor: '#2563eb',
  },
}, { dark: false });

// Syntax highlighting — dark mode (contraste WCAG AA)
const darkHighlightStyle = HighlightStyle.define([
  { tag: tags.heading1, color: '#93c5fd', fontWeight: '700', fontSize: '1.2em' },
  { tag: tags.heading2, color: '#6ee7b7', fontWeight: '700' },
  { tag: tags.heading3, color: '#a5b4fc', fontWeight: '600' },
  { tag: tags.heading, color: '#c4b5fd', fontWeight: '600' },
  { tag: tags.strong, color: '#fbbf24', fontWeight: '700' },
  { tag: tags.emphasis, color: '#f0abfc', fontStyle: 'italic' },
  { tag: tags.strikethrough, color: '#94a3b8', textDecoration: 'line-through' },
  { tag: tags.link, color: '#60a5fa', textDecoration: 'underline' },
  { tag: tags.url, color: '#34d399' },
  { tag: tags.monospace, color: '#fda4af', fontFamily: 'inherit' },
  { tag: tags.string, color: '#86efac' },
  { tag: tags.comment, color: '#64748b', fontStyle: 'italic' },
  { tag: tags.keyword, color: '#c084fc' },
  { tag: tags.operator, color: '#67e8f9' },
  { tag: tags.number, color: '#fb923c' },
  { tag: tags.punctuation, color: '#94a3b8' },
  { tag: tags.meta, color: '#94a3b8' },
  { tag: tags.atom, color: '#60a5fa' },
  { tag: tags.processingInstruction, color: '#94a3b8' },
]);

// Syntax highlighting — light mode (contraste WCAG AA)
const lightHighlightStyle = HighlightStyle.define([
  { tag: tags.heading1, color: '#1d4ed8', fontWeight: '700', fontSize: '1.2em' },
  { tag: tags.heading2, color: '#0f766e', fontWeight: '700' },
  { tag: tags.heading3, color: '#6d28d9', fontWeight: '600' },
  { tag: tags.heading, color: '#7c3aed', fontWeight: '600' },
  { tag: tags.strong, color: '#92400e', fontWeight: '700' },
  { tag: tags.emphasis, color: '#9d174d', fontStyle: 'italic' },
  { tag: tags.strikethrough, color: '#6b7280', textDecoration: 'line-through' },
  { tag: tags.link, color: '#1d4ed8', textDecoration: 'underline' },
  { tag: tags.url, color: '#0f766e' },
  { tag: tags.monospace, color: '#be185d', fontFamily: 'inherit' },
  { tag: tags.string, color: '#15803d' },
  { tag: tags.comment, color: '#9ca3af', fontStyle: 'italic' },
  { tag: tags.keyword, color: '#7c3aed' },
  { tag: tags.operator, color: '#0369a1' },
  { tag: tags.number, color: '#c2410c' },
  { tag: tags.punctuation, color: '#6b7280' },
  { tag: tags.meta, color: '#9ca3af' },
  { tag: tags.atom, color: '#1d4ed8' },
  { tag: tags.processingInstruction, color: '#9ca3af' },
]);

export function NoteEditor({ note, onClose }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title || '');
  const [body, setBody] = useState(note?.body || '');
  const [isPreview, setIsPreview] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isPinned, setIsPinned] = useState(note?.pinned || false);
  const [noteId] = useState(note?.id || crypto.randomUUID());
  const [editorNode, setEditorNode] = useState<HTMLDivElement | null>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const hasBeenSavedRef = useRef(false);

  const updateNote = useNotesStore((state) => state.updateNote);
  const addNote = useNotesStore((state) => state.addNote);
  const removeNote = useNotesStore((state) => state.removeNote);
  const settings = useNotesStore((state) => state.settings);
  const isDarkMode = settings.theme === 'dark';

  // Autosave with debounce
  const saveNote = useCallback(() => {
    const noteData: Note = {
      id: noteId,
      title: title.trim() || 'Sin título',
      body,
      createdAt: note?.createdAt || new Date(),
      updatedAt: new Date(),
      pinned: isPinned,
    };

    if (note || hasBeenSavedRef.current) {
      updateNote(noteData);
    } else {
      addNote(noteData);
      hasBeenSavedRef.current = true;
    }
  }, [title, body, noteId, note, isPinned, updateNote, addNote]);

  // Debounced autosave
  useEffect(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      if (title || body) {
        saveNote();
      }
    }, 800);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [title, body, isPinned, saveNote]);

  // Focus title input on mount
  useEffect(() => {
    if (!note && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [note]);

  // Initialize CodeMirror
  useEffect(() => {
    if (!editorNode || editorViewRef.current || isPreview) return;

    const startState = EditorState.create({
      doc: body,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        bracketMatching(),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        syntaxHighlighting(isDarkMode ? darkHighlightStyle : lightHighlightStyle, { fallback: true }),
        keymapFacet.of([...defaultKeymap, ...historyKeymap]),
        // Tab key handler for indentation
        Prec.highest(EditorView.domEventHandlers({
          keydown: (event) => {
            if (event.key === 'Tab') {
              event.preventDefault();
              const view = editorViewRef.current;
              if (view) {
                view.dispatch(view.state.changeByRange(range => ({
                  changes: { from: range.from, insert: '  ' },
                  range: range.extend(range.from + 2, range.from + 2),
                })));
              }
              return true;
            }
            return false;
          },
        })),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            setBody(update.state.doc.toString());
          }
        }),
        EditorView.theme({
          '&': {
            height: '100%',
            borderRadius: '0.75rem',
            overflow: 'hidden',
          },
          '.cm-scroller': {
            overflow: 'auto',
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Monaco', 'Menlo', monospace",
          },
          '.cm-content': {
            padding: '1rem',
          },
          '.cm-line': {
            padding: '0 0.5rem',
          },
          '.cm-gutters': {
            paddingLeft: '0.5rem',
            paddingRight: '0.5rem',
          },
        }),
        isDarkMode ? darkTheme : lightTheme,
      ],
    });

    editorViewRef.current = new EditorView({
      state: startState,
      parent: editorNode,
    });

    return () => {
      editorViewRef.current?.destroy();
      editorViewRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorNode, isPreview, isDarkMode]); // Re-initialize when node mounts or theme changes

  // Update editor content when switching notes
  useEffect(() => {
    if (editorViewRef.current && note) {
      const currentDoc = editorViewRef.current.state.doc.toString();
      if (currentDoc !== note.body) {
        editorViewRef.current.dispatch({
          changes: {
            from: 0,
            to: currentDoc.length,
            insert: note.body,
          },
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id]);

  const handleClose = () => {
    if (title || body) {
      saveNote();
    }
    onClose();
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key === 'Enter') || e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
      if (e.ctrlKey && e.key === 'p') {
        e.preventDefault();
        setIsPreview(!isPreview);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, body, isPreview]);

  // Handle Tab key in title to focus editor
  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab' && !isPreview) {
      e.preventDefault();
      editorViewRef.current?.focus();
    }
  };

  // Handle delete note
  const handleDelete = async () => {
    if (note) {
      await removeNote(note.id);
      onClose();
    }
  };

  // Handle pin toggle
  const handlePinToggle = () => {
    setIsPinned(!isPinned);
  };

  // Handle undo/redo
  const handleUndo = () => {
    if (editorViewRef.current) {
      undo(editorViewRef.current);
    }
  };

  const handleRedo = () => {
    if (editorViewRef.current) {
      redo(editorViewRef.current);
    }
  };

  // Format timestamp
  const formatTimestamp = (date: Date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) handleClose(); }}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-4xl! h-[85vh] flex flex-col p-0 gap-0 rounded-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-muted/50">
          <input
            ref={titleInputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleTitleKeyDown}
            placeholder="Título de la nota..."
            className="flex-1 text-xl font-semibold bg-transparent border-none outline-none text-foreground placeholder-muted-foreground"
          />
          <div className="flex items-center gap-1 ml-4">
            {/* Undo/Redo buttons */}
            {!isPreview && (
              <>
                <Button variant="ghost" size="icon" onClick={handleUndo} title="Deshacer (Ctrl+Z)">
                  <Undo2 className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleRedo} title="Rehacer (Ctrl+Y)">
                  <Redo2 className="w-5 h-5" />
                </Button>
                <Separator orientation="vertical" className="h-6 mx-1" />
              </>
            )}

            {/* Preview toggle button */}
            <Toggle
              pressed={isPreview}
              onPressedChange={setIsPreview}
              title={`${isPreview ? 'Editar' : 'Vista previa'} (Ctrl+P)`}
            >
              {isPreview ? <Pencil className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </Toggle>

            {/* Delete button */}
            {note && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowDeleteConfirm(true)}
                className="hover:bg-destructive/10 hover:text-destructive"
                title="Eliminar nota"
              >
                <Trash2 className="w-5 h-5" />
              </Button>
            )}

            {/* Pin button */}
            <Toggle
              pressed={isPinned}
              onPressedChange={handlePinToggle}
              title={isPinned ? 'Desfijar nota' : 'Fijar nota'}
            >
              <Pin className="w-5 h-5" fill={isPinned ? 'currentColor' : 'none'} />
            </Toggle>

            {/* Close button */}
            <Button variant="ghost" size="icon" onClick={handleClose} title="Cerrar (Esc)">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Editor / Preview */}
        <div className="flex-1 overflow-hidden p-4 bg-muted">
          {isPreview ? (
            <div
              className="h-full overflow-auto custom-scrollbar prose prose-slate dark:prose-invert max-w-none p-6 bg-card rounded-xl border border-border"
              dangerouslySetInnerHTML={{
                __html: body ? renderMarkdown(body) : '<p class="text-muted-foreground italic">Sin contenido...</p>',
              }}
            />
          ) : (
            <div
              ref={setEditorNode}
              className="h-full rounded-xl overflow-hidden border border-border shadow-sm"
            />
          )}
        </div>

        {/* Footer with timestamp */}
        {note && (
          <div className="px-4 py-2 border-t border-border text-xs text-muted-foreground bg-muted/50">
            Última edición: {formatTimestamp(note.updatedAt)}
          </div>
        )}
      </DialogContent>

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar nota?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La nota será eliminada permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
