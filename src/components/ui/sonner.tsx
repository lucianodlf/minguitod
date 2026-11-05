'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { useNotesStore } from '@/lib/store';

/** Toasts con forma de globo de diálogo (ver DESIGN.md › Voz). */
export function Toaster(props: ToasterProps) {
  const theme = useNotesStore((s) => s.resolvedTheme);
  return (
    <Sonner
      theme={theme}
      position="bottom-left"
      closeButton={false}
      toastOptions={{
        classNames: {
          toast:
            'globo-toast font-sans !overflow-visible !bg-foreground !text-background !border-0 !rounded-xl !shadow-[0_10px_24px_-12px_rgba(0,0,0,0.5)]',
          actionButton: '!bg-transparent !text-[color:var(--brand-inverse)] !font-semibold',
          description: '!text-background/75',
        },
      }}
      {...props}
    />
  );
}
