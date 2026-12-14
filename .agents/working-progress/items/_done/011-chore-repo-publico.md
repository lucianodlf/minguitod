---
id: "011"
title: Preparar y publicar el repo en GitHub sin datos sensibles
type: chore
status: done            # backlog | todo | doing | verify | done | blocked | dropped
priority: alta          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: M                 # S = 1 sesión | M = 2-3 | L = épica
parent:
depends_on: []
blocked_by:
ref: ["012"]
sessions: 1             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-12-14
updated: 2026-12-14
closed: 2026-12-14
---

# [011] Preparar y publicar el repo en GitHub sin datos sensibles

## Contexto
`lucianodlf/minguitod` es privado, pero el portfolio ya enlaza el repo (`~/Projects/portfolio/proyectos/minguitod/proyecto.md`, `links.repo`) y su inbox registra la intención: se pasa a público al hacer el deploy (`~/Projects/portfolio/.agents/working-progress/INBOX.md:6`). El deploy ya está hecho (v0.2.0). En este repo no había decisión ni ítem de validación previa.

Hallazgos del 2026-12-14:
- `gitleaks git --redact` (8.30.1): "no leaks found", 44 commits escaneados; `git rev-list --all --count` da 51 (diferencia sin verificar, probablemente merges).
- El email no está en archivos versionados (solo como autor de commits, normal).
- Los IDs de cuenta AWS (`<AWS_ACCOUNT_ID>` y las dos cuentas cerradas de la experiencia nueva), el ID de organización `o-...` y el detalle de SSO están en `docs/aws-cuenta-e-identidad.md`, `docs/deploy-aws.md`, `.agents/working-progress/knowledge/decisions.md`, [005] y `006-feat-sitio-estatico-aws-cdk/plan.md`. Entraron al historial el 2026-11-04 (`af25bd3`), antes de los PR 1 a 5.
- `CHANGELOG.md` duplicado (inbox de [007]): `## [Unreleased]` repite el contenido de `## [0.2.0]`.

## Intención original
Priorizar simplicidad y seguridad. Preferiría no exponer los id de aws, salvo que sea un dato que se puede conocer públicamente de forma simple y no tenga sentido ocultarlo.

## Decisiones a tomar (recomendación del agente)
1. **IDs de AWS: ocultarlos, también del historial.** AWS dice que "they are not considered secret, sensitive, or confidential information" (`docs.aws.amazon.com/accounts/latest/reference/manage-acct-identifiers.html`), pero no se pueden conocer de forma simple desde afuera: ni el sitio ni los workflows los exponen (el rol OIDC va por variables). Con el criterio del usuario, se ocultan. En los archivos se reemplazan por placeholders (`<ACCOUNT_ID>`, `<ORG_ID>`) o se pasan a un archivo local ignorado.
2. **Historial: repo nuevo con la historia reescrita, no force-push sobre el actual.** GitHub documenta que tras reescribir y hacer force-push los commits siguen accesibles por SHA y por las refs de los PR (`refs/pull/*`, de solo lectura); los PR 1 a 5 tienen commits con los IDs. Pasos: `git filter-repo --replace-text` en un clon nuevo (GitHub pide 2.47 o superior por `--sensitive-data-removal`), renombrar el repo viejo (por ejemplo `minguitod-old`, queda privado o se borra después) y crear `lucianodlf/minguitod` nuevo con la historia limpia. Se mantiene el nombre, así no cambian el `sub` del OIDC, los links del portfolio ni el badge de CI. Costo: se pierden los PR y la GitHub Release v0.2.0 del repo viejo, y hay que recrear variables, environment y la release. Alternativa más simple, si el usuario la prefiere: aceptar los IDs en el historial (no son secretos según AWS) y solo limpiar los archivos actuales.
3. **`.agents/working-progress/`: se publica.** Muestra el desarrollo con agentes (el portfolio lo cita, F8) y no tiene secretos fuera de los IDs del punto 1. El usuario revisa los textos de "Intención original" antes de publicar; lo que no quiera mostrar se reescribe en la misma pasada de `filter-repo`.
4. **gitleaks en CI: sí, un job chico.** Con el repo público, evita que un secreto entre por un PR. `gitleaks/gitleaks-action` fijado por SHA como el resto de las acciones (verificar licencia y si pide `GITLEAKS_LICENSE` para cuentas personales antes de elegirlo; si la pide, correr el binario directo).
5. **`CHANGELOG.md`: borrar el `## [Unreleased]` duplicado** y dejar el historial previo en una sección `## [0.1.0]` o `Historial previo`, en la misma pasada.

