---
id: "007"
title: CI/CD con deploy por OIDC y releases vX.Y.Z
type: chore
status: done             # backlog | todo | doing | verify | done | blocked | dropped
priority: alta          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: M                 # S = 1 sesión | M = 2-3 | L = épica
parent: "003"
depends_on: ["004", "006"]
blocked_by:
ref: []
sessions: 1             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-12-14
closed: 2026-12-14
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
- [x] C1 PR a `main` corre CI verde.
- [x] C2 Merge del PR de release crea tag `vX.Y.Z` (liviano, el que crea release-please), GitHub Release y entrada en `CHANGELOG.md`.
- [x] C3 Sin secretos de AWS en el repo ni en GitHub (solo el ARN del rol como variable).
- [x] C4 Verificación de punta a punta: un cambio `feat` mergeado genera release y en minutos `https://minguitod-demo.lucianodlf.com.ar` muestra la versión nueva.

## Fuera de alcance
- Imagen Docker (va en [008]).
- Previews por PR.

## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: verified
- Evidencia: V1 a V8 hechas en `.agents/working-progress/items/_done/007-chore-cicd-deploy-releases/plan.md`. CI verde en PR y en `main` (runs `49334847843`, `49339465360`, `49340233064`). `gh release view v0.2.0` existe (publicada 2026-12-14T16:48Z), `CHANGELOG.md` con `## [0.2.0]`, `package.json` y manifest en `0.2.0`. Run `49339465282`: `release-please` y `deploy / deploy` en success. `curl -s https://minguitod-demo.lucianodlf.com.ar/version.json` devuelve `{"version":"v0.2.0"}`. `actionlint` v1.7.12 sin errores.
- C2: el usuario aceptó el tag liviano (`git cat-file -t v0.2.0` = `commit`) el 2026-12-14 y C2 se reescribió sin "anotado" (Q1 resuelta). Todos los criterios cubiertos.
- Señales de desvío: ninguna (sin funcionalidad no pedida ni tests tocados). Idas y vueltas: el `sub` inmutable del rol OIDC obligó a redeploy de la infra (ver Desvíos del plan).
- Pendiente manual (usuario): contar si el "Waiting for review" vuelve a aparecer.

## Cierre
Se entregó el CI actualizado, release-please (PR de release, tag, GitHub Release y `CHANGELOG.md`) y el deploy por OIDC a S3 + CloudFront con environment `production`. Primer ciclo real el 2026-12-14: release `v0.2.0` desplegada y `https://minguitod-demo.lucianodlf.com.ar/version.json` devuelve `v0.2.0`. C2 se ajustó para aceptar el tag liviano de release-please.
Commits: `2187d20`, `484387c`, `eaa5756`, `d689eb2`, `0b25101`, `552a149` (`git log --oneline --grep "Item: 007"`).
Knowledge: decisión del tag liviano en `.agents/working-progress/knowledge/decisions.md`; trampa del `sub` inmutable en `.agents/working-progress/knowledge/oidc-github-aws.md`.
Futures: skip (`chore`).
Pendiente al cerrar: `depends_on` [006] sigue abierto (cerrado con Forzar, el sitio y el rol OIDC de [006] ya están desplegados y probados de punta a punta por este ítem).

## Avance (2026-11-05, desde [009])
- F1 hecha (acciones por SHA verificados con `git ls-remote`, Dependabot). F2/F3: `release.yml`, `deploy.yml`, `release-please-config.json` y manifest escritos; desactivados hasta `RELEASES_ENABLED=true` y variables del environment `production`.
- Pendiente usuario: P2.5, P3.3 (ver `infra/scripts/github-setup.sh`) y V4-V8. V2 (actionlint) no ejecutado en ese momento; hecho el 2026-12-14 sin errores (ver `plan.md`).
