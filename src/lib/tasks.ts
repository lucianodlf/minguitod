// Checklists Markdown: `- [ ] tarea` / `- [x] hecha`.

const TASK_LINE = /^(\s*(?:[-*+]|\d+[.)])\s+\[)([ xX])(\].*)$/;

/** Invierte el estado del checkbox en la línea `line` (0-based). Si no es una tarea, no cambia nada. */
export function toggleTaskAtLine(body: string, line: number): string {
  const lines = body.split('\n');
  const current = lines[line];
  if (current === undefined) return body;
  const match = current.match(TASK_LINE);
  if (!match) return body;
  const next = match[2] === ' ' ? 'x' : ' ';
  lines[line] = `${match[1]}${next}${match[3]}`;
  return lines.join('\n');
}

/** Progreso de las tareas de una nota (para mostrar "3/5" en la tarjeta). */
export function taskProgress(body: string): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const line of body.split('\n')) {
    const match = line.match(TASK_LINE);
    if (!match) continue;
    total += 1;
    if (match[2] !== ' ') done += 1;
  }
  return { done, total };
}

/** Convierte texto plano en checklist (una tarea por línea no vacía). */
export function toChecklist(text: string): string {
  return text
    .split('\n')
    .map((line) => (line.trim() && !TASK_LINE.test(line) ? `- [ ] ${line.replace(/^\s*[-*+]\s+/, '')}` : line))
    .join('\n');
}
