// Markdown rendering utilities — instancia única de markdown-it con plugins propios:
// checklists (`- [ ]`), etiquetas (`#tag`) y wikilinks (`[[Nota]]`).
import MarkdownIt from 'markdown-it';
import type StateInline from 'markdown-it/lib/rules_inline/state_inline.mjs';
import type StateCore from 'markdown-it/lib/rules_core/state_core.mjs';
import type Token from 'markdown-it/lib/token.mjs';
import { parseWikilink } from './links';
import { normalizeTag, TAG_CHAR } from './tags';

export interface RenderEnv {
  /** Devuelve true si existe una nota con ese título (para marcar enlaces rotos). */
  wikilinkExists?: (target: string) => boolean;
  /** Oculta el último párrafo si solo contiene #etiquetas (las tarjetas ya las muestran como chips). */
  hideTrailingTags?: boolean;
}

const md = new MarkdownIt({
  html: false, // Disable HTML tags for security
  linkify: true, // Auto-convert URLs to links
  typographer: true, // Enable smart quotes and other typographic replacements
  breaks: true, // Un salto de línea es un salto de línea, como en Keep
});

const escapeHtml = md.utils.escapeHtml;

// ---------- Wikilinks: [[Título]], [[Título|alias]], [[Título#Sección]] ----------
function wikilinkRule(state: StateInline, silent: boolean): boolean {
  const { src, pos, posMax } = state;
  if (src.charCodeAt(pos) !== 0x5b /* [ */ || src.charCodeAt(pos + 1) !== 0x5b) return false;
  const end = src.indexOf(']]', pos + 2);
  if (end < 0 || end > posMax) return false;
  const inner = src.slice(pos + 2, end);
  if (!inner || inner.includes('\n') || inner.includes('[')) return false;
  const link = parseWikilink(inner);
  if (!link) return false;
  if (!silent) {
    const token = state.push('wikilink', 'a', 0);
    token.meta = link;
    token.content = link.label;
  }
  state.pos = end + 2;
  return true;
}

md.inline.ruler.before('link', 'wikilink', wikilinkRule);

md.renderer.rules.wikilink = (tokens, idx, _options, env: RenderEnv) => {
  const { target, heading, label } = tokens[idx].meta as ReturnType<typeof parseWikilink> & object;
  const exists = target ? (env?.wikilinkExists ? env.wikilinkExists(target) : true) : true;
  const attrs = [
    'href="#"',
    'class="wikilink"',
    `data-wikilink="${escapeHtml(target)}"`,
    heading ? `data-heading="${escapeHtml(heading)}"` : '',
    `data-missing="${exists ? 'false' : 'true'}"`,
    exists ? '' : 'title="La nota no existe: clic para crearla"',
  ].filter(Boolean);
  return `<a ${attrs.join(' ')}>${escapeHtml(label)}</a>`;
};

// ---------- Etiquetas: #tag ----------
function isTagBoundary(code: number | undefined): boolean {
  return code === undefined || code === 0x20 || code === 0x0a || code === 0x09 || code === 0x28 /* ( */;
}

function tagRule(state: StateInline, silent: boolean): boolean {
  const { src, pos, posMax } = state;
  if (src.charCodeAt(pos) !== 0x23 /* # */) return false;
  if (!isTagBoundary(pos > 0 ? src.charCodeAt(pos - 1) : undefined)) return false;
  let end = pos + 1;
  while (end < posMax && TAG_CHAR.test(src[end])) end += 1;
  const raw = src.slice(pos + 1, end);
  if (!raw || !/\p{L}/u.test(raw)) return false;
  if (!silent) {
    const token = state.push('note_tag', 'a', 0);
    token.content = raw;
  }
  state.pos = end;
  return true;
}

md.inline.ruler.before('emphasis', 'note_tag', tagRule);

md.renderer.rules.note_tag = (tokens, idx) => {
  const raw = tokens[idx].content;
  return `<a href="#" class="md-tag" data-tag="${escapeHtml(normalizeTag(raw))}">#${escapeHtml(raw)}</a>`;
};

// ---------- Checklists: - [ ] / - [x] ----------
const TASK_PREFIX = /^\[([ xX])\]\s+/;

function findParentList(tokens: Token[], itemIndex: number): Token | undefined {
  const level = tokens[itemIndex].level - 1;
  for (let i = itemIndex - 1; i >= 0; i -= 1) {
    const t = tokens[i];
    if (t.level === level && (t.type === 'bullet_list_open' || t.type === 'ordered_list_open')) return t;
  }
  return undefined;
}

