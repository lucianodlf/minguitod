'use client';

import { Check } from 'lucide-react';
import { NOTE_COLORS, NOTE_COLOR_LABELS, type NoteColor } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ColorPickerProps {
  value: NoteColor | null;
  onChange: (color: NoteColor) => void;
  className?: string;
}

/** Selector de papelito: ocho swatches con nombre (accesible con teclado). */
export function ColorPicker({ value, onChange, className }: ColorPickerProps) {
  return (
    <div role="radiogroup" aria-label="Color del papelito" className={cn('grid grid-cols-4 gap-2', className)}>
      {NOTE_COLORS.map((color) => {
        const selected = color === value;
        return (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={NOTE_COLOR_LABELS[color]}
            title={NOTE_COLOR_LABELS[color]}
            onClick={(e) => {
              e.stopPropagation();
              onChange(color);
            }}
            className={cn(
              'size-8 rounded-full border border-foreground/15 grid place-items-center transition-shadow',
              'hover:ring-2 hover:ring-foreground/25 focus-visible:ring-2 focus-visible:ring-ring',
              selected && 'ring-2 ring-foreground',
            )}
            style={{ backgroundColor: `var(--note-${color})` }}
          >
            {selected && <Check className="size-4 text-foreground" strokeWidth={2.5} />}
          </button>
        );
      })}
    </div>
  );
}
