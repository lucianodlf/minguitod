---
id: "008"
title: Imagen Docker en GHCR por release
type: chore
status: backlog         # backlog | todo | doing | verify | done | blocked | dropped
priority: baja          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: S                 # S = 1 sesión | M = 2-3 | L = épica
parent: "003"
depends_on: ["007"]
blocked_by:
ref: []
sessions: 0             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-10-28
closed:
---

# [008] Imagen Docker en GHCR por release

## Contexto
Opcional. El deploy estático no usa contenedores; una imagen permite self-hosting y muestra empaquetado en el portfolio. Se publica en GitHub Container Registry (GHCR) y no en ECR, porque ECR no tiene cuota Always Free confirmada en [002].
>cm Confirmado que ECR no tiene Alway Free.

## Criterios de aceptación
- [ ] C1 `Dockerfile` multi-stage (build con pnpm, servido por un servidor estático liviano) y `.dockerignore`.
- [ ] C2 Cada release publica `ghcr.io/<owner>/<repo>:vX.Y.Z` y `:latest`.
- [ ] C3 `docker run -p 8080:80 <imagen>` sirve la app y `/settings/` recarga sin 404.

## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: verified | partial | failed
- Evidencia: comando + resultado, captura o caso reproducido.
- Señales de desvío: funcionalidad no pedida / tests tocados / idas y vueltas: ninguna | detalle.
- Pendiente manual (usuario): ...

## Cierre
<!-- La completa /wp-done: 2-3 líneas, commits, knowledge actualizado, futures. -->
