# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Proyecto: MinguitoD (ex NotesMD)

Notes app, local-first (no backend), 100% client-side (`'use client'`), exportada como sitio estático (`output: "export"` → `out/`). Agilidad de Google Keep + Markdown: colores, checklists, `#tags`, `[[wikilinks]]`, archivo/papelera, PWA offline. Identidad y tokens: `DESIGN.md` (sistema "Papelitos"); producto: `PRODUCT.md`.

## Stack

| Capa | Tecnología |
|---|---|
| Runtime | Node.js v22+ + **pnpm** |
| Framework | Next.js 16.4 + React 19 + TypeScript 5.9 |
| Estado global | Zustand v5 |
| Markdown | **markdown-it** (único parser, `html: false`) |
| Búsqueda | **Fuse.js** (fuzzy, pesos: title 0.5, tags 0.35, body 0.3) |
| Persistencia | IndexedDB via `idb` — DB: `notes-app-db` |
| Editor | CodeMirror 6 |
| CSS | Tailwind CSS 4 + @tailwindcss/typography |
| Tests | **Jest** + Testing Library (config: `jest.config.js`) |

## Comandos

```bash
pnpm install        # Primera vez / tras cambios en package.json
pnpm dev            # Servidor de desarrollo
pnpm build          # Build de producción
pnpm typecheck      # TypeScript sin errores (tsc --noEmit)
pnpm lint           # ESLint
pnpm test           # Jest — todos los tests
pnpm test:watch     # Jest en watch mode
pnpm test:coverage  # Jest con reporte de cobertura
pnpm test -- search.test.ts        # Un solo archivo de test
pnpm test -- -t "nombre del test"  # Un solo test por nombre
```

CI (`.github/workflows/ci.yml`) corre en este orden sobre cada push/PR a `main`: lint → typecheck → test:ci → build. Reproduce ese orden localmente antes de dar algo por terminado.

## Arquitectura

Toda la app vive bajo `src/`, sin capa de backend ni API routes: cada módulo de `src/lib/` es la única fuente de verdad para su dominio, y los componentes solo orquestan.

- `src/lib/types.ts` — `Note` (con `color`, `tags`, `archived`, `deletedAt`), `AppSettings`, `NOTE_COLORS`. Cambios de forma de datos empiezan aquí.
- `src/lib/notes.ts` — funciones puras: `createNote`, `prepareNote` (materializa `tags`), `filterNotes`, papelera (7 días).
- `src/lib/tags.ts`, `links.ts`, `tasks.ts` — `#tags`, `[[wikilinks]]`/backlinks y checklists (puras, testeadas).
- `src/lib/merge.ts` — merge last-write-wins (import hoy, sync mañana). `src/lib/transfer.ts` — export/import JSON, Markdown y ZIP (`fflate`).
- `src/lib/db.ts` — todo el acceso a IndexedDB (`idb`) vive aquí: `getDB`, `getAllNotes`, `saveNote`, `deleteNote`, `getSettings`, `saveSettings`. Nada fuera de este archivo debe tocar IndexedDB directamente.
- `src/lib/store.ts` — Zustand store (`useNotesStore`), único punto de mutación de estado global (notas, settings, búsqueda). Los componentes leen/escriben vía este store, no llaman a `db.ts` directamente.
- `src/lib/search.ts` — `searchNotes()` envuelve Fuse.js con los pesos fijos (title 0.5, tags 0.35, body 0.3).
- `src/lib/markdown.ts` — instancia única de `markdown-it` (`md`) con plugins propios (checklists, `#tags`, wikilinks), `renderMarkdown(body, env)` y `generateNotePreview()`. No instanciar markdown-it en otro lugar. Los clicks sobre ese HTML se delegan con `src/components/markdown-interactions.ts`.
- `src/components/` — `NoteCard`, `NoteEditor` (CodeMirror + preview + backlinks), `editor/completions.ts` (`[[`, `#`, `/`), `QuickCapture`, `Sidebar`, `SearchModal`, `Isotipo`. El editor abierto vive en el store (`editor`, `openEditor`).
- `infra/` — proyecto AWS CDK independiente (propio lockfile, excluido de tsconfig/eslint/jest de la raíz). Nunca ejecutar deploy ni comandos contra la cuenta: el usuario los corre con `infra/scripts/` y `docs/deploy-aws.md`.
- `src/app/` — App Router: `page.tsx` (home/lista), `settings/page.tsx`, `layout.tsx` (root layout + script inline de tema), `globals.css` (tokens CSS + Tailwind).

### Tema (dark mode) — flujo de dos capas

1. **FOUC prevention**: `layout.tsx` inyecta un `<script>` inline que lee `localStorage.getItem('theme')` y aplica `.dark` a `<html>` antes del primer render — no pasa por Zustand ni por IndexedDB (tienen latencia async).
2. **Fuente de verdad persistente**: el tema real vive en `AppSettings.theme` en IndexedDB. `store.ts` (`loadSettings()` y `updateSettings()`) aplica la clase `.dark` al DOM y sincroniza `localStorage.setItem('theme', ...)` cada vez que cambia, para que el script de `layout.tsx` tenga el valor correcto en la próxima carga.

No dupliques la lógica de aplicar el tema en componentes — pasa siempre por el store.

**Tailwind v4 requiere activación explícita de dark mode por clase** (por defecto usa media query). `globals.css` debe tener:
```css
@variant dark (&:where(.dark, .dark *));
```
Sin esa línea, todas las clases `dark:` se ignoran silenciosamente.

Paleta de colores como CSS custom properties en `globals.css`: `--surface-0..2`, `--text-*`, `--accent*`, `--editor-*`, redefinidas dentro de `.dark { }`.

## Context7 MCP — documentación de librerías

