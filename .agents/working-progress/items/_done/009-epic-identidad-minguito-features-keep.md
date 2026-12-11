---
id: "009"
title: Identidad Minguito, design system y features estilo Keep
type: epic
status: done            # backlog | todo | doing | verify | done | blocked | dropped
priority: alta
size: L
parent:
depends_on: []
blocked_by:
ref: ["001", "003", "006", "007"]
sessions: 1
futures:
created: 2026-11-04
updated: 2026-11-16
closed: 2026-11-16
---

# [009] Identidad Minguito, design system y features estilo Keep

## Intención original
Analizar el proyecto completo (items pendientes, inbox, ideas de roadmap), proponer y ejecutar con autonomía la mayor cantidad de mejoras posibles: aspecto visual, nuevo isotipo, nuevo design system inspirado en Minguito Tinguitella (bombín, papelitos anotados en los bolsillos, fotos en blanco y negro, carteles fileteados, "Polémica en el bar") y features funcionales registradas como ideas. Sentido de la app: la agilidad de Google Keep con buena compatibilidad Markdown. Sin adjuntos (video, voz, imágenes) por ahora. Prohibido actuar sobre la cuenta de AWS: dejar documentación y scripts accionables.

## Relevamiento (2026-11-04)

### Estado del código
- App 100% client-side: Next 16.4, React 19, Zustand, idb, markdown-it, Fuse.js, CodeMirror 6, Tailwind 4 + shadcn/ui. CI verde (lint, typecheck, 40 tests, build).
- Modelo mínimo: `Note { id, title, body, createdAt, updatedAt, pinned? }`. Sin colores, tags, archivo ni papelera.
- Bugs detectados: el editor usa `theme === 'dark'` para el resaltado (ignora `system`); `Esc` global cierra el editor aunque haya un popup de CodeMirror abierto; sin `lineWrapping` en el editor; la papelera no existe (borrado definitivo).
- Identidad: título `⌥ md`, ícono genérico `FileText`, paleta slate + blue de shadcn por defecto, logo de "cerebro" de NotesMD.

### Pendientes por fuente
| Fuente | Ítem | Estado | ¿Se puede avanzar sin acción del usuario? |
|---|---|---|---|
| `items/001` | Retomar NotesMD como MinguitoD (C1-C4) | backlog | C4 sí (pipeline local). C1-C3 son decisiones del usuario |
| `items/005` | Herramientas de agentes (C1) | verify partial | No (login AWS/Cloudflare) |
| `items/006` | Sitio estático S3 + CloudFront con CDK | backlog, plan aprobado | F1 y F2 sí (código y `cdk synth` local). F3/F4 no (cuenta, DNS, deploy) |
| `items/007` | CI/CD con OIDC y release-please | backlog, plan aprobado | F1 y archivos de F2/F3 sí, protegidos por variables. Settings del repo y environment `production` no |
| `items/008` | Imagen Docker en GHCR | backlog, baja | Sí (Dockerfile + workflow), queda para después de [007] |
| `docs/ROADMAP.md` | Tags, export/import, tests de componentes, HTML crudo | pendiente | Sí, salvo HTML crudo (requiere DOMPurify y decisión) |
| `docs/ROADMAP.md` | `alert()` y confirmación de borrado | hecho en `5371df4` | Solo tachar |
| `knowledge/research-ui-supabase-features.md` | Fases 3-4: colores, tags, wikilinks, backlinks, magic commands | pendiente | Sí, 100 % local |
| idem | Fases 5-6: Supabase, adjuntos | descartado/diferido | No (Supabase descartado en [002]; adjuntos excluidos por el usuario) |
| `INBOX.md` | Backend, login y multiusuario (Cognito / Lambda / DynamoDB) | a confirmar | Parcial: modelo de datos listo para sync (soft delete, LWW) y contrato documentado; nada desplegado |
| `INBOX.md` | ROADMAP generalista: PWA offline, focus mode, plantillas, daily notes, Mermaid, etc. | sin revisar | PWA, plantillas y daily note sí; resto queda en inbox |

## Propuesta de acción

