---
id: "012"
title: Diagrama de arquitectura y ficha de portfolio actualizada
type: docs
status: done            # backlog | todo | doing | verify | done | blocked | dropped
priority: media         # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: S                 # S = 1 sesión | M = 2-3 | L = épica
parent:
depends_on: []
blocked_by:
ref: ["011"]
sessions: 0             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-12-14
updated: 2026-12-14
closed: 2026-12-14
---

# [012] Diagrama de arquitectura y ficha de portfolio actualizada

## Contexto
Repite lo hecho en fenix-pcaja ([015] de ese repo, `~/Projects/fenix-pcaja/.agents/working-progress/items/_done/015-docs-arquitectura-diagrama-portfolio.md`): diagrama generado con la skill `architecture-diagram` (de terceros: `cocoon-ai/architecture-diagram-generator`, MIT, registrada en `~/Projects/fenix-pcaja/skills-lock.json`), fuente `docs/arquitectura/index.html` y export `docs/arquitectura/arquitectura.png`, enlazados desde el README. Acá es más simple: con el repo público ([011]) el README muestra el PNG; no hace falta Wiki ni uploads.

La ficha de portfolio quedó vieja: `~/Projects/portfolio/proyectos/minguitod/proyecto.md` dice "sin release" y "deploy sin ejecutar" (F3, F6, F9), y el conteo de 92 tests es del 17/11/26.

Recomendación: instalar la skill con la misma herramienta que mantiene `skills-lock.json` (queda registrada con su hash, sin copiar a mano), y evitar CDNs en el HTML del diagrama si el export a PNG se puede hacer con Playwright, ya instalado en el portfolio.

## Criterios de aceptación
- [x] C1 `docs/arquitectura/index.html` y `arquitectura.png` muestran la arquitectura real: Next.js export estático, S3 privado + CloudFront (OAC, CloudFront Function, headers), ACM, DNS en Cloudflare, GitHub Actions con OIDC y release-please, Budget; la app local-first con IndexedDB en el navegador. Sin IDs de cuenta AWS.
- [x] C2 Enlazado desde `README.md`.
- [x] C3 `proyecto.md` del portfolio actualizado: versión, deploy hecho, conteo de tests vuelto a medir, diagrama en la evidencia; salidas regeneradas con el `build.py` del portfolio.

## Verificación
Veredicto: verified
- Evidencia (2026-12-14):
  - C1: `docs/arquitectura/index.html` (plantilla de la skill, sin toolbar ni scripts de CDN) y `docs/arquitectura/arquitectura.png` (2528x2323, Playwright del portfolio, JetBrains Mono cargada). Componentes contrastados con `infra/lib/site-stack.ts`, `infra/bin/app.ts` y `.github/workflows/`. `grep` de números de 9+ dígitos, `arn:` e IDs de distribución: sin resultados.
  - C2: sección "Arquitectura" en `README.md` con el PNG y el enlace a la fuente.
  - C3: `~/Projects/portfolio/proyectos/minguitod/proyecto.md` con v0.2.0, demo desplegada (200 y `version.json` v0.2.0), 99 tests vueltos a medir (`pnpm test` 92 y `infra` 7, en verde), diagrama en `media` y Evidencia (`assets/04-arquitectura.png`, F11). `uv run scripts/build.py minguitod` sin avisos; caso.pdf en 2 páginas.
- Señales de desvío: la skill no se instaló en este repo (el CLI `skills` quedó bloqueado por permisos); se usó la copia de `~/Projects/fenix-pcaja/.agents/skills/architecture-diagram/`. Fuera de C1-C3 se corrigió la línea del README que decía "deploy pendiente de ejecutar".
- Pendiente manual (usuario): instalar la skill con `npx skills add cocoon-ai/architecture-diagram-generator` si se quiere registrada en `skills-lock.json`; `--sync-blog` del portfolio no se corrió (toca el repo del blog). Con el repo privado, el PNG del README no se ve desde afuera hasta [011].

## Cierre
Se agregó el diagrama de arquitectura (`docs/arquitectura/index.html` y `docs/arquitectura/arquitectura.png`), enlazado desde `README.md`, y se actualizó la ficha del portfolio (v0.2.0, demo desplegada, 99 tests, diagrama en la evidencia).

Commits: `d16b5f3 docs: agregar diagrama de arquitectura y enlazarlo desde el README`.
Knowledge: nada.
Futures: no aplica (`docs`).
