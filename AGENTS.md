# Development Guidelines for AI Agents

> Para el stack, comandos y decisiones técnicas del proyecto, ver `CLAUDE.md`.

## Code Style Guidelines

### Imports & Organization
- Usar path aliases: `@/lib`, `@/components`, `@/app`
- React imports primero, luego third-party, luego relativos
- Usar `type` keyword para type imports: `import type { Note }`

### Component Patterns
- **Server vs Client**: Default a Server Components; agregar `'use client'` solo cuando se necesiten hooks o event handlers
- **Naming**: PascalCase para componentes, camelCase para funciones
- **Props**: Interfaces TypeScript con sufijo `Props` (ej: `NoteEditorProps`)
- **Exports**: `export function Name()` — no arrow functions para componentes

### Naming Conventions
- **Variables**: camelCase (`noteId`, `isOpen`, `handleSave`)
- **Constantes**: UPPER_SNAKE_CASE (`DEFAULT_SETTINGS`)
- **Event handlers**: prefijo `handle` (`handleSave`, `handleDelete`)
- **Booleans**: prefijo `is`/`has` (`isOpen`, `isPinned`)

### Styling
- Tailwind CSS 4 con soporte dark mode via `dark:` prefix
- No usar inline styles

### Error Handling
- try/catch para operaciones async
- Return early para validaciones: `if (!title) return;`
- Errores de IndexedDB: degradación graceful (log a consola)

## Patrones Importantes

1. **Autosave**: Debounce de 800ms en `NoteEditor.tsx`
2. **Dark Mode**: Aplicado via `document.documentElement.classList` — el store lo maneja automáticamente en `updateSettings()`
3. **Keyboard Shortcuts**: Ctrl+K búsqueda, Ctrl+P preview, Esc cerrar
4. **Note IDs**: `crypto.randomUUID()` al abrir el editor
5. **Click Outside**: Modals se cierran con ref checks sobre el backdrop

## Memory Bank

- Actualizar `.kilocode/rules/memory-bank/context.md` después de cambios significativos
- Mejoras futuras en `docs/ROADMAP.md`

<!-- gitnexus:start -->
# GitNexus MCP

This project is indexed by GitNexus as **notesmd** (86 symbols, 133 relationships, 3 execution flows).

GitNexus provides a knowledge graph over this codebase — call chains, blast radius, execution flows, and semantic search.

## Always Start Here

For any task involving code understanding, debugging, impact analysis, or refactoring, you must:

1. **Read `gitnexus://repo/{name}/context`** — codebase overview + check index freshness
2. **Match your task to a skill below** and **read that skill file**
3. **Follow the skill's workflow and checklist**

> If step 1 warns the index is stale, run `npx gitnexus analyze` in the terminal first.

## Skills

| Task | Read this skill file |
|------|---------------------|
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus/exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus/impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus/debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus/refactoring/SKILL.md` |

## Tools Reference

| Tool | What it gives you |
|------|-------------------|
| `query` | Process-grouped code intelligence — execution flows related to a concept |
| `context` | 360-degree symbol view — categorized refs, processes it participates in |
| `impact` | Symbol blast radius — what breaks at depth 1/2/3 with confidence |
| `detect_changes` | Git-diff impact — what do your current changes affect |
| `rename` | Multi-file coordinated rename with confidence-tagged edits |
| `cypher` | Raw graph queries (read `gitnexus://repo/{name}/schema` first) |
| `list_repos` | Discover indexed repos |

## Resources Reference

| Resource | Content |
|----------|---------|
| `gitnexus://repo/{name}/context` | Stats, staleness check |
| `gitnexus://repo/{name}/clusters` | All functional areas with cohesion scores |
| `gitnexus://repo/{name}/cluster/{clusterName}` | Area members |
| `gitnexus://repo/{name}/processes` | All execution flows |
| `gitnexus://repo/{name}/process/{processName}` | Step-by-step trace |
| `gitnexus://repo/{name}/schema` | Graph schema for Cypher |

## Graph Schema

**Nodes:** File, Function, Class, Interface, Method, Community, Process
**Edges (via CodeRelation.type):** CALLS, IMPORTS, EXTENDS, IMPLEMENTS, DEFINES, MEMBER_OF, STEP_IN_PROCESS

```cypher
MATCH (caller)-[:CodeRelation {type: 'CALLS'}]->(f:Function {name: "myFunc"})
RETURN caller.name, caller.filePath
```

<!-- gitnexus:end -->