function taskListRule(state: StateCore): void {
  const tokens = state.tokens;
  for (let i = 2; i < tokens.length; i += 1) {
    const inline = tokens[i];
    if (inline.type !== 'inline') continue;
    if (tokens[i - 1].type !== 'paragraph_open' || tokens[i - 2].type !== 'list_item_open') continue;
    const first = inline.children?.[0];
    if (!first || first.type !== 'text') continue;
    const match = first.content.match(TASK_PREFIX);
    if (!match) continue;

    const item = tokens[i - 2];
    const checked = match[1] !== ' ';
    const line = item.map?.[0] ?? -1;
    first.content = first.content.slice(match[0].length);

    const checkbox = new state.Token('task_checkbox', 'input', 0);
    checkbox.meta = { checked, line };
    inline.children!.unshift(checkbox);

    item.attrJoin('class', 'task-list-item');
    item.attrSet('data-checked', String(checked));
    const list = findParentList(tokens, i - 2);
    if (list && !(list.attrGet('class') ?? '').includes('contains-task-list')) {
      list.attrJoin('class', 'contains-task-list');
    }
  }
}

md.core.ruler.after('inline', 'task_lists', taskListRule);

// Párrafo final compuesto solo por #etiquetas: se omite cuando env.hideTrailingTags.
function trailingTagsRule(state: StateCore): void {
  if (!(state.env as RenderEnv | undefined)?.hideTrailingTags) return;
  const tokens = state.tokens;
  const n = tokens.length;
  if (n < 3 || tokens[n - 1].type !== 'paragraph_close' || tokens[n - 3].type !== 'paragraph_open') return;
  if (tokens[n - 3].level !== 0) return;
  const children = tokens[n - 2].children ?? [];
  const onlyTags =
    children.some((c) => c.type === 'note_tag') &&
    children.every((c) => c.type === 'note_tag' || c.type === 'softbreak' || (c.type === 'text' && !c.content.trim()));
  if (onlyTags) tokens.splice(n - 3, 3);
}

md.core.ruler.after('task_lists', 'trailing_tags', trailingTagsRule);

md.renderer.rules.task_checkbox = (tokens, idx) => {
  const { checked, line } = tokens[idx].meta as { checked: boolean; line: number };
  return `<input type="checkbox" class="task-list-item-checkbox" data-task-line="${line}"${
    checked ? ' checked' : ''
  } aria-label="${checked ? 'Marcar como pendiente' : 'Marcar como hecha'}">`;
};

// Los enlaces externos se abren en otra pestaña (la app es una SPA de una sola vista).
const defaultLinkOpen =
  md.renderer.rules.link_open ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const href = tokens[idx].attrGet('href') ?? '';
  if (/^https?:\/\//i.test(href)) {
    tokens[idx].attrSet('target', '_blank');
    tokens[idx].attrSet('rel', 'noopener noreferrer');
  }
  return defaultLinkOpen(tokens, idx, options, env, self);
};

export function renderMarkdown(content: string, env: RenderEnv = {}): string {
  return md.render(content, env);
}

export function generateNotePreview(body: string, maxLength: number = 150): string {
  // Strip markdown syntax for preview
  const plainText = body
    .replace(/```[^\n]*\n([\s\S]*?)```/g, '$1') // Code fences: keep the code, drop the fences
    .replace(/^\s*>\s?/gm, '') // Blockquote markers
    .replace(/(^|\s)#[\p{L}\p{N}_\-/]*\p{L}[\p{L}\p{N}_\-/]*/gu, '$1') // #tags (shown apart)
    .replace(/#{1,6}\s/g, '') // Remove headers
    .replace(/^\s*[-*+]\s+\[[ xX]\]\s+/gm, '') // Remove checklist markers
    .replace(/\*\*(.+?)\*\*/g, '$1') // Remove bold
    .replace(/\*(.+?)\*/g, '$1') // Remove italic
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2') // Wikilink with alias
    .replace(/\[\[([^\]]+)\]\]/g, '$1') // Wikilink
    .replace(/\[(.+?)\]\(.+?\)/g, '$1') // Remove links
    .replace(/`(.+?)`/g, '$1') // Remove inline code
    .replace(/\s+/g, ' ') // Collapse whitespace and newlines
    .trim();

  if (plainText.length <= maxLength) return plainText;
  return plainText.substring(0, maxLength) + '...';
}
