---
title: MinguitoD
mode: versioned         # versioned | local
session_hours: 8        # horas de una sesión de trabajo típica en este proyecto
decisions: light        # light (una línea en decisions.md) | madr (un archivo por decisión)
created: 2026-10-28
updated: 2026-10-28
---

# MinguitoD

## Qué es
App web de notas Markdown, local-first y 100% client-side (Next.js 16, React 19, CodeMirror 6, IndexedDB, Fuse.js). Continuación de NotesMD (`~/Projects/notesmd/`, README: "evolucionando a MinguitoD"); mismo remoto `git@github.com:lucianodlf/notesmd.git`.


## Para quién y contexto
Uso personal, quizás de otras personas. Inspirada en Google Keep ("le sobran cosas y le faltan otras"). También es un proyecto para explorar el desarrollo con agentes.


## Problemas que resuelve
Tomar notas rápidas en Markdown con búsqueda fuzzy y guardado automático, ajustado a medida (sin lo que sobra de Keep).


## Restricciones
- Stack y decisiones en `CLAUDE.md` (markdown-it único parser con `html: false`, acceso a IndexedDB solo en `src/lib/db.ts`, mutación de estado solo en `src/lib/store.ts`, solo pnpm).
- CI en `.github/workflows/ci.yml`: lint, typecheck, test:ci, build.


## No-objetivos

## Estructura del producto
- `src/lib/`: dominio (types, db, store, search, markdown).
- `src/components/` y `src/components/ui/` (shadcn/ui): UI.
- `docs/`: `ROADMAP.md` (mejoras previas), `research-ui-supabase-features.md` (propuesta de fases), `research-ci-cd-github-actions.md`.
- `.agents/working-context/`: `research.md` (alineación de stack de NotesMD, feb-2026, histórico) y `ROADMAP-generalista-ideas.md` (ideas de otro agente, sin revisar).

<!-- Carpetas principales del repo y qué contienen. Solo lo que no se deduce mirando. -->

## Convenciones locales
| Módulo | Usa |
|---|---|
<!-- Reemplazos de módulos de la convención WP. Ejemplos:
     | commits | `.agents/working-progress/knowledge/commits-local.md` |
     | registro | `registro-de-sesiones/` (formato propio, no usar log/) |
     Herramientas del proyecto (gitnexus, graphify, MCP) con una línea de cuándo usarlas.
     Si algo debe cumplirse en toda la sesión, va además al CLAUDE.md del proyecto. -->
