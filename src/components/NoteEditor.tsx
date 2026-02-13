'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { EditorView } from '@codemirror/view';
import { EditorState, Prec } from '@codemirror/state';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { defaultKeymap, history, historyKeymap, undo, redo } from '@codemirror/commands';
import { keymap as keymapFacet } from '@codemirror/view';
import { syntaxHighlighting, defaultHighlightStyle, bracketMatching } from '@codemirror/language';
import { lineNumbers, highlightActiveLineGutter, highlightActiveLine } from '@codemirror/view';
import type { Note } from '@/lib/types';
import { useNotesStore } from '@/lib/store';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

interface NoteEditorProps {
  note: Note | null;
  onClose: () => void;
}

// Custom dark theme for CodeMirror
const darkTheme = EditorView.theme({
  '&': {
    backgroundColor: '#1e293b',
    color: '#e2e8f0',
  },
  '.cm-content': {
    caretColor: '#60a5fa',
  },
  '.cm-cursor': {
    borderLeftColor: '#60a5fa',
  },
  '.cm-selectionBackground': {
    backgroundColor: '#334155 !important',
  },
  '&.cm-focused .cm-selectionBackground': {
    backgroundColor: '#334155 !important',
  },
  '.cm-gutters': {
    backgroundColor: '#0f172a',
    color: '#64748b',
    borderRight: '1px solid #334155',
  },
  '.cm-activeLineGutter': {
    backgroundColor: '#1e293b',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(51, 65, 85, 0.5)',
  },
}, { dark: true });

// Light theme for CodeMirror
const lightTheme = EditorView.theme({
  '&': {
    backgroundColor: '#ffffff',
    color: '#1f2937',
  },
  '.cm-content': {
    caretColor: '#2563eb',
  },
  '.cm-cursor': {
    borderLeftColor: '#2563eb',
  },
  '.cm-selectionBackground': {
    backgroundColor: '#dbeafe !important',
  },
  '&.cm-focused .cm-selectionBackground': {
    backgroundColor: '#dbeafe !important',
  },
  '.cm-gutters': {
    backgroundColor: '#f9fafb',
    color: '#9ca3af',
    borderRight: '1px solid #e5e7eb',
  },
  '.cm-activeLineGutter': {
    backgroundColor: '#f3f4f6',
  },
  '.cm-activeLine': {
    backgroundColor: '#f9fafb',
  },
}, { dark: false });

