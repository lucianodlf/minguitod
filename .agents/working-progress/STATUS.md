---
updated: 2026-12-14
focus: ["006"]
---

# Estado

## Foco
- [006] Sitio estático en AWS con CDK y subdominio Cloudflare (doing, F3 casi completa)

## Último hecho
- La demo está publicada en `https://minguitod-demo.lucianodlf.com.ar`. `./infra/scripts/05-verify.sh` dio 200 en las cinco rutas esperadas, 404 en `/no-existe/` y los tres headers de seguridad. La prueba manual también salió bien.
- Respondí tus tres `>cm` en `docs/deploy-aws.md`. El ID `E1J9DXBVQBVZ9P` es el de la distribución (lo muestra la confirmación del script), no el de una invalidación; corregido en `docs/deploy-aws.md` el 2026-12-14.
- En `.agents/working-progress/items/006-feat-sitio-estatico-aws-cdk/plan.md` marqué P3.4, P3.5 y V7, y anoté el desvío. El log del día está en `.agents/working-progress/log/2026-12.md`.

## Próximo paso
- Paso 6 de `docs/deploy-aws.md` (deploy por OIDC desde GitHub), que corresponde a [007].
- Cerrar lo pendiente de [006]: P3.6 (README), P4.2 (flat-rate Free de CloudFront), V1, V4, V5 y V6.

## [007] deploy por OIDC
- Resuelto el 2026-12-14: el rol usa `sub` inmutable (`lucianodlf@25226996/minguitod@1437745830`), la infra está redesplegada y el run manual `49325116865` de `deploy.yml` salió verde. `version.json` devuelve `d30a601...` (V8 hecho). Pendiente: V5 a V7 (releases).

## Verificación manual pendiente
- V5: `aws budgets describe-budgets --account-id 088912425790 --profile minguitod` y confirmar que el email sea el correcto.
- P4.2: suscribir la distribución al plan flat-rate Free y anotarlo.

## Futures
- Últimos 3 cerrados: 0 feat, 1 refactor/chore/fix; feat sin chequeo: 0.

<!-- wp:status -->
