// Autocompletado del editor: [[ (notas), # (etiquetas) y / (magic commands).
import type { Completion, CompletionContext, CompletionResult, CompletionSource } from '@codemirror/autocomplete';
import { snippetCompletion } from '@codemirror/autocomplete';
import type { Note } from '@/lib/types';
import { searchNotes } from '@/lib/search';
import { dailyNoteTitle } from '@/lib/notes';

export interface CompletionData {
  /** Notas vigentes (sin papelera), excluida la que se está editando. */
  notes: () => Note[];
  /** Etiquetas existentes. */
  tags: () => string[];
}

/** `[[` → títulos de notas, filtrados con Fuse.js. Inserta `[[Título]]`. */
export function wikilinkSource(data: CompletionData): CompletionSource {
  return (ctx: CompletionContext): CompletionResult | null => {
    const match = ctx.matchBefore(/\[\[[^\[\]\n]*$/);
    if (!match) return null;
    const query = match.text.slice(2);
    const notes = data.notes().filter((n) => n.title.trim());
    const ranked = query ? searchNotes(notes, query) : notes.slice(0, 30);
    const after = ctx.state.sliceDoc(ctx.pos, ctx.pos + 2);
    const closing = after === ']]' ? '' : ']]';
    const options: Completion[] = ranked.slice(0, 30).map((note) => ({
      label: note.title,
      detail: note.archived ? 'archivada' : undefined,
      apply: `${note.title}${closing}`,
      type: 'text',
    }));
    if (query.trim() && !notes.some((n) => n.title.trim().toLowerCase() === query.trim().toLowerCase())) {
      options.push({ label: query.trim(), detail: 'nota nueva', apply: `${query.trim()}${closing}`, boost: -99 });
    }
    return { from: match.from + 2, options, filter: false };
  };
}

/** `#` al inicio o tras un espacio → etiquetas existentes. */
export function tagSource(data: CompletionData): CompletionSource {
  return (ctx: CompletionContext): CompletionResult | null => {
    const match = ctx.matchBefore(/(?:^|[\s(])#[\p{L}\p{N}_\-/]*$/u);
    if (!match) return null;
    const hashAt = match.text.lastIndexOf('#');
    // `# ` a inicio de línea es un encabezado, no una etiqueta.
    if (match.text.length - hashAt === 1 && !ctx.explicit) return null;
    const options = data.tags().map((tag) => ({ label: tag, type: 'keyword' }));
    if (options.length === 0) return null;
    return { from: match.from + hashAt + 1, options, validFor: /^[\p{L}\p{N}_\-/]*$/u };
  };
}

function today(): string {
  return dailyNoteTitle();
}

function now(): string {
  return new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

interface SlashCommand {
  label: string;
  detail: string;
  /** Snippet con placeholders `${}` o función que devuelve texto. */
  template: string | (() => string);
}

export const SLASH_COMMANDS: SlashCommand[] = [
  { label: 'checklist', detail: 'Lista de tareas', template: '- [ ] ${tarea}' },
  { label: 'titulo', detail: 'Encabezado', template: '## ${Título}' },
  { label: 'tabla', detail: 'Tabla de 2 columnas', template: '| ${Columna} | ${Columna} |\n| --- | --- |\n| ${} | ${} |' },
  { label: 'codigo', detail: 'Bloque de código', template: '```${lenguaje}\n${}\n```' },
  { label: 'cita', detail: 'Cita', template: '> ${texto}' },
  { label: 'enlace', detail: 'Enlace a otra nota', template: '[[${Nota}]]' },
  { label: 'link', detail: 'Enlace web', template: '[${texto}](${https://})' },
  { label: 'separador', detail: 'Línea horizontal', template: '---\n' },
  { label: 'fecha', detail: 'Fecha de hoy', template: () => today() },
  { label: 'hora', detail: 'Hora actual', template: () => now() },
  {
    label: 'reunion',
    detail: 'Plantilla: reunión',
    template: () => `## Reunión ${today()}\n\n**Participantes:** \${}\n\n### Temas\n- \${}\n\n### Pendientes\n- [ ] \${}`,
  },
  {
    label: 'diario',
    detail: 'Plantilla: nota diaria',
    template: () => `## ${today()}\n\n### Para hoy\n- [ ] \${}\n\n### Notas\n\${}`,
  },
  {
    label: 'compras',
    detail: 'Plantilla: lista de compras',
    template: '- [ ] yerba\n- [ ] ${}\n\n#compras',
  },
];

/** `/` al inicio de línea → comandos que insertan Markdown. */
export function slashSource(): CompletionSource {
  return (ctx: CompletionContext): CompletionResult | null => {
    const match = ctx.matchBefore(/^\s*\/[\p{L}]*$/u);
    if (!match) return null;
    const slashAt = match.from + match.text.indexOf('/');
    const options = SLASH_COMMANDS.map((cmd) =>
      snippetCompletion(typeof cmd.template === 'string' ? cmd.template : cmd.template(), {
        label: `/${cmd.label}`,
        detail: cmd.detail,
        type: 'function',
      }),
    );
    return { from: slashAt, options, validFor: /^\/[\p{L}]*$/u };
  };
}
