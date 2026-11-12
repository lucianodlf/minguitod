// Core data types for the notes app

/** Colores de nota ("papelitos"). Paleta cerrada: ver DESIGN.md. */
export const NOTE_COLORS = [
  'servilleta',
  'boleto',
  'manteca',
  'madera',
  'mate',
  'celeste',
  'lila',
  'tiza',
] as const;

export type NoteColor = (typeof NOTE_COLORS)[number];

export const NOTE_COLOR_LABELS: Record<NoteColor, string> = {
  servilleta: 'Servilleta',
  boleto: 'Boleto',
  manteca: 'Manteca',
  madera: 'Madera',
  mate: 'Mate',
  celeste: 'Celeste',
  lila: 'Lila',
  tiza: 'Tiza',
};

export interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
  pinned?: boolean;
  /** Color del papelito; ausente = 'servilleta'. */
  color?: NoteColor;
  /** Etiquetas materializadas desde los `#tag` del body (ver tags.ts). */
  tags?: string[];
  archived?: boolean;
  /** Soft delete: la nota está en la papelera desde esta fecha. Base del sync futuro. */
  deletedAt?: Date | null;
}

export type NoteView = 'notes' | 'archive' | 'trash';

export interface AppSettings {
  maxNoteHeight: number; // in pixels
  theme: 'light' | 'dark' | 'system';
  viewMode: 'grid' | 'list';
  /** Mostrar números de línea en el editor. */
  lineNumbers: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  maxNoteHeight: 320,
  theme: 'system',
  viewMode: 'grid',
  lineNumbers: false,
};

/** Días que una nota permanece en la papelera antes de borrarse (como Keep). */
export const TRASH_RETENTION_DAYS = 7;

export function isNoteColor(value: unknown): value is NoteColor {
  return typeof value === 'string' && (NOTE_COLORS as readonly string[]).includes(value);
}
