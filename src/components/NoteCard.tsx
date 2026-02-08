'use client';

import { useState } from 'react';
import type { Note } from '@/lib/types';
import { generateNotePreview } from '@/lib/markdown';
import { useNotesStore } from '@/lib/store';

interface NoteCardProps {
  note: Note;
  maxHeight: number;
  onClick: () => void;
}

export function NoteCard({ note, maxHeight, onClick }: NoteCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showPinIcon, setShowPinIcon] = useState(false);
  const removeNote = useNotesStore((state) => state.removeNote);
  const updateNote = useNotesStore((state) => state.updateNote);

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('¿Eliminar esta nota?')) {
      setIsDeleting(true);
      await removeNote(note.id);
    }
  };

  const handlePinToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await updateNote({
      ...note,
      pinned: !note.pinned,
      updatedAt: new Date(),
    });
  };

  const preview = generateNotePreview(note.body);
  const formattedDate = new Date(note.updatedAt).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setShowPinIcon(true)}
      onMouseLeave={() => setShowPinIcon(false)}
      className={`
        bg-white dark:bg-slate-800 
        border border-gray-200 dark:border-slate-700 
        rounded-lg p-4 cursor-pointer 
        hover:shadow-lg transition-shadow
        relative
        ${isDeleting ? 'opacity-50' : ''}
      `}
      style={{ maxHeight: `${maxHeight}px` }}
    >
      {/* Pin icon in top right corner */}
      <div className="absolute top-3 right-3 flex gap-1">
        {(note.pinned || showPinIcon) && (
          <button
            onClick={handlePinToggle}
            className="text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
            aria-label={note.pinned ? 'Desfijar nota' : 'Fijar nota'}
          >
            <svg 
              className="w-5 h-5" 
              fill={note.pinned ? 'currentColor' : 'none'} 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex justify-between items-start mb-2 pr-8">
        <h3 className="font-semibold text-lg text-gray-900 dark:text-slate-100 truncate flex-1">
          {note.title || 'Sin título'}
        </h3>
      </div>
      
      <p className="text-gray-600 dark:text-slate-300 text-sm line-clamp-3 mb-2">
        {preview}
      </p>
      
      <div className="text-xs text-gray-400 dark:text-slate-500">
        {formattedDate}
      </div>
    </div>
  );
}
