---
id: "005"
title: Herramientas de agentes del proyecto (AWS, Cloudflare, Next, Vercel)
type: chore
status: verify          # backlog | todo | doing | verify | done | blocked | dropped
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
- [x] C2 Ninguna configuración nueva en `~/.claude/` (todo en `.claude/settings.json` o `.mcp.json` del proyecto).
- [x] C3 Next 16.4.x con `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` pasando.

## Fuera de alcance
- Crear recursos en AWS o Cloudflare (va en [006]).

## Verificación
Veredicto: partial
- Evidencia: `claude mcp list` muestra `plugin:aws-core:aws-mcp` conectado, `plugin:cloudflare:cloudflare` (API) pidiendo autenticación y `cloudflare-docs` (`.mcp.json`) pendiente de aprobación. Plugins y marketplace en `.claude/settings.json`; `~/.claude/settings.json` sin cambios (el registro de plugins en `~/.claude/plugins/` lo maneja la CLI). Next 16.4.3 con `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` pasando (40 tests). `next dev` generó `AGENTS.md`, importado desde `CLAUDE.md`. Skills de Vercel actualizadas y reactivadas, `impeccable` agregada, `github-actions-templates` quitada, `skills-lock.json` al día. Rules `aws-agent-rules.md` en `CLAUDE.md` (no `aws-starter-rules.md`: es para cuentas con login social).
- Señales de desvío: ninguna. Context7: se quitaron Playwright y Supabase (no se usan; Supabase descartado en [002]); se mantienen CodeMirror autocomplete y Obsidian por los wikilinks del INBOX. El MCP de docs de Cloudflare no viene en el plugin, se agregó en `.mcp.json`.
- Pendiente manual (usuario): instalar AWS CLI v2 y correr `aws login` (perfil); en `claude`, aprobar `cloudflare-docs` y autenticar `plugin:cloudflare:cloudflare` con `/mcp`; luego probar C1 (listar regiones, consultar la zona `lucianodlf.com.ar`).

## Cierre
<!-- La completa /wp-done: 2-3 líneas, commits, knowledge actualizado, futures. -->

## Registro de implementación (2026-10-28)

Dejé [005] en `verify` con veredicto `partial`. Lo que se puede hacer sin intervención tuya quedó instalado y el pipeline de CI pasa entero (lint, typecheck, 40 tests y build). Falta probar C1 porque necesita que inicies sesión en AWS y Cloudflare.

**Hecho:**
- **AWS:** plugin `aws-core` instalado solo para este proyecto. Su servidor MCP `aws-mcp` figura como conectado en `claude mcp list`. Copié las rules oficiales (`aws-agent-rules.md`) en `CLAUDE.md`.
- **Cloudflare:** agregué el marketplace `cloudflare/skills` y el plugin `cloudflare` a nivel proyecto. El plugin no trae el MCP de docs, así que lo sumé aparte en `.mcp.json`.
- **Next.js:** subí `next` y `eslint-config-next` a 16.4.3. Al levantar `next dev` se generó `AGENTS.md`, y lo importé desde `CLAUDE.md` para que Claude Code lo lea.
- **Skills:** las tres de Vercel están actualizadas y reactivadas, `impeccable` agregada y `github-actions-templates` quitada. `skills-lock.json` quedó al día.
- **Context7 en `CLAUDE.md`:** agregué AWS CDK, Cloudflare, better-auth e impeccable. Quité Playwright, que no se usa, y Supabase, descartado en [002]. Mantuve CodeMirror autocomplete y Obsidian por los wikilinks que están en el INBOX.
- **C2:** las configuraciones nuevas están en `.claude/settings.json` y `.mcp.json` del proyecto. Lo único escrito fuera es el registro de plugins en `~/.claude/plugins/`, que lo maneja la CLI.

**Pendiente tuyo para cerrar C1:**
1. Instalar AWS CLI v2 (no está instalado) y correr `aws login`.
2. En `claude`, aprobar `cloudflare-docs` y autenticar el MCP de la API de Cloudflare con `/mcp`.
3. Probar listando las regiones de AWS y consultando la zona `lucianodlf.com.ar`.

Riesgos y cosas sin revisar:
- No hice commit.
- No verifiqué el library ID de better-auth; lo tomé tal cual del ítem.
- Hay cambios en `.agents/working-progress/` (002 borrado, INBOX, planes de 006 y 007) que no hice yo en esta sesión; conviene revisarlos antes de commitear.
