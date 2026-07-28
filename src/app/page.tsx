'use client';

import { useEffect, useState } from 'react';
import { useNotesStore } from '@/lib/store';
import { NoteCard } from '@/components/NoteCard';
import { NoteEditor } from '@/components/NoteEditor';
import { SearchModal } from '@/components/SearchModal';
import type { Note } from '@/lib/types';
import Link from 'next/link';

export default function Home() {
  const { notes, settings, isLoading, loadNotes, loadSettings, setSearchOpen, updateSettings } = useNotesStore();
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  // Load notes and settings on mount
  useEffect(() => {
    loadNotes();
    loadSettings();
  }, [loadNotes, loadSettings]);

  const isDarkMode = settings.theme === 'dark';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSearchOpen]);

  const handleNewNote = () => {
    setSelectedNote(null);
    setIsEditorOpen(true);
  };

  const handleEditNote = (note: Note) => {
    setSelectedNote(note);
    setIsEditorOpen(true);
  };

  const handleCloseEditor = () => {
    setIsEditorOpen(false);
    setSelectedNote(null);
    loadNotes(); // Refresh notes list
  };

  const handleSelectFromSearch = (note: Note) => {
    handleEditNote(note);
  };

  const toggleTheme = () => {
    const newTheme = isDarkMode ? 'light' : 'dark';
    updateSettings({ theme: newTheme });
  };

  // Separate pinned and unpinned notes
  const pinnedNotes = notes.filter(note => note.pinned);
  const unpinnedNotes = notes.filter(note => !note.pinned);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
        <div className="text-gray-600 dark:text-slate-400">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg className="w-8 h-8 shrink-0" viewBox="0 0 220 180" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g stroke="#1c3a63" className="dark:stroke-[#8b90da]" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M110,20 C104,10 92,6 84,10 C78,4 66,4 60,12 C48,10 38,18 38,28 C26,26 16,34 16,46 C8,50 4,60 8,70 C2,78 2,90 10,96 C6,106 10,118 20,122 C18,132 24,142 34,144 C34,154 42,162 52,160 C56,168 68,172 76,166 C82,172 92,170 96,162" />
                  <path d="M110,20 L110,158" />
                  <path d="M96,162 C102,168 108,166 110,158" />
                  <path d="M110,20 C116,10 128,6 136,10 C142,4 154,4 160,12 C172,10 182,18 182,28 C194,26 204,34 204,46 C212,50 216,60 212,70 C218,78 218,90 210,96 C214,106 210,118 200,122 C202,132 196,142 186,144 C186,154 178,162 168,160 C164,168 152,172 144,166 C138,172 128,170 124,162 C118,168 112,166 110,158" />
                  <path d="M148,44 C154,50 154,58 148,64" strokeWidth={5.5} />
                  <path d="M150,88 C158,96 168,94 174,86" strokeWidth={5.5} />
                </g>
                <g stroke="#8b90da" strokeWidth={7} strokeLinecap="round">
                  <path d="M55,58 L55,96" />
                  <path d="M73,58 L73,96" />
                  <path d="M45,68 L83,68" />
                  <path d="M45,86 L83,86" />
                </g>
                <g stroke="#57c9b8" strokeWidth={7.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M136,102 L150,114 L136,126" />
                  <path d="M154,126 L176,126" />
                </g>
              </svg>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 font-serif hidden sm:block">
                notes<span className="text-[#4bb8a6]">md</span>
              </h1>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-3">
              {/* Search Button */}
              <button
                onClick={() => setSearchOpen(true)}
                className="flex items-center gap-2 px-2 sm:px-4 py-2 text-sm bg-gray-100 dark:bg-slate-700 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-slate-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span className="hidden sm:inline">Buscar</span>
                <kbd className="hidden sm:inline px-2 py-0.5 text-xs bg-white dark:bg-slate-800 rounded">⌘K</kbd>
              </button>

              {/* View Toggle */}
              <div className="flex bg-gray-100 dark:bg-slate-700 rounded-lg p-1">
                <button
                  onClick={() => updateSettings({ viewMode: 'grid' })}
                  className={`p-2 rounded text-gray-700 dark:text-slate-200 ${settings.viewMode === 'grid' ? 'bg-white dark:bg-slate-600 shadow' : ''}`}
                  title="Vista de cuadrícula"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => updateSettings({ viewMode: 'list' })}
                  className={`p-2 rounded text-gray-700 dark:text-slate-200 ${settings.viewMode === 'list' ? 'bg-white dark:bg-slate-600 shadow' : ''}`}
                  title="Vista de lista"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100"
                title={isDarkMode ? 'Modo claro' : 'Modo oscuro'}
              >
                {isDarkMode ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>

              {/* Settings Link */}
              <Link
                href="/settings"
                className="p-2 text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100"
                title="Configuración"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </Link>

              {/* New Note Button */}
              <button
                onClick={handleNewNote}
                className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                <span className="sm:hidden">+</span>
                <span className="hidden sm:inline">+ Nueva nota</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Create Note Input */}
        <div className="mb-6">
          <button
            onClick={handleNewNote}
            className="w-full text-left px-4 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg hover:border-blue-400 dark:hover:border-blue-500 transition-colors"
          >
            <span className="text-gray-400 dark:text-slate-500">Crear nota...</span>
          </button>
        </div>

        {notes.length === 0 ? (
          <div className="text-center py-20">
            <svg className="w-16 h-16 mx-auto text-gray-400 dark:text-slate-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-700 dark:text-slate-300 mb-2">
              No hay notas todavía
            </h2>
            <p className="text-gray-500 dark:text-slate-400 mb-6">
              Crea tu primera nota para comenzar
            </p>
            <button
              onClick={handleNewNote}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              + Crear primera nota
            </button>
          </div>
        ) : (
          <>
            {/* Pinned Notes */}
            {pinnedNotes.length > 0 && (
              <div className="mb-8">
                <h2 className="text-sm font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-4 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                  Fijadas
                </h2>
                <div
                  className={
                    settings.viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                      : 'flex flex-col gap-4 max-w-3xl mx-auto'
                  }
                >
                  {pinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      maxHeight={settings.maxNoteHeight}
                      onClick={() => handleEditNote(note)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Divider */}
            {pinnedNotes.length > 0 && unpinnedNotes.length > 0 && (
              <div className="border-t border-gray-200 dark:border-slate-700 my-8"></div>
            )}

            {/* Unpinned Notes */}
            {unpinnedNotes.length > 0 && (
              <div>
                {pinnedNotes.length > 0 && (
                  <h2 className="text-sm font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-4">
                    Otras notas
                  </h2>
                )}
                <div
                  className={
                    settings.viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                      : 'flex flex-col gap-4 max-w-3xl mx-auto'
                  }
                >
                  {unpinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      maxHeight={settings.maxNoteHeight}
                      onClick={() => handleEditNote(note)}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {isEditorOpen && (
        <NoteEditor note={selectedNote} onClose={handleCloseEditor} />
      )}
      <SearchModal onSelectNote={handleSelectFromSearch} />
    </div>
  );
}
