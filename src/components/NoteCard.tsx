'use client';

import { useState } from 'react';
import { Pin } from 'lucide-react';
import type { Note } from '@/lib/types';
import { generateNotePreview } from '@/lib/markdown';
import { useNotesStore } from '@/lib/store';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface NoteCardProps {
  note: Note;
  maxHeight: number;
  onClick: () => void;
}

export function NoteCard({ note, maxHeight, onClick }: NoteCardProps) {
  const [showPinIcon, setShowPinIcon] = useState(false);
  const updateNote = useNotesStore((state) => state.updateNote);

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
    <Card
      onClick={onClick}
      onMouseEnter={() => setShowPinIcon(true)}
      onMouseLeave={() => setShowPinIcon(false)}
      className="cursor-pointer hover:shadow-lg transition-shadow relative"
      style={{ maxHeight: `${maxHeight}px` }}
    >
      {/* Pin icon in top right corner */}
      <div className="absolute top-3 right-3 flex gap-1">
        {(note.pinned || showPinIcon) && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePinToggle}
            aria-label={note.pinned ? 'Desfijar nota' : 'Fijar nota'}
          >
            <Pin className="w-5 h-5" fill={note.pinned ? 'currentColor' : 'none'} />
          </Button>
        )}
      </div>

      <CardHeader className="pr-8">
        <h3 className="font-semibold text-lg text-card-foreground truncate">
          {note.title || 'Sin título'}
        </h3>
      </CardHeader>

      <CardContent>
        <p className="text-muted-foreground text-sm line-clamp-3 mb-2">
          {preview}
        </p>

        <div className="text-xs text-muted-foreground">
          {formattedDate}
        </div>
      </CardContent>
    </Card>
  );
}
