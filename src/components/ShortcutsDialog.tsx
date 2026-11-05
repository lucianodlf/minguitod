'use client';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ['c'], label: 'Nota nueva (captura rápida)' },
  { keys: ['n'], label: 'Nota nueva en el editor completo' },
  { keys: ['/'], label: 'Buscar' },
  { keys: ['Ctrl', 'K'], label: 'Buscar' },
  { keys: ['?'], label: 'Mostrar atajos' },
  { keys: ['Ctrl', 'P'], label: 'Editor: vista previa' },
  { keys: ['Ctrl', 'Enter'], label: 'Editor: guardar y cerrar' },
  { keys: ['Esc'], label: 'Cerrar' },
  { keys: ['['], label: 'Editor: [[ enlaza otra nota' },
  { keys: ['#'], label: 'Editor: etiqueta' },
  { keys: ['/'], label: 'Editor: comandos al inicio de línea' },
];

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Atajos de teclado</DialogTitle>
          <DialogDescription>Para anotar sin soltar el teclado.</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 text-sm">
          {SHORTCUTS.map(({ keys, label }) => (
            <div key={label + keys.join()} className="contents">
              <dt className="text-foreground">{label}</dt>
              <dd className="flex gap-1 justify-end">
                {keys.map((k) => (
                  <kbd
                    key={k}
                    className="min-w-6 rounded-md border border-border bg-muted px-1.5 py-0.5 text-center font-mono text-xs text-foreground"
                  >
                    {k}
                  </kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