Para cualquier duda de API, configuración o versión de las librerías del stack, usar el MCP Context7 (`query-docs`) con estos library IDs — no responder de memoria:

| Librería | Library ID | URL |
|---|---|---|
| Next.js | `/vercel/next.js` | https://context7.com/vercel/next.js |
| React | `/reactjs/react.dev` | https://context7.com/reactjs/react.dev |
| TypeScript | `/microsoft/typescript` | https://context7.com/microsoft/typescript |
| Zustand (v5) | `/pmndrs/zustand` | https://github.com/pmndrs/zustand |
| markdown-it | `/markdown-it/markdown-it` | https://context7.com/markdown-it/markdown-it |
| Fuse.js | `/krisk/fuse` | https://context7.com/krisk/fuse |
| Jest | `/jestjs/jest` | https://context7.com/jestjs/jest |
| Tailwind CSS | `/tailwindlabs/tailwindcss.com` | https://context7.com/tailwindlabs/tailwindcss.com |
| Radix UI | `/radix-ui/website` | https://context7.com/radix-ui/website |
| shadcn/ui | `/websites/ui_shadcn` | https://context7.com/websites/ui_shadcn |
| CodeMirror autocomplete | `/codemirror/autocomplete` | https://context7.com/codemirror/autocomplete |
| Obsidian (formato de links) | `/obsidianmd/obsidian-developer-docs` | https://context7.com/obsidianmd/obsidian-developer-docs |
| AWS CDK | `/aws/aws-cdk` | https://context7.com/aws/aws-cdk |
| Cloudflare | `/cloudflare/cloudflare-docs` | https://context7.com/cloudflare/cloudflare-docs |
| better-auth | `/better-auth/better-auth` | https://context7.com/better-auth/better-auth |
| impeccable | `/pbakaus/impeccable` | https://context7.com/pbakaus/impeccable |

## Decisiones clave

- **Markdown-it** es el único parser de markdown. No usar `react-markdown` ni `marked`.
- **XSS:** `html: false` en markdown-it es suficiente en esta etapa. Si se necesita `html: true`, implementar DOMPurify.
- **Tests:** `jest.config.js` usa `next/jest` + `moduleNameMapper` para `@/` (necesario para `jest.mock('@/lib/db')`). Tests en `__tests__/lib/` y `__tests__/components/`. `jest.setup.ts` agrega `crypto.randomUUID`.
- **Diseño:** colores solo por tokens de `globals.css` (`--note-*`, `--brand`, etc.); no hardcodear hex en componentes salvo el isotipo y los `HighlightStyle` de CodeMirror en `NoteEditor.tsx` (espejan los tokens, mantenerlos en sync).
- **Documentación:** `docs/ROADMAP.md` registra mejoras futuras. Al cerrar un ítem del WP, revisar `docs/ROADMAP.md`: tildar la línea que corresponde o agregarla con el número del ítem (por ejemplo [010]). `.agents/working-progress/knowledge/research-ui-supabase-features.md` contiene la investigación de migración UI (Radix/shadcn), Supabase y features propuestas. No existe `TECHNICAL_DOCUMENTATION.md`.
- **Package manager:** solo pnpm. Lockfile: `pnpm-lock.yaml`.
- Ignorar `.kilocode/` — es boilerplate de un template genérico (menciona Bun, no aplica a este stack).

## AWS (Agent Toolkit)

Rules oficiales de `aws/agent-toolkit-for-aws` (`rules/aws-agent-rules.md`), aplican con el plugin `aws-core` (MCP `aws-mcp`). Si contradicen este archivo, gana este archivo.

- Prefer the AWS MCP Server for AWS interactions: it provides sandboxed execution, observability, and audit logging. If unavailable, use the AWS CLI directly.
- For any AWS task or question (building, configuring, migrating, debugging, or operating a service, writing SDK code, authoring CDK/CloudFormation, or answering how a service works), first call `aws___search_documentation` with topic `agent_skills` and load the matching skill with `aws___retrieve_skill`. Do this even when you believe you know the answer. Prefer the skill's guidance over general knowledge. Skip it only for work that does not involve AWS.
- When uncertain about specific AWS details (API parameters, permissions, limits, error codes), verify against documentation rather than guessing. State uncertainty explicitly if you cannot confirm.
- Before reporting a count, a total, or that something does not exist, read every page of the results and search every Region and scope where it could be. If you could not, say the result is partial and name what you checked.
- To say what a system currently does, read what the runtime uses: the completed deployment, the alias or version that is invoked, the template the stack is running. A newer stored version, a draft, or a description field is not evidence of live behavior.
- Present a cause as confirmed only if data, configuration, or logs you read show it. Label anything else as unverified, and say what you would check next.
- When the user asks a specific question or names a suspected cause, confirm or rule out each cause they raised, and do not offer alternatives your evidence does not support.
- When creating infrastructure, prefer infrastructure-as-code (AWS CDK or CloudFormation) over direct CLI commands.
- When working with infrastructure, follow AWS Well-Architected Framework principles.
- Do not use em dashes in AWS resource names or descriptions. Use hyphens instead.
- Before deciding the AWS account can't hold what the request asks for, look: list the places it could live (S3 buckets, databases, log groups) and read what is there.
- Don't conclude that records are missing from metadata (a creation date, a stored-bytes count) or from one query that failed or came back empty. Read the records another way, across the full time range, before reporting them absent.
- Secrets: MUST load the `aws-secrets-manager` skill first for any secret, credential, API key, token, or password task. MUST NOT call `secretsmanager get-secret-value` or `batch-get-secret-value`, and MUST NOT hit the Secrets Manager Agent daemon directly. MUST use `{{resolve:secretsmanager:secret-id:SecretString:json-key}}` with `asm-exec` so the secret resolves at runtime without entering context.
