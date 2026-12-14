---
updated: 2026-12-14
focus: ["007", "006"]
---

# Estado

## Foco
- [007] CI/CD con deploy por OIDC y releases vX.Y.Z (verify, veredicto `partial`)
- [006] Sitio estático en AWS con CDK (doing, demo publicada)

## Último hecho
- Release `v0.2.0` publicada (PR #5), con `CHANGELOG.md`, `package.json` y manifest en `0.2.0`.
- Deploy encadenado en el run `49339465282`: `release-please` y `deploy / deploy` en success.
- `https://minguitod-demo.lucianodlf.com.ar/version.json` devuelve `{"version":"v0.2.0"}`.
- PR #4 de Dependabot mergeado después del release, con las acciones actualizadas.
- V5 y V7 marcadas en `.agents/working-progress/items/007-chore-cicd-deploy-releases/plan.md`. Los criterios C1 a C4 quedaron tildados en el ítem.

## Esperando tu decisión
- Q1: el tag `v0.2.0` es liviano (`git cat-file -t v0.2.0` informa `commit`) y C2 pide "anotado". Propongo aceptar el tag liviano y reescribir C2. Es la razón del veredicto `partial`.

## Verificación manual pendiente
- Si vuelve a aparecer "Waiting for review" en un deploy, avísame. El environment `production` no tiene revisores (`protection_rules: []`) y en el run `49339465282` no hubo espera, así que no encontré la causa.
- Después del #4, haz un `workflow_dispatch` de `deploy.yml` para probar `configure-aws-credentials` 6.3.2 con tu rol OIDC. Todavía no lo probé.

## Próximo paso
- Cerrar [007] con `/wp-done` cuando decidas Q1.
- Triage del INBOX: `CHANGELOG.md:36` quedó con `## [Unreleased]` debajo de `## [0.2.0]` y su contenido duplica el de esa sección.

<!-- wp:status -->
