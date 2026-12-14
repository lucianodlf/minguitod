---
id: "007"
title: CI/CD con deploy por OIDC y releases vX.Y.Z
type: chore
status: doing           # backlog | todo | doing | verify | done | blocked | dropped
priority: alta          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: M                 # S = 1 sesión | M = 2-3 | L = épica
parent: "003"
depends_on: ["004", "006"]
blocked_by:
ref: []
sessions: 0             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-11-05
closed:
---

# [007] CI/CD con deploy por OIDC y releases vX.Y.Z

## Contexto
Con la infra de [006] creada, el deploy pasa a GitHub Actions sin access keys (OIDC con `aws-actions/configure-aws-credentials`) y las versiones se generan con release-please desde Conventional Commits (convención `wp conv versionado`: SemVer, tag `vX.Y.Z`, Keep a Changelog). Versiones latest al 2026-10-28 en `.agents/working-progress/items/_done/002-research-stack-deploy-aws/research.md`.

## Alcance
1. `.github/workflows/ci.yml`: actualizar acciones (checkout v7, setup-node v7, pnpm/action-setup v6), mismo orden lint, typecheck, test:ci, build.
2. Workflow de release-please (versión actual, revisar cambios de v5) que mantiene `CHANGELOG.md` y `package.json` y crea tag y GitHub Release.
3. Workflow de deploy: corre al crearse una release (y `workflow_dispatch`), build estático, `cdk deploy` o sync a S3 + invalidación de CloudFront, con environment `production`.
4. Acciones fijadas por SHA o por versión mayor, según lo que se decida en el plan.

## Criterios de aceptación
- [ ] C1 PR a `main` corre CI verde.
- [ ] C2 Merge del PR de release crea tag `vX.Y.Z` anotado, GitHub Release y entrada en `CHANGELOG.md`.
- [ ] C3 Sin secretos de AWS en el repo ni en GitHub (solo el ARN del rol como variable).
- [ ] C4 Verificación de punta a punta: un cambio `feat` mergeado genera release y en minutos `https://minguitod-demo.lucianodlf.com.ar` muestra la versión nueva.

## Fuera de alcance
- Imagen Docker (va en [008]).
- Previews por PR.

## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: verified | partial | failed
- Evidencia: comando + resultado, captura o caso reproducido.
- Señales de desvío: funcionalidad no pedida / tests tocados / idas y vueltas: ninguna | detalle.
- Pendiente manual (usuario): ...

## Cierre
<!-- La completa /wp-done: 2-3 líneas, commits, knowledge actualizado, futures. -->

## Avance (2026-11-05, desde [009])
- F1 hecha (acciones por SHA verificados con `git ls-remote`, Dependabot). F2/F3: `release.yml`, `deploy.yml`, `release-please-config.json` y manifest escritos; desactivados hasta `RELEASES_ENABLED=true` y variables del environment `production`.
- Pendiente usuario: P2.5, P3.3 (ver `infra/scripts/github-setup.sh`) y V4-V8. V2 (actionlint) no ejecutado en ese momento; hecho el 2026-12-14 sin errores (ver `plan.md`).
