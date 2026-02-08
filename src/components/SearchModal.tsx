'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNotesStore } from '@/lib/store';
import { searchNotes } from '@/lib/search';
import type { Note } from '@/lib/types';
import { generateNotePreview } from '@/lib/markdown';

interface SearchModalProps {
  onSelectNote: (note: Note) => void;
}

export function SearchModal({ onSelectNote }: SearchModalProps) {
  const { notes, isSearchOpen, setSearchOpen, searchQuery, setSearchQuery } = useNotesStore();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [prevQuery, setPrevQuery] = useState('');

  const results = useMemo(() => {
    if (searchQuery) {
      return searchNotes(notes, searchQuery);
    }
    return notes.slice(0, 10); // Show recent notes when no query
  }, [searchQuery, notes]);

  // Reset selected index when query changes
  if (searchQuery !== prevQuery) {
    setSelectedIndex(0);
    setPrevQuery(searchQuery);
  }

  const handleSelectNote = useCallback((note: Note) => {
    onSelectNote(note);
    setSearchOpen(false);
    setSearchQuery('');
  }, [onSelectNote, setSearchOpen, setSearchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isSearchOpen) return;

      if (e.key === 'Escape') {
        setSearchOpen(false);
        setSearchQuery('');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        handleSelectNote(results[selectedIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, results, selectedIndex, handleSelectNote, setSearchOpen, setSearchQuery]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 pt-20"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="p-4 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-gray-400 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar notas..."
              className="flex-1 bg-transparent border-none outline-none text-lg text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500"
              autoFocus
            />
            <kbd className="px-2 py-1 text-xs bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded">ESC</kbd>
          </div>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto custom-scrollbar">
          {results.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-slate-400">
              No se encontraron notas
            </div>
          ) : (
            results.map((note, index) => (
              <div
                key={note.id}
                onClick={() => handleSelectNote(note)}
                className={`
                  p-4 cursor-pointer border-b border-gray-100 dark:border-slate-700
                  ${index === selectedIndex ? 'bg-blue-50 dark:bg-blue-900/20' : 'hover:bg-gray-50 dark:hover:bg-slate-700/50'}
                `}
              >
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-1">
                  {note.title || 'Sin título'}
                </h3>
                <p className="text-sm text-gray-600 dark:text-slate-400 line-clamp-2">
                  {generateNotePreview(note.body)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