### Se implementa en esta sesión
1. **Producto y design system "Minguito"**: `PRODUCT.md`, `DESIGN.md`, tokens en `globals.css` (papel de diario, tinta, rojo de cartel, colores de "papelitos"), tipografías self-hosted (Fraunces + Figtree + JetBrains Mono vía Fontsource), franja de cuadros de la bufanda como marca.
2. **Isotipo y marca**: bombín con un papelito anotado en la cinta; `icon.svg`, `apple-icon`, íconos PWA y `docs/assets/logo.svg` con wordmark.
3. **Modelo de datos**: `color`, `tags` (materializados desde `#tag`), `archived`, `deletedAt` (soft delete, base del sync futuro). Migración transparente (idb sin esquema de valor).
4. **Features estilo Keep**: captura rápida inline, colores de nota, archivo, papelera con restauración y purga a 7 días, toasts con "Deshacer", duplicar, checklists `- [ ]` clicables en tarjeta y vista previa, tarjetas con markdown renderizado, layout masonry, barra lateral con vistas y etiquetas, atajos `c`, `/`, `?`.
5. **Markdown**: `#tags` y `[[wikilinks]]` (con alias y `#sección`) como plugins de markdown-it, backlinks en el editor, autocompletado en CodeMirror para `[[`, `#` y comandos `/` (checklist, tabla, fecha, código, cita, plantillas, nota diaria).
6. **Export / import**: JSON de respaldo y ZIP de Markdown con frontmatter compatible con Obsidian; import de `.json`, `.md` y `.zip` con merge last-write-wins (el mismo merge que usará el sync).
7. **PWA**: manifest + service worker propio (offline real para una app local-first).
8. **[006] F1-F2**: `output: "export"`, proyecto CDK en `infra/` con tests y `cdk synth` local.
9. **[007] F1 + archivos**: CI con acciones fijadas por SHA, release-please y deploy por OIDC desactivados hasta que el usuario configure variables.
10. **Guía y scripts AWS/Cloudflare** accionables por el usuario, sin ejecutar nada contra la cuenta.

### Queda fuera (requiere acción del usuario o decisión)
- Cualquier operación en AWS o Cloudflare: bootstrap, deploy, DNS, Budget, Paid plan, IAM Identity Center.
- Settings del repo en GitHub (permiso de Actions para abrir PRs, environment `production`, variables).
- Backend real (Lambda + DynamoDB + Cognito): solo contrato y modelo; se decide en un research propio.
- Adjuntos, HTML crudo, colaboración, IA.

## Criterios de aceptación
- [x] C1 `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` pasa y genera `out/`.
- [x] C2 `DESIGN.md` y `PRODUCT.md` existen y los tokens de `globals.css` los respetan en claro y oscuro.
- [x] C3 Isotipo nuevo usado en favicon, header y PWA.
- [x] C4 Colores, tags, archivo, papelera, checklists, wikilinks/backlinks, autocompletado, export/import y PWA funcionan en la app (verificado con Playwright sobre el build estático).
- [x] C5 `cd infra && pnpm test && pnpm synth` pasa sin credenciales.
- [ ] C6 Revisión visual del usuario (manual).

## Plan
`.agents/working-progress/items/_done/009-epic-identidad-minguito-features-keep/plan.md`

## Verificación
Veredicto: partial
- Evidencia: V1-V5 en `.agents/working-progress/items/_done/009-epic-identidad-minguito-features-keep/plan.md` (lint, typecheck, 88 tests, build, synth de infra, Playwright sobre `out/`, detector de impeccable, acciones por SHA).
- Señales de desvío: ninguna.
- Pendiente manual (usuario): C6/V7 revisión visual (claro, oscuro, mobile); V6 `actionlint` no ejecutado (descarga bloqueada), workflows revisados a mano.

## Cierre
Se entregó la identidad Minguito (isotipo, `DESIGN.md`/`PRODUCT.md`, tokens y tipografías), el modelo y las features estilo Keep (colores, tags, archivo, papelera, checklists, wikilinks/backlinks, autocompletado, export/import, PWA), la parte de código de [006] y [007], y dos rondas del ciclo impeccable.
Commits: `7885707`, `86dc47d`, `71a01d7`, `7a0ea5f`, `4e52a72` (sin trailer `Item: 009`).
Knowledge: nada (decisiones del 2026-11-05 ya en `.agents/working-progress/knowledge/decisions.md`).
Futures: no aplica (epic).
Pendiente al cerrar: C6/V7 revisión visual del usuario sin hacer; V6 `actionlint` no ejecutado; Verificación quedó en `partial`.
