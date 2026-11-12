'use client';

import { Fragment, useSyncExternalStore } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/** `Mod` se muestra como ⌘ en Apple y Ctrl en el resto. */
export const SHORTCUT_GROUPS: { title: string; items: { keys: string[][]; label: string }[] }[] = [
  {
    title: 'En la lista',
    items: [
      { keys: [['c']], label: 'Anotar un papelito (captura rápida)' },
      { keys: [['n']], label: 'Nota nueva en el editor completo' },
      { keys: [['/'], ['Mod', 'K']], label: 'Buscar' },
      { keys: [['?']], label: 'Mostrar estos atajos' },
    ],
  },
  {
    title: 'En el editor',
    items: [
      { keys: [['[', '[']], label: 'Enlazar otra nota' },
      { keys: [['#']], label: 'Etiquetar' },
      { keys: [['/']], label: 'Comandos (al inicio de línea)' },
      { keys: [['Tab']], label: 'Indentar ítem de lista' },
      { keys: [['Mod', 'P']], label: 'Vista previa' },
      { keys: [['Mod', 'Enter'], ['Esc']], label: 'Guardar y cerrar' },
    ],
  },
];

const subscribe = () => () => {};
function useModKey(): string {
  return useSyncExternalStore(
    subscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl'),
    () => 'Ctrl',
  );
}

export function ShortcutList({ className }: { className?: string }) {
  const mod = useModKey();
  return (
    <div className={className}>
      {SHORTCUT_GROUPS.map((group) => (
        <section key={group.title} className="mt-4 first:mt-0">
          <h3 className="mb-2 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{group.title}</h3>
          <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 text-sm">
            {group.items.map(({ keys, label }) => (
              <div key={label} className="contents">
                <dt className="text-foreground">{label}</dt>
                <dd className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                  {keys.map((combo, i) => (
                    <Fragment key={combo.join('+')}>
                      {i > 0 && <span className="px-0.5">o</span>}
                      {combo.map((k, j) => (
                        <kbd
                          key={`${k}-${j}`}
                          className="min-w-6 rounded-md border border-border bg-muted px-1.5 py-0.5 text-center font-mono text-xs text-foreground"
                        >
                          {k === 'Mod' ? mod : k}
                        </kbd>
                      ))}
                    </Fragment>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card" onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Atajos de teclado</DialogTitle>
          <DialogDescription>Para anotar sin soltar el teclado.</DialogDescription>
        </DialogHeader>
        <ShortcutList />
      </DialogContent>
    </Dialog>
  );
}
