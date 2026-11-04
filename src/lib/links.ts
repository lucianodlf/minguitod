// Enlaces entre notas compatibles con Obsidian: [[Título]], [[Título|alias]], [[Título#Sección]].
import type { Note } from './types';
import { stripCode } from './tags';

export interface Wikilink {
  /** Título de la nota destino (sin alias ni sección). */
  target: string;
  /** Sección (`#heading`) opcional. */
  heading?: string;
  /** Texto visible (alias o target). */
  label: string;
}

const WIKILINK_PATTERN = /\[\[([^\[\]\n]+?)\]\]/g;

/** Parsea el contenido entre `[[` y `]]`. Devuelve null si no hay destino. */
export function parseWikilink(inner: string): Wikilink | null {
  const [targetPart, ...aliasParts] = inner.split('|');
  const alias = aliasParts.join('|').trim();
  const [rawTarget, ...headingParts] = targetPart.split('#');
  const target = rawTarget.trim();
  const heading = headingParts.join('#').trim() || undefined;
  if (!target && !heading) return null;
  return { target, heading, label: alias || targetPart.trim() };
}

/** Extrae los wikilinks del body (ignora bloques de código). */
export function extractWikilinks(body: string): Wikilink[] {
  const links: Wikilink[] = [];
  for (const match of stripCode(body).matchAll(WIKILINK_PATTERN)) {
    const link = parseWikilink(match[1]);
    if (link?.target) links.push(link);
  }
  return links;
}

/** Clave de comparación de títulos: Obsidian resuelve sin distinguir mayúsculas. */
export function titleKey(title: string): string {
  return title.trim().toLocaleLowerCase('es');
}

/** Busca la nota cuyo título coincide con el destino del enlace. */
export function resolveWikilink<T extends Pick<Note, 'title'>>(notes: T[], target: string): T | undefined {
  const key = titleKey(target);
  return notes.find((n) => titleKey(n.title) === key);
}

/** Notas que enlazan a `note` (por título), excluyendo la propia nota. */
export function getBacklinks<T extends Pick<Note, 'id' | 'title' | 'body'>>(notes: T[], note: Pick<Note, 'id' | 'title'>): T[] {
  const key = titleKey(note.title);
  if (!key) return [];
  return notes.filter(
    (n) => n.id !== note.id && extractWikilinks(n.body).some((l) => titleKey(l.target) === key),
  );
}
