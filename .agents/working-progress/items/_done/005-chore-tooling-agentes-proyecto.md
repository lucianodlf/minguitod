---
id: "005"
title: Herramientas de agentes del proyecto (AWS, Cloudflare, Next, Vercel)
type: chore
status: done            # backlog | todo | doing | verify | done | blocked | dropped
priority: alta          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: S                 # S = 1 sesión | M = 2-3 | L = épica
parent: "003"
depends_on: ["002"]
blocked_by:
ref: []
sessions: 0             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-12-14
closed: 2026-12-14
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
- [x] C1 `claude mcp list` muestra `aws-mcp` y los MCP de Cloudflare configurados a nivel proyecto, y responden (listar regiones AWS; consultar la zona `lucianodlf.com.ar`).
>cm El proceso no se completo adecuadamente porque falto instalacion de AWS CLI y el setup de Agent Tololkit. se tuvo que realizar al verificar que este punto porque falta en CLI
> resp: Confirmado. El CLI y el setup del Agent Toolkit se hicieron el 2026-10-29 (ver `## Registro de setup del Agent Toolkit (2026-10-29)` al final de este ítem). C1 sigue abierto: la zona no se pudo consultar por `OptInRequired` (registro de la cuenta incompleto) y quedó un `aws-mcp` duplicado (usuario + plugin) por resolver.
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
Se entregó el tooling de agentes del proyecto: plugins `aws-core` y `cloudflare` a nivel proyecto, `cloudflare-docs` en `.mcp.json`, Next 16.4.3 con `AGENTS.md`, skills de Vercel e `impeccable` al día, y la tabla de Context7 y las rules de AWS en `CLAUDE.md`. Cerrado por el usuario con `/wp-done` forzado.

Commits: `af25bd3 chore(wp): actualizar estado y referencias en STATUS.md y referencias.md`, `552a149 chore(wp): agregar ítems de trabajo para limpieza de repo, herramient...`
Knowledge: nada.
Futures: nada (chore).

Pendiente al cerrar:
- `## Verificación` quedó en `partial`: los chequeos manuales de C1 (aprobar `cloudflare-docs`, autenticar `plugin:cloudflare:cloudflare`, listar regiones y consultar la zona `lucianodlf.com.ar`) no se registraron como hechos.
- C1 está marcado `[x]` por el usuario, pero el hilo `>cm`/`resp:` de C1 sigue diciendo que está abierto.
- No se pudo comprobar el estado actual de `aws-mcp` en esta sesión (sus herramientas no cargaron).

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

## Registro de setup del Agent Toolkit (2026-10-29)

Setup del Agent Toolkit siguiendo `https://raw.githubusercontent.com/aws/agent-toolkit-for-aws/refs/heads/main/setup-instructions/setup.md`. Las regiones se listaron con la API de Account. La zona `lucianodlf.com.ar` no se pudo consultar: la cuenta todavía no completó el registro.

**Setup del Agent Toolkit**
- Instalé AWS CLI 2.39.1 y el login del perfil `lucianodlf` funcionó (región `us-east-1`).
- El wizard instaló 24 skills y escribió `aws-mcp` en `~/.claude.json` y `~/.gemini/settings.json`. A ambas entradas les agregué `AWS_MCP_PROXY_PROFILES=lucianodlf` y dejé backups `*.bak-aws-setup`.
- El paso 7 (rules) ya estaba hecho en `CLAUDE.md`, con las rules `aws-agent-rules`, así que no lo repetí.

**Regiones** (`aws account list-regions`)
- Habilitadas por defecto (17): `ap-northeast-1`, `ap-northeast-2`, `ap-northeast-3`, `ap-south-1`, `ap-southeast-1`, `ap-southeast-2`, `ca-central-1`, `eu-central-1`, `eu-north-1`, `eu-west-1`, `eu-west-2`, `eu-west-3`, `sa-east-1`, `us-east-1`, `us-east-2`, `us-west-1`, `us-west-2`.
- Deshabilitadas (18): `af-south-1`, `ap-east-1`, `ap-east-2`, `ap-south-2`, `ap-southeast-3` a `ap-southeast-7`, `ca-west-1`, `eu-central-2`, `eu-south-1`, `eu-south-2`, `il-central-1`, `me-central-1`, `me-south-1`, `mx-central-1`.

