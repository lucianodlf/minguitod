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

Lightweight reads (~100-500 tokens) for navigation:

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

# Proyecto: NotesMD

## Stack

| Capa | Tecnología |
|---|---|
| Runtime | Node.js v22+ + **pnpm** |
| Framework | Next.js 16 + React 19 + TypeScript 5.9 |
| Estado global | Zustand v5 |
| Markdown | **markdown-it** (único parser, `html: false`) |
| Búsqueda | **Fuse.js** (fuzzy, pesos: title 0.5, body 0.3) |
| Persistencia | IndexedDB via `idb` — DB: `notes-app-db` |
| Editor | CodeMirror 6 |
| CSS | Tailwind CSS 4 + @tailwindcss/typography |
| Tests | **Jest** + Testing Library (config: `jest.config.js`) |

## Comandos

```bash
pnpm dev          # Servidor de desarrollo
pnpm build        # Build de producción
pnpm typecheck    # TypeScript sin errores
pnpm lint         # ESLint
pnpm test         # Jest
pnpm test:watch   # Jest en watch mode
```

## Decisiones clave

- **Markdown-it** es el único parser de markdown. No usar `react-markdown` ni `marked`.
- **XSS:** `html: false` en markdown-it es suficiente en esta etapa. Si se necesita `html: true`, implementar DOMPurify.
- **Tests:** `jest.config.js` usa `next/jest` — no requiere configuración adicional para path aliases ni transforms.
- **Documentación:** `docs/ROADMAP.md` registra mejoras futuras. No existe `TECHNICAL_DOCUMENTATION.md`.
- **Package manager:** solo pnpm. Lockfile: `pnpm-lock.yaml`.
