'use client';

import { useEffect, useState } from 'react';
import { Search, LayoutGrid, List, Sun, Moon, Monitor, Settings as SettingsIcon, Pin, FileText, Plus } from 'lucide-react';
import { useNotesStore } from '@/lib/store';
import { NoteCard } from '@/components/NoteCard';
import { NoteEditor } from '@/components/NoteEditor';
import { SearchModal } from '@/components/SearchModal';
import type { Note } from '@/lib/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

export default function Home() {
  const { notes, settings, isLoading, loadNotes, loadSettings, setSearchOpen, updateSettings } = useNotesStore();
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  // Load notes and settings on mount
  useEffect(() => {
    loadNotes();
    loadSettings();
  }, [loadNotes, loadSettings]);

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

  const cycleTheme = () => {
    const next = { light: 'dark', dark: 'system', system: 'light' } as const;
    updateSettings({ theme: next[settings.theme] });
  };

  // Separate pinned and unpinned notes
  const pinnedNotes = notes.filter(note => note.pinned);
  const unpinnedNotes = notes.filter(note => !note.pinned);
  const gridClass = settings.viewMode === 'grid'
    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
    : 'flex flex-col gap-4 max-w-3xl mx-auto';

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="text-muted-foreground">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground font-serif">
                ⌥ md
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {/* Search Button */}
              <Button variant="secondary" onClick={() => setSearchOpen(true)}>
                <Search className="w-4 h-4" />
                <span>Buscar</span>
                <kbd className="px-2 py-0.5 text-xs bg-card rounded">⌘K</kbd>
              </Button>

              {/* View Toggle */}
              <ToggleGroup
                type="single"
                value={settings.viewMode}
                onValueChange={(value) => value && updateSettings({ viewMode: value as 'grid' | 'list' })}
              >
                <ToggleGroupItem value="grid" aria-label="Vista de cuadrícula" title="Vista de cuadrícula">
                  <LayoutGrid className="w-4 h-4" />
                </ToggleGroupItem>
                <ToggleGroupItem value="list" aria-label="Vista de lista" title="Vista de lista">
                  <List className="w-4 h-4" />
                </ToggleGroupItem>
              </ToggleGroup>

              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={cycleTheme}
                title={`Tema: ${settings.theme}`}
              >
                {settings.theme === 'light' && <Sun className="w-5 h-5" />}
                {settings.theme === 'dark' && <Moon className="w-5 h-5" />}
                {settings.theme === 'system' && <Monitor className="w-5 h-5" />}
              </Button>

              {/* Settings Link */}
              <Button variant="ghost" size="icon" asChild title="Configuración">
                <Link href="/settings">
                  <SettingsIcon className="w-5 h-5" />
                </Link>
              </Button>

              {/* New Note Button */}
              <Button onClick={handleNewNote}>
                <Plus className="w-4 h-4" />
                Nueva nota
              </Button>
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
            className="w-full text-left px-4 py-3 bg-card border border-border rounded-lg hover:border-primary transition-colors"
          >
            <span className="text-muted-foreground">Crear nota...</span>
          </button>
        </div>

        {notes.length === 0 ? (
          <div className="text-center py-20">
            <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              No hay notas todavía
            </h2>
            <p className="text-muted-foreground mb-6">
              Crea tu primera nota para comenzar
            </p>
            <Button size="lg" onClick={handleNewNote}>
              <Plus className="w-4 h-4" />
              Crear primera nota
            </Button>
          </div>
        ) : (
          <>
            {/* Pinned Notes */}
            {pinnedNotes.length > 0 && (
              <div className="mb-8">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4 flex items-center gap-2">
                  <Pin className="w-4 h-4" fill="currentColor" />
                  Fijadas
                </h2>
                <div className={gridClass}>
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
              <div className="border-t border-border my-8"></div>
            )}

            {/* Unpinned Notes */}
            {unpinnedNotes.length > 0 && (
              <div>
                {pinnedNotes.length > 0 && (
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
                    Otras notas
                  </h2>
                )}
                <div className={gridClass}>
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