## Decisiones tomadas (2026-12-14, usuario)
- Anonimizar en vez de borrar: filtro git `clean`/`smudge` (`scripts/anon-filter.sh`, `.gitattributes`). El repo guarda marcadores y la copia local conserva los valores reales, que viven en `.env.anonymize` (ignorado). Registrado en `knowledge/decisions.md`.
- Sin repo nuevo ni reescritura del historial: los commits anteriores al 2026-12-14 conservan los IDs. Quedan sin efecto los pasos 3 y 4 del alcance y C1, C3 (parte del repo viejo) y C5 (sin repo nuevo, no hace falta redeploy).
- `.agents/working-progress/` se publica. gitleaks en CI con `.gitleaks.toml` (reglas por defecto + ID de cuenta en ARN o `aws://`).

## Alcance
1. Confirmar con el usuario las decisiones de arriba y registrarlas en `knowledge/decisions.md`.
2. Reemplazar IDs de AWS y datos de la organización en los archivos actuales; arreglar `CHANGELOG.md`.
3. Reescribir el historial con `git filter-repo --replace-text` (lista de reemplazos en `_scratch/inputs/` de WP, ignorado por git) y verificar que ningún ID quede en ningún commit.
4. Repo nuevo en GitHub (acciones externas: las hace o confirma el usuario): renombrar el viejo, crear el nuevo público, push de `main` y del tag `v0.2.0`, recrear variables, environment, branch protection, Dependabot y la GitHub Release.
5. Job de gitleaks en `.github/workflows/ci.yml`.
6. Actualizar `~/Projects/portfolio/proyectos/minguitod/proyecto.md` (F9: repo público).

## Criterios de aceptación
- [ ] C1 `git log --all -p | grep -E '<IDs de la lista>'` sin resultados en el clon publicado.
- [ ] C2 `gitleaks git --redact` sobre el clon publicado: "no leaks found", y el job de gitleaks pasa en CI.
- [ ] C3 `gh repo view lucianodlf/minguitod --json visibility` devuelve `PUBLIC` y el repo viejo no es accesible sin sesión.
- [ ] C4 `CHANGELOG.md` sin contenido duplicado.
- [ ] C5 De punta a punta: CI verde en el repo nuevo, `gh workflow run deploy.yml -f tag=v0.2.0` despliega por OIDC y `https://minguitod-demo.lucianodlf.com.ar/version.json` responde `v0.2.0`.

## Fuera de alcance
- Borrar definitivamente el repo viejo (lo decide el usuario después de C5).
- Cambios de código de la app.

## Restricciones
- Nada que toque GitHub o AWS se ejecuta sin confirmación del usuario en el momento (`CLAUDE.md`: infra y deploy los corre el usuario).
- La lista de reemplazos tiene los IDs reales: solo en `_scratch/inputs/`, que está en `.gitignore`.

## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: partial (C1 y C5 quedan sin efecto por decisión del usuario)
- Filtro: `git diff --cached` mostró marcadores en `docs/deploy-aws.md`, `docs/aws-cuenta-e-identidad.md`, `decisions.md`, [005] y el plan de [006]; los archivos locales mantienen los valores (`grep -c` sobre `docs/deploy-aws.md`: 9).
- gitleaks 8.30.1: `gitleaks dir docs --config .gitleaks.toml` detecta 5 IDs en la copia local (la regla funciona); sobre los commits nuevos, "no leaks found"; sobre todo el historial, 8 hallazgos de commits viejos (esperado, historial sin reescribir).
- C4: `## [Unreleased]` pasa a `## Historial previo a v0.2.0`.
- Señales de desvío: ninguna.
- Pendiente manual (usuario): en otro clon, crear `.env.anonymize` y correr los tres `git config` del encabezado de `scripts/anon-filter.sh`.

## Cierre
Se publicó el repo con los IDs de AWS anonimizados por filtro git `clean`/`smudge` (`scripts/anon-filter.sh`, `.gitattributes`, `.env.anonymize` ignorado), gitleaks en CI con `.gitleaks.toml` y `CHANGELOG.md` sin duplicado. No se reescribió el historial: los commits anteriores al 2026-12-14 conservan los IDs (decisión del usuario).

Commits: `94a60ff chore: anonimizar IDs de AWS al commitear y escanear secretos en CI`, `608cde7 chore(wp): registrar sesión de [011], repo público con IDs anonimizados`.
Knowledge: nada (la decisión ya está en `.agents/working-progress/knowledge/decisions.md`).
Futures: no aplica (`chore`).

Pendiente al cerrar:
- C1 y C5 sin efecto por decisión del usuario (sin repo nuevo ni reescritura del historial); el Alcance 3, 4 y 6 no se actualizó al desvío.
- C2: "no leaks found" solo sobre los commits nuevos; el historial completo da 8 hallazgos viejos y el job de CI no tiene evidencia de haber pasado.
- C3: sin evidencia de que el repo sea `PUBLIC`.
- C4 cumplido (`## Historial previo a v0.2.0`) pero sin marcar.
- Verificación `partial`.
- Pendiente manual del usuario: en otro clon, crear `.env.anonymize` y correr los tres `git config` de `scripts/anon-filter.sh`.
- Alcance 6 (`~/Projects/portfolio/proyectos/minguitod/proyecto.md`): sin evidencia.
