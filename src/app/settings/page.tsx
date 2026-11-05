'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, FileArchive, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { useNotesStore } from '@/lib/store';
import type { AppSettings } from '@/lib/types';
import { parseImportFiles, toBackupJson, toMarkdownZip, type ImportFile } from '@/lib/transfer';
import { dailyNoteTitle } from '@/lib/notes';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Isotipo } from '@/components/Isotipo';
import { SHORTCUTS } from '@/components/ShortcutsDialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

function download(data: BlobPart, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function readFile(file: File): Promise<ImportFile> {
  if (/\.zip$/i.test(file.name)) return { name: file.name, data: new Uint8Array(await file.arrayBuffer()) };
  return { name: file.name, data: await file.text() };
}

function Row({ title, description, children, htmlFor }: { title: string; description: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 border-b border-border last:border-b-0">
      <div className="min-w-0">
        <Label htmlFor={htmlFor} className="text-base font-semibold text-foreground">
          {title}
        </Label>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function SettingsPage() {
  const settings = useNotesStore((s) => s.settings);
  const notes = useNotesStore((s) => s.notes);
  const updateSettings = useNotesStore((s) => s.updateSettings);
  const loadSettings = useNotesStore((s) => s.loadSettings);
  const loadNotes = useNotesStore((s) => s.loadNotes);
  const importNotes = useNotesStore((s) => s.importNotes);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    loadSettings();
    loadNotes();
  }, [loadSettings, loadNotes]);

  const exportable = notes.filter((n) => !n.deletedAt);
  const stamp = dailyNoteTitle();

  const handleImport = async (files: FileList | null) => {
    if (!files?.length) return;
    setImporting(true);
    try {
      const parsed = parseImportFiles(await Promise.all([...files].map(readFile)));
      const result = await importNotes(parsed.notes);
      const parts = [`${result.added} nuevas`, `${result.updated} actualizadas`];
      if (result.unchanged) parts.push(`${result.unchanged} sin cambios`);
      toast(`Importación lista: ${parts.join(', ')}`, {
        description: parsed.skipped.length ? `No se pudieron leer: ${parsed.skipped.join(', ')}` : undefined,
      });
    } catch {
      toast.error('No se pudo importar: revisá que sean archivos .json, .md o .zip de MinguitoD u Obsidian.');
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-10 bg-background/95">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-6">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/" aria-label="Volver a las notas">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <h1 className="font-serif text-2xl font-semibold tracking-[-0.02em]">Configuración</h1>
        </div>
        <div className="bufanda" aria-hidden />
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6">
        <section aria-labelledby="apariencia">
          <h2 id="apariencia" className="mb-3 font-serif text-lg font-semibold">Apariencia</h2>
          <div className="rounded-xl border border-border bg-card">
            <Row title="Tema" description="Papel de diario de día, foto de noche de noche, o lo que diga el sistema.">
              <Select value={settings.theme} onValueChange={(value) => updateSettings({ theme: value as AppSettings['theme'] })}>
                <SelectTrigger className="w-36" aria-label="Tema">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Claro</SelectItem>
                  <SelectItem value="dark">Oscuro</SelectItem>
                  <SelectItem value="system">Sistema</SelectItem>
                </SelectContent>
              </Select>
            </Row>
            <Row title="Altura máxima de las tarjetas" description="Cuánto de cada nota se ve en la grilla antes de cortarse." htmlFor="max-height">
              <div className="flex items-center gap-3">
                <input
                  id="max-height"
                  type="range"
                  min="160"
                  max="640"
                  step="20"
                  value={settings.maxNoteHeight}
                  onChange={(e) => updateSettings({ maxNoteHeight: Number(e.target.value) })}
                  className="w-40"
                />
                <span className="w-14 text-right text-sm tabular-nums text-muted-foreground">{settings.maxNoteHeight}px</span>
              </div>
            </Row>
            <Row title="Números de línea" description="Mostrar la numeración en el editor Markdown." htmlFor="line-numbers">
              <Switch id="line-numbers" checked={settings.lineNumbers} onCheckedChange={(v) => updateSettings({ lineNumbers: v })} />
            </Row>
          </div>
        </section>

        <section aria-labelledby="datos">
          <h2 id="datos" className="mb-3 font-serif text-lg font-semibold">Tus notas</h2>
          <div className="rounded-xl border border-border bg-card">
            <Row
              title="Exportar a Markdown"
              description="Un .zip con un archivo .md por nota y frontmatter compatible con Obsidian. Las archivadas van en su carpeta."
            >
              <Button
                variant="outline"
                disabled={exportable.length === 0}
                onClick={() => download(toMarkdownZip(exportable) as BlobPart, `minguitod-${stamp}.zip`, 'application/zip')}
              >
                <FileArchive className="size-4" />
                Descargar .zip
              </Button>
            </Row>
            <Row title="Respaldo completo" description="Un .json con todas las notas, incluida la papelera. Sirve para mudarte de navegador.">
              <Button
                variant="outline"
                disabled={notes.length === 0}
                onClick={() => download(toBackupJson(notes), `minguitod-${stamp}.json`, 'application/json')}
              >
                <Download className="size-4" />
                Descargar .json
              </Button>
            </Row>
            <Row
              title="Importar"
              description="Archivos .json de respaldo, .md sueltos o un .zip (por ejemplo, una bóveda de Obsidian). Si una nota ya existe, gana la versión más reciente."
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".json,.md,.markdown,.txt,.zip,application/json,text/markdown,application/zip"
                className="sr-only"
                id="import-files"
                onChange={(e) => handleImport(e.target.files)}
              />
              <Button variant="outline" disabled={importing} onClick={() => fileInputRef.current?.click()}>
                <Upload className="size-4" />
                {importing ? 'Importando…' : 'Elegir archivos'}
              </Button>
            </Row>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Las notas viven solo en este navegador (IndexedDB). Exportá de vez en cuando: es tu respaldo.
          </p>
        </section>

        <section aria-labelledby="atajos">
          <h2 id="atajos" className="mb-3 font-serif text-lg font-semibold">Atajos de teclado</h2>
          <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 rounded-xl border border-border bg-card p-5 text-sm">
            {SHORTCUTS.map(({ keys, label }) => (
              <div key={label + keys.join()} className="contents">
                <dt>{label}</dt>
                <dd className="flex justify-end gap-1">
                  {keys.map((k) => (
                    <kbd key={k} className="min-w-6 rounded-md border border-border bg-muted px-1.5 py-0.5 text-center font-mono text-xs">
                      {k}
                    </kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="flex items-center gap-3 pt-2 text-sm text-muted-foreground">
          <Isotipo className="size-8" />
          <p>
            MinguitoD — los papelitos de Minguito, en Markdown. Homenaje a Minguito Tinguitella (Juan Carlos Altavista).
          </p>
        </footer>
      </main>
    </div>
  );
}
