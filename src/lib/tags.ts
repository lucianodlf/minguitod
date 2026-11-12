// Etiquetas inline estilo Obsidian: `#tag` y `#proyecto/subtema`.
// Las etiquetas se materializan en `Note.tags` al guardar (ver store.ts).

/** Caracteres válidos dentro de una etiqueta (letras, números, `_`, `-`, `/`). */
export const TAG_CHAR = /[\p{L}\p{N}_\-/]/u;

const TAG_PATTERN = /(^|[\s(])#([\p{L}\p{N}_\-/]*\p{L}[\p{L}\p{N}_\-/]*)/gu;
const FENCED_CODE = /(^|\n)(```|~~~)[^\n]*\n[\s\S]*?(\n\2[^\n]*(?=\n|$)|$)/g;
const INLINE_CODE = /`[^`\n]*`/g;

/** Normaliza una etiqueta: minúsculas y sin `/` final. */
export function normalizeTag(tag: string): string {
  return tag.replace(/\/+$/, '').toLowerCase();
}

/** Quita bloques e inline de código para no extraer `#` de ejemplos. */
export function stripCode(body: string): string {
  return body.replace(FENCED_CODE, '$1').replace(INLINE_CODE, '');
}

/**
 * Extrae las etiquetas del body. Requiere al menos una letra (`#123` no es etiqueta,
 * igual que en Obsidian) y que el `#` vaya al inicio o después de un espacio
 * (`# Título` y `url#ancla` no cuentan).
 */
export function extractTags(body: string): string[] {
  const found = new Set<string>();
  for (const match of stripCode(body).matchAll(TAG_PATTERN)) {
    const tag = normalizeTag(match[2]);
    if (tag) found.add(tag);
  }
  return [...found].sort((a, b) => a.localeCompare(b, 'es'));
}

/** Cuenta cuántas notas usan cada etiqueta, ordenado alfabéticamente. */
export function countTags(notes: { tags?: string[] }[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const note of notes) {
    for (const tag of note.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => a.tag.localeCompare(b.tag, 'es'));
}

/** Una nota tiene la etiqueta si coincide exacta o es una subetiqueta (`#a` incluye `#a/b`). */
export function hasTag(tags: string[] | undefined, tag: string): boolean {
  const target = normalizeTag(tag);
  return (tags ?? []).some((t) => t === target || t.startsWith(`${target}/`));
}
