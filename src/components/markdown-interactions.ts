// Delegación de clicks dentro de Markdown renderizado (tarjetas y vista previa).
import type React from 'react';

export interface MarkdownHandlers {
  onToggleTask?: (line: number) => void;
  onTag?: (tag: string) => void;
  onWikilink?: (target: string) => void;
}

/**
 * Procesa un click sobre HTML generado por `renderMarkdown`. Devuelve true si el click
 * fue sobre un elemento interactivo (checkbox, etiqueta, wikilink o enlace externo).
 */
export function handleMarkdownClick(event: React.MouseEvent, handlers: MarkdownHandlers): boolean {
  const target = event.target as HTMLElement;

  const checkbox = target.closest<HTMLInputElement>('input.task-list-item-checkbox');
  if (checkbox) {
    event.stopPropagation();
    const line = Number(checkbox.dataset.taskLine);
    if (handlers.onToggleTask && Number.isInteger(line) && line >= 0) handlers.onToggleTask(line);
    else event.preventDefault();
    return true;
  }

  const tag = target.closest<HTMLAnchorElement>('a.md-tag');
  if (tag) {
    event.preventDefault();
    event.stopPropagation();
    if (tag.dataset.tag) handlers.onTag?.(tag.dataset.tag);
    return true;
  }

  const wikilink = target.closest<HTMLAnchorElement>('a.wikilink');
  if (wikilink) {
    event.preventDefault();
    event.stopPropagation();
    if (wikilink.dataset.wikilink) handlers.onWikilink?.(wikilink.dataset.wikilink);
    return true;
  }

  if (target.closest('a[href]')) {
    event.stopPropagation(); // enlace externo: que lo maneje el navegador
    return true;
  }

  return false;
}
