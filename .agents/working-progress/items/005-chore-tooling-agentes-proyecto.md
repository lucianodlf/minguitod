---
id: "005"
title: Herramientas de agentes del proyecto (AWS, Cloudflare, Next, Vercel)
type: chore
status: backlog         # backlog | todo | doing | verify | done | blocked | dropped
priority: alta          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: S                 # S = 1 sesión | M = 2-3 | L = épica
parent: "003"
depends_on: ["002"]
blocked_by:
ref: []
sessions: 0             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-10-28
closed:
---

# [005] Herramientas de agentes del proyecto (AWS, Cloudflare, Next, Vercel)

## Contexto
El usuario quiere plugins, MCP y skills oficiales instalados solo en este proyecto. Lo relevado en [002] y en `~/Projects/odoo/poliedrica/.agents/working-progress/items/053-task-deploy-catalogo-cloudflare-workers.md` §6 (donde se usó wrangler y se evaluó el plugin de Cloudflare sin conectar el MCP de la API).

## Alcance
1. AWS: `claude plugin install aws-core@claude-plugins-official --scope project` (MCP `aws-mcp` + skills; requiere `uv`), rules de Agent Toolkit en un bloque de `CLAUDE.md`, perfil de AWS CLI con `aws login`.
2. Cloudflare: marketplace `cloudflare/skills` y plugin `cloudflare@cloudflare` con `--scope project` (skills + MCP de docs y de API). El MCP de la API con OAuth, para gestionar los registros DNS de [006].
3. Next.js: subir a 16.4.x (guía para agentes versionada con `AGENTS.md` desde 16.3).
4. Skills de Vercel: actualizar con `npx skills add vercel-labs/agent-skills --skill <nombre>` y reactivarlas en `.claude/settings.local.json`; quitar `github-actions-templates` (no oficial) y actualizar `skills-lock.json`.
5. Skill de diseño `impeccable` (`pbakaus/impeccable`), instalada como en `~/Projects/odoo/poliedrica-catalogo/skills-lock.json` (`npx skills add pbakaus/impeccable`); se usa en la etapa de personalización.
6. Tabla de Context7 en `CLAUDE.md`: agregar AWS CDK, Cloudflare docs (`/cloudflare/cloudflare-docs`), better-auth (`/better-auth/better-auth`) e impeccable (`/pbakaus/impeccable`); quitar las que no aplican.

## Criterios de aceptación
- [ ] C1 `claude mcp list` muestra `aws-mcp` y los MCP de Cloudflare configurados a nivel proyecto, y responden (listar regiones AWS; consultar la zona `lucianodlf.com.ar`).
- [ ] C2 Ninguna configuración nueva en `~/.claude/` (todo en `.claude/settings.json` o `.mcp.json` del proyecto).
- [ ] C3 Next 16.4.x con `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` pasando.

## Fuera de alcance
- Crear recursos en AWS o Cloudflare (va en [006]).

## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: verified | partial | failed
- Evidencia: comando + resultado, captura o caso reproducido.
- Señales de desvío: funcionalidad no pedida / tests tocados / idas y vueltas: ninguna | detalle.
- Pendiente manual (usuario): ...

## Cierre
<!-- La completa /wp-done: 2-3 líneas, commits, knowledge actualizado, futures. -->
