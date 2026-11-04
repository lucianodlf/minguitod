// Export / import de notas: respaldo JSON y Markdown con frontmatter (compatible con Obsidian).
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import type { Note } from './types';
import { isNoteColor } from './types';
import { createNote } from './notes';

export const BACKUP_FORMAT = 'minguitod-backup';
export const BACKUP_VERSION = 1;

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  notes: Note[];
}

// ---------------------------------------------------------------------------
// JSON
// ---------------------------------------------------------------------------

export function toBackupJson(notes: Note[], now: Date = new Date()): string {
  const backup: Backup = { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now.toISOString(), notes };
  return JSON.stringify(backup, null, 2);
}

function toDate(value: unknown, fallback: Date): Date {
  if (typeof value !== 'string' && typeof value !== 'number' && !(value instanceof Date)) return fallback;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? fallback : d;
}

/** Valida y normaliza una nota que viene de afuera. Devuelve null si no sirve. */
export function reviveNote(raw: unknown): Note | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.body !== 'string' && typeof r.title !== 'string') return null;
  const now = new Date();
  const createdAt = toDate(r.createdAt, now);
  return {
    id: typeof r.id === 'string' && r.id ? r.id : crypto.randomUUID(),
    title: typeof r.title === 'string' ? r.title : '',
    body: typeof r.body === 'string' ? r.body : '',
    createdAt,
    updatedAt: toDate(r.updatedAt, createdAt),
    pinned: r.pinned === true,
    archived: r.archived === true,
    color: isNoteColor(r.color) ? r.color : undefined,
    deletedAt: r.deletedAt ? toDate(r.deletedAt, now) : null,
  };
}

export function parseBackupJson(text: string): Note[] {
  const data: unknown = JSON.parse(text);
  const list = Array.isArray(data) ? data : (data as Partial<Backup>)?.notes;
  if (!Array.isArray(list)) throw new Error('El archivo JSON no tiene una lista de notas.');
  return list.map(reviveNote).filter((n): n is Note => n !== null);
}

// ---------------------------------------------------------------------------
// Markdown con frontmatter
// ---------------------------------------------------------------------------

function yamlString(value: string): string {
  return JSON.stringify(value);
}

export function noteToMarkdown(note: Note): string {
  const lines = [
    '---',
    `id: ${note.id}`,
    `title: ${yamlString(note.title)}`,
    `created: ${new Date(note.createdAt).toISOString()}`,
    `updated: ${new Date(note.updatedAt).toISOString()}`,
  ];
  if (note.tags?.length) lines.push(`tags: [${note.tags.map(yamlString).join(', ')}]`);
  if (note.color && note.color !== 'servilleta') lines.push(`color: ${note.color}`);
  if (note.pinned) lines.push('pinned: true');
  if (note.archived) lines.push('archived: true');
  lines.push('---', '');
  return `${lines.join('\n')}${note.body}${note.body.endsWith('\n') ? '' : '\n'}`;
}

function parseYamlValue(raw: string): unknown {
  const value = raw.trim();
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value.startsWith('"')) {
    try {
      return JSON.parse(value);
    } catch {
      return value.slice(1, -1);
    }
  }
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replace(/''/g, "'");
  if (value.startsWith('[') && value.endsWith(']')) {
    return value
      .slice(1, -1)
      .split(',')
      .map((v) => parseYamlValue(v))
      .filter((v) => v !== '');
  }
  return value;
}

/** Parser mínimo de frontmatter: `clave: valor`, strings, booleanos y listas en línea o con guiones. */
export function parseFrontmatter(text: string): { data: Record<string, unknown>; body: string } {
  const normalized = text.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return { data: {}, body: normalized };
  const data: Record<string, unknown> = {};
  let listKey: string | null = null;
  for (const line of match[1].split('\n')) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      (data[listKey] as unknown[]).push(parseYamlValue(item[1]));
      continue;
    }
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    if (kv[2] === '') {
      listKey = kv[1];
      data[listKey] = [];
    } else {
      listKey = null;
      data[kv[1]] = parseYamlValue(kv[2]);
    }
  }
  return { data, body: normalized.slice(match[0].length).replace(/^\n/, '') };
}

