'use client';

import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNotesStore } from '@/lib/store';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { AppSettings } from '@/lib/types';

export default function SettingsPage() {
  const { settings, updateSettings, loadSettings } = useNotesStore();

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/">
                <ArrowLeft className="w-6 h-6" />
              </Link>
            </Button>
            <h1 className="text-2xl font-bold text-foreground">
              Configuración
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-card rounded-lg shadow-sm border border-border">
          {/* Theme Setting */}
          <div className="p-6 border-b border-border">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-1">
                  Tema
                </h2>
                <p className="text-sm text-muted-foreground">
                  Cambiar entre modo claro, oscuro o según el sistema
                </p>
              </div>
              <Select
                value={settings.theme}
                onValueChange={(value) => updateSettings({ theme: value as AppSettings['theme'] })}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Claro</SelectItem>
                  <SelectItem value="dark">Oscuro</SelectItem>
                  <SelectItem value="system">Sistema</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Note Height Setting */}
          <div className="p-6">
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-1">
                Altura máxima de notas
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Controla cuánto contenido se muestra en cada tarjeta de nota
              </p>

              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="200"
                  max="600"
                  step="50"
                  value={settings.maxNoteHeight}
                  onChange={(e) => updateSettings({ maxNoteHeight: Number(e.target.value) })}
                  className="flex-1"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="200"
                    max="600"
                    value={settings.maxNoteHeight}
                    onChange={(e) => updateSettings({ maxNoteHeight: Number(e.target.value) })}
                    className="w-20 px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                  />
                  <Label className="text-muted-foreground">px</Label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-8 p-6 bg-accent rounded-lg border border-border">
          <h3 className="font-semibold text-accent-foreground mb-2">
            💡 Atajos de teclado
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <kbd className="px-2 py-1 bg-card rounded">⌘K</kbd> o{' '}
              <kbd className="px-2 py-1 bg-card rounded">Ctrl+K</kbd> - Abrir búsqueda
            </li>
            <li>
              <kbd className="px-2 py-1 bg-card rounded">ESC</kbd> - Cerrar modal
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
