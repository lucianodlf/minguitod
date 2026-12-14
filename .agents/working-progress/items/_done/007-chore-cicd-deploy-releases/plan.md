---
item: "007"
approved: 2026-10-28    # fecha en que el usuario lo aprobó; vacío = borrador
updated: 2026-12-14
---

# Plan [007] CI/CD con deploy por OIDC y releases vX.Y.Z

## Objetivo
CI actualizado, release-please generando `vX.Y.Z` y deploy automático a S3 + CloudFront por OIDC al crearse cada release (ver alcance en [007]).

## Reglas
- Siempre: acciones fijadas por SHA completo con comentario de versión (`uses: actions/checkout@<sha> # v7.0.1`); el SHA se resuelve contra la API de GitHub al implementar, nunca de memoria.
- Siempre: `permissions` mínimos por job (`contents: read` por defecto; `id-token: write` solo en deploy).
- Siempre: datos de AWS (ARN del rol, región, bucket, ID de distribución) como variables del environment `production`, no como secretos ni en el repo.
- Siempre: el orden de CI se mantiene: lint, typecheck, test:ci, build.
- Nunca: access keys de AWS, PAT ni GitHub App (el `GITHUB_TOKEN` alcanza con el encadenamiento en un mismo workflow).
- Nunca: `cdk deploy` desde Actions; la infra se cambia a mano ([006]).
- Nunca: tocar código de la app, imagen Docker ([008]) ni previews por PR.

## Mapa de archivos
- `.github/workflows/ci.yml` -- CI existente (checkout/setup-node/pnpm v4, cache manual del store)
- `.github/workflows/release.yml` -- nuevo: release-please + llamada a deploy
- `.github/workflows/deploy.yml` -- nuevo: reutilizable (`workflow_call` + `workflow_dispatch`)
- `.github/dependabot.yml` -- nuevo: actualiza los SHA de las acciones
- `release-please-config.json`, `.release-please-manifest.json` -- nuevos: config manifest de release-please
- `package.json` -- `version: 0.1.0` (punto de partida del manifest), `packageManager` pnpm
- `CHANGELOG.md` -- Keep a Changelog; lo deja listo [004], release-please lo continúa
- `.nvmrc` -- Node 22.13.0, lo usa setup-node
- `infra/` -- de [006]: rol OIDC, bucket y distribución (sus outputs alimentan las variables)
- `.agents/working-progress/items/_done/002-research-stack-deploy-aws/research.md` -- versiones latest al 2026-10-28

## Pasos
### F1: CI
- [x] P1.1 `.github/workflows/ci.yml` -- checkout v7.0.1, setup-node v7.1.0 (`cache: pnpm`), pnpm/action-setup v6.1.0 fijados por SHA; quitar el paso del store path y `actions/cache` si `setup-node` con `cache: pnpm` lo reemplaza (verificar en el README de v7) -- menos pasos, mismo cache
- [x] P1.2 `.github/dependabot.yml` -- ecosystem `github-actions`, directorio `/`, semanal -- mantiene los SHA sin trabajo manual

### F2: Releases
- [x] P2.1 Revisar el changelog de `googleapis/release-please-action` v5.0.0 (único breaking conocido: Node 24) y el formato de config manifest -- confirmar inputs antes de escribir
- [x] P2.2 `release-please-config.json` -- paquete `.` con `release-type: node`, `include-component-in-tag: false` -- tag `vX.Y.Z` sin prefijo del nombre del paquete
- [x] P2.3 `.release-please-manifest.json` -- `{ ".": "0.1.0" }` -- arranca desde la versión actual
- [x] P2.4 `.github/workflows/release.yml` -- `on: push` a `main`; job `release-please` (permisos `contents`, `issues`, `pull-requests: write`) con outputs `release_created`, `tag_name`; job `deploy` con `needs` + `if: release_created == 'true'` que llama a `./.github/workflows/deploy.yml` pasando `tag_name` -- el deploy corre sin PAT porque está en el mismo run
- [x] P2.5 Manual (usuario): Settings > Actions > General, habilitar "Allow GitHub Actions to create and approve pull requests" -- release-please lo necesita para abrir el PR

### F3: Deploy
- [x] P3.1 `.github/workflows/deploy.yml` -- `workflow_call` (input `tag`) y `workflow_dispatch` (input `tag` opcional, default el último tag); `environment: production`; `concurrency` sin cancelar; checkout del tag, install, `pnpm build`, `echo '{"version":"<tag>"}' > out/version.json`
- [x] P3.2 `.github/workflows/deploy.yml` -- `aws-actions/configure-aws-credentials` v6.3.0 con `role-to-assume: ${{ vars.AWS_ROLE_ARN }}`; `aws s3 sync out/ s3://${{ vars.S3_BUCKET }} --delete`; `aws cloudfront create-invalidation --paths '/*'` -- `/*` cuenta como una sola ruta de invalidación
- [x] P3.3 Manual (usuario): crear environment `production` con variables `AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID` (outputs del stack de [006]); confirmar que la condición `sub` del rol de [006] acepta `environment:production`
- [x] P3.4 `README.md` -- sección corta de releases y deploy (flujo, variables, `workflow_dispatch` para redeploy)

