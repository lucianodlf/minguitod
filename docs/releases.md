# Versionado, releases y deploy

Cómo una versión llega de un commit a `https://minguitod-demo.lucianodlf.com.ar`. Todo corre en GitHub Actions; la infra (S3, CloudFront, rol OIDC) se crea aparte con [`deploy-aws.md`](./deploy-aws.md).

## Resumen

```text
commits convencionales -> push a main -> release-please abre/actualiza el PR de release
PR de release mergeado -> tag vX.Y.Z + GitHub Release + CHANGELOG.md -> deploy a S3 + CloudFront
```

| Workflow | Archivo | Cuándo corre | Qué hace |
|---|---|---|---|
| CI | `.github/workflows/ci.yml` | push y PR a `main` | lint, typecheck, test:ci, build; y test + synth de `infra/` |
| Release | `.github/workflows/release.yml` | push a `main` | release-please; si se creó un release, llama a Deploy con el tag |
| Deploy | `.github/workflows/deploy.yml` | llamado por Release, o a mano | build del tag, sync a S3, invalidación de CloudFront |

## 1. Versionar: commits convencionales

El mensaje de cada commit decide la versión (formato en `wp conv commits`: `tipo(ámbito)!: descripción`).

| Commit | Efecto en la versión | Aparece en `CHANGELOG.md` |
|---|---|---|
| `feat:` | minor (`0.1.0` a `0.2.0`) | si, "Features" |
| `fix:` | patch (`0.1.0` a `0.1.1`) | si, "Bug Fixes" |
| `perf:`, `revert:` | patch | si |
| `tipo!:` o footer `BREAKING CHANGE:` | major | si |
| `chore`, `docs`, `style`, `refactor`, `test`, `build`, `ci` | patch si hay otros cambios | no (ocultos) |

- Si desde el último release solo hay commits ocultos, release-please no abre PR ("No user facing commits"). Los PR de Dependabot (`chore(deps): ...`) y los `chore(wp)` entran en esa categoría.
- Con la config actual (`bump-minor-pre-major` sin definir, o sea `false`) un cambio incompatible mientras la versión sea `0.x` salta a `1.0.0`. Si querés que en `0.x` solo suba minor, agregá `"bump-minor-pre-major": true` en `release-please-config.json`.
- Para forzar una versión concreta: footer `Release-As: 1.0.0` en un commit.

## 2. Push a `main`: el PR de release

Cada push a `main` ejecuta `release.yml`. release-please junta los commits desde el último release y abre (o actualiza) el PR `chore(main): release X.Y.Z` con:

- `package.json` con la versión nueva y `.release-please-manifest.json` (fuente de verdad de la versión actual).
- Una sección nueva en `CHANGELOG.md` con los commits visibles, agrupados por tipo.

El PR queda abierto acumulando commits hasta que lo mergees: vos decidís cuándo se publica. Revisá la versión propuesta y el changelog antes de mergear.

Primera vez (sin tags previos): si el PR arrastra commits viejos que no querés en el changelog, agregá `"bootstrap-sha": "<sha del commit anterior al primero que querés incluir>"` en `release-please-config.json`. Se ignora después del primer PR mergeado.

El PR lo crea `GITHUB_TOKEN`, y GitHub no dispara workflows por eventos creados con ese token: el CI no corre sobre el PR de release. No molesta porque el release solo cambia versión y changelog, y el deploy hace su propio build. Si algún día exigís checks obligatorios en `main`, hará falta un token distinto (ver la sección "Other actions on Release Please PRs" del README de `release-please-action`).

## 3. Mergear el PR de release

Al mergearlo, en el mismo run de `release.yml`:

1. release-please crea el tag `vX.Y.Z` y la GitHub Release con las notas.
2. El job `deploy` (con `needs` + `release_created == 'true'`) llama a `deploy.yml` con ese tag. Corre en el mismo run porque con `GITHUB_TOKEN` un workflow separado disparado por la release no arrancaría.

## 4. Deploy

`deploy.yml` (environment `production`, un deploy a la vez, sin cancelar el que está en curso):

1. Checkout del tag, `pnpm install --frozen-lockfile`, `pnpm build` (genera `out/`).
2. Escribe `out/version.json` con `{"version":"vX.Y.Z"}`.
3. Asume el rol de AWS por OIDC (sin access keys).
4. `aws s3 sync`: `_next/static` con cache inmutable de un año; el resto con `max-age=0,must-revalidate`; `--delete` quita lo que ya no existe.
5. Invalida `/*` en CloudFront.

Variables del environment `production` (no son secretos; las imprime `infra/scripts/github-setup.sh`): `AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL`. Si falta alguna, el primer paso del job falla con un mensaje claro.

### Redeploy y rollback a mano

```bash
gh workflow run deploy.yml                  # redeploy de main (version.json = SHA del commit)
gh workflow run deploy.yml -f tag=v0.2.0    # redeploy (o rollback) de un tag
gh run watch                                # seguir el run
```

## Verificar un release

```bash
gh pr list                                       # PR de release abierto
gh release view vX.Y.Z                           # release creada
git fetch --tags && git cat-file -t vX.Y.Z       # `commit` = tag liviano, `tag` = anotado
curl -s https://minguitod-demo.lucianodlf.com.ar/version.json   # {"version":"vX.Y.Z"}
```

## Configuración única

Ya hecha para este repo; hace falta si se recrea:

- Settings, Actions, General: **Allow GitHub Actions to create and approve pull requests**.
- Variable de repo `RELEASES_ENABLED=true`. Con otro valor (o sin definirla) `release.yml` no hace nada: es el interruptor para pausar releases (`gh variable set RELEASES_ENABLED --body false`).
- Environment `production` con las variables de arriba y el rol de [`deploy-aws.md`](./deploy-aws.md) (paso 6).

## Problemas conocidos

- **`AssumeRoleWithWebIdentity` falla en Deploy**: la condición `sub` del rol no coincide. Este repo usa `sub` inmutable: `repo:lucianodlf@25226996/minguitod@1437745830:environment:production` (se cambia en `infra/cdk.json` y requiere redeploy de la infra).
- **No aparece el PR de release**: `RELEASES_ENABLED` no es `true`, falta el permiso de crear PR, o solo hay commits ocultos desde el último release.
- **Deploy falla en "Verificar configuración"**: faltan variables en el environment `production`.
- **Validar los workflows en local**: `actionlint` (binario Go, no es dependencia del repo) desde la raíz.