**Zona `lucianodlf.com.ar`:** `route53 list-hosted-zones` y `ec2 describe-regions` fallan con `OptInRequired` ("needs a subscription for the service"). Eso coincide con los pasos de registro que el usuario dijo que le faltaban. Cuando los complete, se reintenta. Hoy no se puede confirmar si la zona existe.

**Pendiente**
- **Reiniciar Claude Code:** el `aws-mcp` de esa sesión seguía con credenciales viejas. Hasta entonces se usó el CLI.
- **Root:** el perfil autentica como `arn:aws:iam::<AWS_ACCOUNT_ID>:root`. Conviene crear un usuario IAM o de Identity Center antes de operar.
- **PATH:** sigue sin persistirse en `~/.zshrc`, porque el sistema bloqueó la edición.
- **`aws-mcp` duplicado:** la entrada nueva de `~/.claude.json` convive con la del plugin `aws-core`. Tras reiniciar, `claude mcp list` mostrará si hay conflicto.

## Verificación pendiente para la próxima sesión (2026-10-29)

**Aplicado hoy (limpieza del MCP duplicado y de lo global):**
- `aws-mcp` del scope user eliminado de `~/.claude.json`. Quedó definido en scope local, solo para este proyecto, con el perfil explícito: `AWS_MCP_PROXY_PROFILES=lucianodlf` (`uvx mcp-proxy-for-aws@latest https://aws-mcp.us-east-1.api.aws/mcp`).
- Borradas las 24 skills que dejó el wizard en `~/.claude/skills` y `~/.agents/skills` (las trae el plugin `aws-core`). No se tocó ninguna otra.
- Quitada la entrada `aws-mcp` de `~/.gemini/settings.json`.
- Corrección al registro anterior: el PATH no hacía falta, `~/.local/bin` ya estaba en el de zsh.

**Falta (manual, no se puede desde la CLI):** en `/mcp`, apagar `plugin:aws-core:aws-mcp` para que no queden dos servidores. El plugin se mantiene solo por las skills.

**A verificar al reiniciar:**
1. `claude mcp list`: `aws-mcp` (local) conectado, `plugin:aws-core:aws-mcp` apagado, y ningún `aws-mcp` en scope user.
2. Que el apagado del plugin quedó solo para este proyecto: en otro proyecto, `claude mcp list` no debe mostrar `aws-mcp`.
3. Login y acceso: `aws sts get-caller-identity --profile lucianodlf`. Si venció, `aws login --profile lucianodlf`. Hay que revisarlo de nuevo porque el usuario está cambiando la configuración de la cuenta (habilitando una organización y acceso root centralizado), lo que puede cambiar la identidad con la que se autentica.
4. Que el MCP responde con el perfil: `run_script` listando regiones y zonas de Route 53.
5. Reintentar C1: `aws route53 list-hosted-zones` y la zona `lucianodlf.com.ar` (antes falló con `OptInRequired`; `aws account list-regions` sí funcionó).
6. Si todo anda, borrar los backups `~/.claude.json.bak-aws-setup` y `~/.gemini/settings.json.bak-aws-setup`.

**Intención para la próxima sesión (solo registro, sin acciones tomadas):** el usuario está aprendiendo AWS y no tiene claro cómo continuar. Necesita ayuda para aclarar el tipo de registro de la cuenta (experiencia nueva con proyecto vs avanzada) y cómo administrar usuarios, proyectos e IAM. Hoy se autentica como root (`arn:aws:iam::<AWS_ACCOUNT_ID>:root`); conviene definir con él un usuario o rol de trabajo antes de operar.