## Verificación
- [x] V1 Local: `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` -- esperado: exit 0 (CI que reproduce los workflows)
- [x] V2 `actionlint` sobre `.github/workflows/` (vía `pnpm dlx` o binario, si está disponible) -- esperado: sin errores
- [x] V3 `grep -rnE 'uses: [^@]+@v[0-9]' .github/workflows/` -- esperado: sin resultados (todo fijado por SHA)
- [x] V4 PR a `main` con estos cambios -- esperado: job CI verde en `gh pr checks` (cubre C1)
- [x] V5 Tras mergear un `feat`: release-please abre el PR de release; al mergearlo, `gh release view vX.Y.Z` existe, `CHANGELOG.md` tiene la entrada y `git cat-file -t vX.Y.Z` informa el tipo de tag (cubre C2; ver Q1) -- PR #5 mergeado 2026-12-14 16:48Z; `gh release view v0.2.0` publicada, `CHANGELOG.md` con `## [0.2.0]`, `git cat-file -t v0.2.0` = `commit` (tag liviano)
- [x] V6 `grep -rniE 'aws_(access|secret)|AKIA' .github/ release-please-config.json` y `gh secret list` -- esperado: sin credenciales de AWS; `gh variable list -e production` muestra solo ARN y datos no secretos (cubre C3)
- [x] V7 El job deploy del mismo run termina verde y `curl -s https://minguitod-demo.lucianodlf.com.ar/version.json` devuelve el tag nuevo en minutos (cubre C4) -- run `49339465282`: `release-please` success y `deploy / deploy` success (48 s); `curl` devuelve `{"version":"v0.2.0"}`
- [x] V8 `gh workflow run deploy.yml` -- esperado: redeploy manual verde

## Desvíos
- 2026-12-14: el repo usa `sub` inmutable (`use_immutable_subject: true`), así que la condición del rol de [006] no coincidía y el run `49318901490` falló en `AssumeRoleWithWebIdentity`. `githubRepo` pasa a `lucianodlf@25226996/minguitod@1437745830` en `infra/cdk.json`, el default de `infra/lib/site-stack.ts` y el test. Impacto: P3.3 requiere redeploy de la infra.

- 2026-12-14: P3.4 queda repartido: sección corta en `README.md` ("Releases y deploy") con enlace a `docs/releases.md` (flujo completo, nuevo) y `docs/deploy-aws.md` (infra y configuración inicial), para no duplicar. V2 con `actionlint` v1.7.12 instalado con `go install` en `~/.local/bin`: sin errores.

- 2026-12-14: primer ciclo completo real. Se mergearon el PR de release #5 (v0.2.0) y luego el PR de Dependabot #4 (acciones: pnpm/action-setup 6.1.1, setup-node 7.2.0, configure-aws-credentials 6.3.2); la release `v0.2.0` desplegó sin intervención del lado del workflow. Q1 resuelta con evidencia: el tag es liviano. Impacto: C2 pide "anotado"; propuesta, aceptar el tag liviano y reescribir C2.
- 2026-12-14: observaciones de V5. (a) La primera release arrastró todo el historial previo (14 `feat` y 4 `fix` desde antes de [007]) porque no hay `bootstrap-sha`; es aceptable para v0.2.0. (b) release-please insertó `## [0.2.0]` encima de `## [Unreleased]`, que quedó debajo con el texto "Historial previo a la primera versión" y su contenido manual: duplica lo que ya cubre la sección 0.2.0; se difiere a INBOX. (c) El usuario aprobó con un botón un "Waiting for review" en un deploy; el environment `production` no tiene revisores (`protection_rules: []` por API) y en el run `49339465282` no hubo espera; sin evidencia de la causa, se anota si vuelve a ocurrir.

## Preguntas abiertas
- Q1 (resultado de V5: `git cat-file -t v0.2.0` = `commit`, tag liviano; falta que el usuario acepte ajustar C2): release-please crea el tag a través de la API de releases de GitHub; creo (sin verificar) que queda liviano, no anotado, y C2 pide anotado. Aceptar el tag de release-please y ajustar C2 / agregar un paso que recree el tag anotado tras la release. Recomendada: aceptar y ajustar C2, porque recrear el tag agrega permisos de escritura y un paso frágil sin beneficio práctico; se decide con el resultado de V5.

## Referencias
- [002] research (versiones y OIDC): `.agents/working-progress/items/_done/002-research-stack-deploy-aws/research.md`
- [release-please-action](https://github.com/googleapis/release-please-action)
- [Configuring OpenID Connect in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)
- [004], [006], [008]