/** Convierte un archivo `.md` en nota. El título sale del frontmatter, del primer `# ` o del nombre. */
export function markdownToNote(text: string, filename = ''): Note {
  const { data, body } = parseFrontmatter(text);
  const fileTitle = filename.replace(/^.*\//, '').replace(/\.(md|markdown|txt)$/i, '');
  let title = typeof data.title === 'string' ? data.title : '';
  let content = body;
  if (!title) {
    const heading = body.match(/^#\s+(.+)\n?/);
    if (heading) {
      title = heading[1].trim();
      content = body.slice(heading[0].length).replace(/^\n/, '');
    } else {
      title = fileTitle;
    }
  }
  const now = new Date();
  const createdAt = toDate(data.created ?? data.createdAt, now);
  return createNote({
    ...(typeof data.id === 'string' && data.id ? { id: data.id } : {}),
    title,
    body: content.replace(/\n$/, ''),
    createdAt,
    updatedAt: toDate(data.updated ?? data.updatedAt, createdAt),
    pinned: data.pinned === true,
    archived: data.archived === true,
    color: isNoteColor(data.color) ? data.color : undefined,
  });
}

/** Nombre de archivo seguro y único para cada nota. */
export function markdownFilename(note: Note, used: Set<string>): string {
  const base =
    (note.title || 'Sin título')
      .normalize('NFC')
      .replace(/[\\/:*?"<>|#^[\]]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80) || 'nota';
  let name = `${base}.md`;
  let i = 2;
  while (used.has(name.toLowerCase())) name = `${base} (${i++}).md`;
  used.add(name.toLowerCase());
  return name;
}

/** ZIP con un `.md` por nota; archivadas en `Archivo/`. La papelera no se exporta. */
export function toMarkdownZip(notes: Note[]): Uint8Array {
  const files: Record<string, Uint8Array> = {};
  const used = new Set<string>();
  for (const note of notes) {
    if (note.deletedAt) continue;
    const name = markdownFilename(note, used);
    files[note.archived ? `MinguitoD/Archivo/${name}` : `MinguitoD/${name}`] = strToU8(noteToMarkdown(note));
  }
  return zipSync(files, { level: 6 });
}

// ---------------------------------------------------------------------------
// Import de archivos sueltos
// ---------------------------------------------------------------------------

export interface ImportFile {
  name: string;
  /** Contenido como texto (json, md) o bytes (zip). */
  data: string | Uint8Array;
}

export function parseImportFiles(files: ImportFile[]): { notes: Note[]; skipped: string[] } {
  const notes: Note[] = [];
  const skipped: string[] = [];
  for (const file of files) {
    const name = file.name.toLowerCase();
    try {
      if (name.endsWith('.zip')) {
        const bytes = typeof file.data === 'string' ? strToU8(file.data) : file.data;
        const entries = unzipSync(bytes, { filter: (f) => /\.(md|markdown|json)$/i.test(f.name) });
        const inner = Object.entries(entries)
          .filter(([path]) => !path.split('/').some((p) => p.startsWith('.') || p === '__MACOSX'))
          .map(([path, content]) => ({ name: path, data: strFromU8(content) }));
        const result = parseImportFiles(inner);
        notes.push(...result.notes);
        skipped.push(...result.skipped);
      } else {
        const text = typeof file.data === 'string' ? file.data : strFromU8(file.data);
        if (name.endsWith('.json')) notes.push(...parseBackupJson(text));
        else if (/\.(md|markdown|txt)$/.test(name)) notes.push(markdownToNote(text, file.name));
        else skipped.push(file.name);
      }
    } catch {
      skipped.push(file.name);
    }
  }
  return { notes, skipped };
}