export function NoteEditor({ note, onClose }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title || '');
  const [body, setBody] = useState(note?.body || '');
  const [isPreview, setIsPreview] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isPinned, setIsPinned] = useState(note?.pinned || false);
  const [noteId] = useState(note?.id || crypto.randomUUID());
  const editorRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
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
    if (!editorRef.current || editorViewRef.current || isPreview) return;

    const startState = EditorState.create({
      doc: body,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        bracketMatching(),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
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
      parent: editorRef.current,
    });

    return () => {
      editorViewRef.current?.destroy();
      editorViewRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPreview, isDarkMode]); // Re-initialize when theme changes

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

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        handleClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, body]);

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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div 
        ref={modalRef}
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden border border-gray-200 dark:border-slate-700"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
          <input
            ref={titleInputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleTitleKeyDown}
            placeholder="Título de la nota..."
            className="flex-1 text-xl font-semibold bg-transparent border-none outline-none text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500"
          />
          <div className="flex items-center gap-1 ml-4">
            {/* Undo/Redo buttons */}
            {!isPreview && (
              <>
                <button
                  onClick={handleUndo}
                  className="p-2 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  title="Deshacer (Ctrl+Z)"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                </button>
                <button
                  onClick={handleRedo}
                  className="p-2 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  title="Rehacer (Ctrl+Y)"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
                  </svg>
                </button>
                <div className="w-px h-6 bg-gray-300 dark:bg-slate-600 mx-1" />
              </>
            )}
            
            {/* Preview toggle button */}
            <button
              onClick={() => setIsPreview(!isPreview)}
              className={`p-2 rounded-lg transition-colors ${
                isPreview 
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' 
                  : 'text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
              title={`${isPreview ? 'Editar' : 'Vista previa'} (Ctrl+P)`}
            >
              {isPreview ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>

            {/* Delete button */}
            {note && (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="p-2 text-gray-500 dark:text-slate-400 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors"
                title="Eliminar nota"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}

            {/* Pin button */}
            <button
              onClick={handlePinToggle}
              className={`p-2 rounded-lg transition-colors ${
                isPinned 
                  ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' 
                  : 'text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
              title={isPinned ? 'Desfijar nota' : 'Fijar nota'}
            >
              <svg className="w-5 h-5" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </button>

            {/* Close button */}
            <button
              onClick={handleClose}
              className="p-2 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 hover:text-gray-700 dark:hover:text-slate-300 rounded-lg transition-colors"
              title="Cerrar (Esc)"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Editor / Preview */}
        <div className="flex-1 overflow-hidden p-4 bg-gray-100 dark:bg-slate-900">
          {isPreview ? (
            <div className="h-full overflow-auto prose prose-slate dark:prose-invert max-w-none p-6 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                  // Custom styling for elements
                  h1: ({ children }) => <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-slate-100">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-xl font-bold mb-3 text-gray-900 dark:text-slate-100">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-slate-100">{children}</h3>,
                  p: ({ children }) => <p className="mb-4 text-gray-700 dark:text-slate-300 leading-relaxed">{children}</p>,
                  ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-1 text-gray-700 dark:text-slate-300">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-1 text-gray-700 dark:text-slate-300">{children}</ol>,
                  li: ({ children }) => <li className="ml-2">{children}</li>,
                  code: ({ className, children, ...props }) => {
                    const match = /language-(\w+)/.exec(className || '');
                    return match ? (
                      <code className={className} {...props}>{children}</code>
                    ) : (
                      <code className="bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-sm text-pink-600 dark:text-pink-400" {...props}>{children}</code>
                    );
                  },
                  pre: ({ children }) => <pre className="bg-slate-900 rounded-lg p-4 overflow-x-auto mb-4">{children}</pre>,
                  blockquote: ({ children }) => <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-600 dark:text-slate-400 my-4">{children}</blockquote>,
                  a: ({ href, children }) => <a href={href} className="text-blue-600 dark:text-blue-400 hover:underline" target="_blank" rel="noopener noreferrer">{children}</a>,
                  table: ({ children }) => (
                    <div className="overflow-x-auto mb-4">
                      <table className="min-w-full border border-gray-300 dark:border-slate-600 rounded-lg overflow-hidden">{children}</table>
                    </div>
                  ),
                  thead: ({ children }) => <thead className="bg-gray-100 dark:bg-slate-700">{children}</thead>,
                  th: ({ children }) => <th className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-slate-100 border-b border-gray-300 dark:border-slate-600">{children}</th>,
                  td: ({ children }) => <td className="px-4 py-2 text-gray-700 dark:text-slate-300 border-b border-gray-200 dark:border-slate-700">{children}</td>,
                }}
              >
                {body || '*Sin contenido...*'}
              </ReactMarkdown>
            </div>
          ) : (
            <div 
              ref={editorRef} 
              className="h-full rounded-xl overflow-hidden border border-gray-300 dark:border-slate-600 shadow-sm"
            />
          )}
        </div>

        {/* Footer with timestamp */}
        {note && (
          <div className="px-4 py-2 border-t border-gray-200 dark:border-slate-700 text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-800/50">
            Última edición: {formatTimestamp(note.updatedAt)}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-10">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 max-w-md mx-4 border border-gray-200 dark:border-slate-700">
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-slate-100">
              ¿Eliminar nota?
            </h3>
            <p className="text-gray-600 dark:text-slate-400 mb-6">
              Esta acción no se puede deshacer. La nota será eliminada permanentemente.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-sm bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-200 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
