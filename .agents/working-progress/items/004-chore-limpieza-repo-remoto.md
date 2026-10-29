---
id: "004"
title: Limpieza del repo y reconciliación del remoto
type: chore
status: verify          # backlog | todo | doing | verify | done | blocked | dropped
priority: alta          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: S                 # S = 1 sesión | M = 2-3 | L = épica
parent: "003"
depends_on: []
blocked_by:
ref: ["001"]
sessions: 1             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-10-28
closed:
---

# [004] Limpieza del repo y reconciliación del remoto

## Contexto
`main` está 6 commits adelante de `origin/main` y divergió de `~/Projects/notesmd/` (ver [001] C2); sin resolverlo no se puede pushear ni correr el deploy por Actions. Además quedan restos de herramientas y documentos desconectados del stack, detallados en `.agents/working-progress/items/002-research-stack-deploy-aws/research.md` (Estado del repo).

## Alcance
1. Reconciliar con `origin/main` y `~/Projects/notesmd/` (traer logo, `icon.svg` y lo que corresponda del README) y decidir el nombre del repo remoto (`notesmd` o renombrar a `minguitod`).
2. Commitear los borrados de `.serena/` y `.agents/working-context/`; quitar `.claude/skills/gitnexus/`, la línea `.gitnexus` de `.gitignore`, `.claude/worktrees/` y permisos viejos de `.claude/settings.local.json`.
3. Quitar `.github/workflows/claude.yml` y `.github/workflows/claude-code-review.yml`.
4. README como MinguitoD, sin el link a Vercel; `CHANGELOG.md` corregido para que release-please lo continúe.
5. Decidir destino de `docs/research-ci-cd-github-actions.md` y `docs/research-ui-supabase-features.md` (proceso, no producto).
6. Retirar el proyecto de Vercel (acción manual del usuario en el dashboard).

## Criterios de aceptación
- [x] C1 `git push` a `origin/main` fast-forward sin perder commits de ninguno de los dos directorios.
- [x] C2 Sin archivos de herramientas que no se usan (Serena, gitnexus, workflows de Claude, worktrees).
- [x] C3 README y CHANGELOG describen MinguitoD y el estado real.
- [x] C4 `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` pasa.

## Fuera de alcance
- Cambios de código de la app.
- Workflows nuevos (van en [007]).

## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: partial
- Evidencia: `git merge origin/main` resuelto (código de `src/` y `docs/ROADMAP.md` con la versión de MinguitoD, `src/app/icon.svg` y logo traídos); `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` pasa (40 tests). C1: `main` contiene `origin/main`, por lo que el push es fast-forward (no se ejecutó el push).
- Señales de desvío: el header con logo y los ajustes responsive de `origin/main` no se aplicaron (código de la app, fuera de alcance); quedaron en `.agents/working-progress/INBOX.md`. Sin tests tocados.
- Pendiente manual (usuario): hacer `git push` y retirar el proyecto de Vercel en el dashboard; renombrar el repo a `minguitod` en GitHub si se quiere (ver `.agents/working-progress/knowledge/decisions.md`).

## Cierre
<!-- La completa /wp-done: 2-3 líneas, commits, knowledge actualizado, futures. -->
