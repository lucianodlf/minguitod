---
updated: 2026-12-13
focus: ["006"]
---

# Estado

## Foco
- [006] Sitio estático en AWS con CDK (doing, paso 1 de `docs/deploy-aws.md` hecho)

## Último hecho
- Identity Center y el perfil `minguitod` funcionan.
- `docs/aws-cuenta-e-identidad.md` sección 4 explica qué usuario y contraseña usar en el portal, qué escribe `aws configure sso` y qué es el perfil. Incluye la tabla de opciones de skills y MCP.
- `docs/deploy-aws.md` paso 1 tiene el resumen del login y la verificación con `aws sts get-caller-identity`.
- `.agents/working-progress/knowledge/decisions.md` registra tres decisiones: el perfil SSO, las 28 skills con el MCP `aws-mcp` (Claude Code y Gemini CLI) y un pendiente sobre el MCP.

## Próximo paso
- Paso 2 de `docs/deploy-aws.md`: `export AWS_PROFILE=minguitod` y `./infra/scripts/00-preflight.sh`.

## Esperando tu decisión
- El MCP en `~/.claude.json` tiene `AWS_MCP_PROXY_PROFILES=lucianodlf` para este proyecto, que es el perfil de login como root. Cambiarlo a `minguitod` es mi propuesta. No lo toqué porque es configuración tuya fuera del repo.
- El MCP actúa con `AdministratorAccess`, lo que choca con la regla de `CLAUDE.md` de no ejecutar comandos contra la cuenta. Opción: un permission set `ReadOnlyAccess` solo para el MCP.
- El plugin `aws-core` duplica las skills y el MCP que instaló la CLI. Decidí no quitar nada.
- En esta sesión el servidor `aws-mcp` no cargó sus herramientas.

## Verificación manual pendiente
- Correr `aws sts get-caller-identity --profile minguitod` y confirmar que el ARN contiene `AWSReservedSSO_AdministratorAccess` (yo no lo ejecuté).
- Contraseña del usuario `lucianodlf` en Identity Center: según la guía, "Reset password" ofrece email o contraseña de un solo uso; no lo verifiqué contra la documentación.

## Futures
- Últimos 3 cerrados: 0 feat, 1 refactor/chore/fix; feat sin chequeo: 0.

<!-- wp:status -->
