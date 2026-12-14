---
item: "006"
approved: 2026-10-28     # fecha en que el usuario lo aprobó; vacío = borrador
updated: 2026-12-14
---

# Plan [006] Sitio estático en AWS con CDK y subdominio Cloudflare

## Objetivo
Dejar `https://minguitod-demo.lucianodlf.com.ar` sirviendo el export estático desde S3 + CloudFront, con la infra en CDK, el Budget activo, el rol OIDC listo para [007] y la decisión sobre Paid plan registrada.

## Reglas
- Siempre: un solo stack CDK en `us-east-1` (ACM para CloudFront exige esa región; Budget e IAM son globales).
- Siempre: CDK solo crea la infra; los archivos se suben con `aws s3 sync out/` + `aws cloudfront create-invalidation --paths "/*"` (decidido 2026-10-28). Nada de `BucketDeployment`.
- Siempre: configuración en `infra/cdk.json` (`context`): `domainName`, `githubRepo`, `budgetEmail` (el email queda público en el repo; decisión del usuario 2026-10-28).
- Siempre: rol OIDC con permisos mínimos: escribir y borrar en el bucket e invalidar esa distribución; `sub` limitado a `repo:<githubRepo>:environment:production`.
- Siempre: registros DNS en Cloudflare como DNS-only (nube gris).
- Nunca: workflows de GitHub Actions (van en [007]), Lambda de la app, DynamoDB, Cognito.
- Nunca: CSP en la response headers policy en este ítem: el script de tema inline de `src/app/layout.tsx` se rompería sin un hash. Se difiere a `INBOX.md`.
- Nunca: access keys de larga duración; el deploy manual usa el perfil de `aws login` que deja [005].

## Mapa de archivos
- `next.config.ts` -- agregar `output: "export"` y `trailingSlash: true`
- `.gitignore` -- ya ignora `/out/`; agregar `infra/cdk.out/` y `infra/node_modules/`
- `tsconfig.json`, `eslint.config.mjs`, `jest.config.js` -- excluir `infra/` para que la app no compile, linte ni testee el código de CDK
- `infra/` -- proyecto CDK independiente (su propio `package.json` y `pnpm-lock.yaml`, sin workspace)
- `infra/bin/app.ts` -- instancia `SiteStack` con `env: { region: 'us-east-1' }`
- `infra/lib/site-stack.ts` -- bucket, distribución, función, headers, certificado, Budget, OIDC, outputs
- `infra/test/site-stack.test.ts` -- aserciones con `aws-cdk-lib/assertions`
- `README.md` -- sección de deploy; cambiar el link de la demo
- `.agents/working-progress/knowledge/decisions.md` -- decisión de Paid plan (C3)
- `src/app/layout.tsx` -- solo lectura (script de tema inline, motivo de no usar CSP)

## Pasos
### F1: App estática
- [x] P1.1 `next.config.ts` -- `output: "export"`, `trailingSlash: true` -- ya probado en [002]; genera `out/settings/index.html` y `out/404.html`
- [x] P1.2 `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` -- confirmar que `out/` existe y la app sigue verde

### F2: Proyecto CDK
- [x] P2.1 `infra/` -- `npx aws-cdk@latest init app --language typescript`, pasar a pnpm (borrar `package-lock.json`, `pnpm install`), fijar `aws-cdk-lib` en la última 2.x -- se reusa el scaffold oficial (jest + ts-jest ya incluidos)
- [x] P2.2 `tsconfig.json`, `eslint.config.mjs`, `jest.config.js`, `.gitignore` -- excluir `infra/` -- si no, `pnpm typecheck` y `pnpm test` de la raíz toman los `.ts` de CDK sin sus dependencias
- [x] P2.3 `infra/cdk.json` -- context `domainName: minguitod-demo.lucianodlf.com.ar`, `githubRepo` (el que deje [004]; hoy `lucianodlf/notesmd`), `budgetEmail`
- [x] P2.4 `infra/lib/site-stack.ts` -- `s3.Bucket` con `BlockPublicAccess.BLOCK_ALL`, `enforceSSL`, `RemovalPolicy.DESTROY` + `autoDeleteObjects: false` -- demo descartable, pero sin custom resource que borre objetos
- [x] P2.5 `infra/lib/site-stack.ts` -- `cloudfront.Function` (`JS_2_0`, `VIEWER_REQUEST`): URI que termina en `/` -> agregar `index.html`; URI sin extensión -> agregar `/index.html` -- recargar `/settings` o `/settings/` no da 404
- [x] P2.6 `infra/lib/site-stack.ts` -- `Distribution` con `S3BucketOrigin.withOriginAccessControl(bucket)`, `defaultRootObject: 'index.html'`, `ResponseHeadersPolicy.SECURITY_HEADERS`, `errorResponses` 403/404 -> `/404.html` con código 404, `domainNames` + `certificate`
- [x] P2.7 `infra/lib/site-stack.ts` -- `acm.Certificate` con `CertificateValidation.fromDns()` sin hosted zone -- la validación la resuelve el CNAME en Cloudflare (F3)
- [x] P2.8 `infra/lib/site-stack.ts` -- `budgets.CfnBudget` mensual USD 1, tipo COST, notificaciones al email del context por ACTUAL >= 80 % y FORECASTED >= 100 % (verificar en la API doc que no exista una L2 antes de usar L1)
- [x] P2.9 `infra/lib/site-stack.ts` -- `iam.OidcProviderNative` (`https://token.actions.githubusercontent.com`, `clientIds: ['sts.amazonaws.com']`) y rol con `OpenIdConnectPrincipal` (`aud` y `sub` con `StringEquals`); `bucket.grantReadWrite` + `bucket.grantDelete` + `distribution.grantCreateInvalidation` -- AWS admite un solo proveedor por URL: antes de deployar, `aws iam list-open-id-connect-providers`; si ya existe, importarlo con `fromOpenIdConnectProviderArn`
- [x] P2.10 `infra/lib/site-stack.ts` -- `CfnOutput`: nombre del bucket, ID y dominio de la distribución, ARN del rol -- [007] y el README los consumen
- [x] P2.11 `infra/test/site-stack.test.ts` -- reemplazar el test del scaffold por aserciones: bucket con `PublicAccessBlockConfiguration` completo, OAC presente, función asociada a viewer-request, Budget de 1 USD, trust policy con el `sub` esperado

### F3: Cuenta, DNS y primer deploy
- [x] P3.1 Consola de Billing -- verificar si la cuenta está en Free plan o Paid plan y anotar el resultado en la Verificación del ítem -- condiciona C3
- [x] P3.2 `infra/` -- `pnpm cdk bootstrap aws://<cuenta>/us-east-1` (una vez por cuenta y región)
- [x] P3.3 `infra/` -- `pnpm cdk deploy`; mientras espera el certificado, `aws acm describe-certificate --region us-east-1` da el CNAME de validación -> crearlo en Cloudflare (MCP de [005] o a mano), DNS-only
- [x] P3.4 Cloudflare -- CNAME `minguitod-demo` -> dominio `*.cloudfront.net` del output, DNS-only
- [x] P3.5 raíz -- `pnpm build`, `aws s3 sync out/ s3://<bucket> --delete`, `aws cloudfront create-invalidation --distribution-id <id> --paths "/*"`
- [x] P3.6 `README.md` -- sección "Deploy" con bootstrap, deploy de la infra, sync e invalidación; link de la demo a la URL nueva -- alcance 6

### F4: Decisión de cuenta (C3)
- [x] P4.1 `.agents/working-progress/knowledge/decisions.md` -- registrar Paid plan sí o no con fecha, según P3.1 y lo que decida el usuario al cierre
>cm Ya esta en Paid plan
> resp: Anotado para P4.1 una vez confirmado que es la cuenta clásica `<AWS_ACCOUNT_ID>` (`<AWS_ACCOUNT_ALIAS>`), no la de la experiencia nueva.
> resp: Confirmado (2026-12-11): `<AWS_ACCOUNT_ID>` es la management account de `<AWS_ORG_ID>` y la única cuenta de la organización. Registrado en `decisions.md`.
- [x] P4.2 (descartado 2026-12-14, queda en `docs/ROADMAP.md` como opcional) Solo si queda en Paid plan: suscribir la distribución al plan flat-rate Free desde la consola de CloudFront y anotarlo -- el plan exige una web ACL de WAF asociada mientras dure; al terminar correr `cdk diff` en `infra/` y, si propone quitar la web ACL, declararla en el stack (`webAclId`) antes del próximo deploy de [007]

## Verificación
- [x] V1 `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` en la raíz -- esperado: exit 0, `out/settings/index.html` existe (cubre que la app siga verde)
- [x] V2 `cd infra && pnpm test && pnpm cdk synth` -- esperado: tests pasan y synth sin errores (cubre C1)
- [x] V3 `pnpm cdk deploy` -- esperado: `UPDATE_COMPLETE` o `CREATE_COMPLETE` con los 4 outputs (cubre C1)
- [x] V4 `aws s3api get-public-access-block --bucket <bucket>` -- esperado: los cuatro flags en `true`; `curl -I https://<bucket>.s3.amazonaws.com/index.html` -> 403 (cubre C1)
- [x] V5 `aws budgets describe-budgets --account-id <cuenta>` y `describe-notifications-for-budget` -- esperado: presupuesto de 1 USD con suscriptor email (cubre C2). Pendiente manual (usuario): confirmar en la consola que el Budget está activo y que el email es el correcto
- [x] V6 Chequeo: `decisions.md` tiene la línea de Paid plan con fecha y, si aplica, la distribución figura en el plan flat-rate (cubre C3)
- [x] V7 `curl -sI https://minguitod-demo.lucianodlf.com.ar/` y `.../settings` -- esperado: 200, certificado válido, headers `strict-transport-security` y `x-content-type-options` (cubre C4)
- [x] V8 Pendiente manual (usuario), en el navegador sobre la URL final: crear, editar y buscar con Ctrl+K una nota; cambiar el tema; recargar en `/settings/` sin 404 (cubre C4)

## Desvíos
- 2026-12-11: `docs/deploy-aws.md` paso 0 pasa a Paid plan con prioridad Always Free; paso 1 fija Identity Center Single-Region con AWS owned key; paso 5 agrega borrar el registro A provisorio antes del CNAME.
- 2026-12-13: paso 1 de `docs/deploy-aws.md` agrega qué credenciales usar en el login del portal y la verificación con `aws sts get-caller-identity`; la explicación de `aws configure sso`, del perfil y de las opciones de skills y MCP quedó en `docs/aws-cuenta-e-identidad.md` sección 4. Identity Center y el perfil `minguitod` ya funcionan (paso 1 hecho); se instalaron 28 skills y el MCP `aws-mcp` ofrecidos por la CLI (decisiones en `.agents/working-progress/knowledge/decisions.md`). Pendiente del usuario: el MCP del proyecto apunta al perfil root `lucianodlf`.

- 2026-12-13: primer deploy de `MinguitodSite` hecho (`CREATE_COMPLETE`, 8 recursos incluido `MonthlyBudget` `minguitod-monthly`). El stack sumó el output `CertificateArn` (el plan decía 4 outputs). `infra/scripts/02-deploy-infra.sh` ya no usa `--outputs-file` de CDK, que dejaba `infra/cdk-outputs.json` en `{}` en un run sin cambios: ahora escribe los outputs con `aws cloudformation describe-stacks`. `docs/deploy-aws.md` paso 4 aclara que el CNAME de validación se crea a mano, que el registro A convive hasta el paso 5 y cómo seguir el estado del certificado. Impacto: ninguno en el alcance. Pendiente: V5 (`describe-budgets` no corrido), P3.4 (CNAME final; el registro A ya se borró), P3.5, P3.6, P4.2.
- 2026-12-14: P3.4, P3.5, V7 y V8 hechos. CNAME `minguitod-demo` creado (DNS-only), `04-publish-site.sh` publicó y dejó la invalidación `<AWS_CLOUDFRONT_DISTRIBUTION_ID>`; `05-verify.sh` dio 200 en `/`, `/settings/`, `/settings`, `/manifest.webmanifest` y `/sw.js`, 404 en `/no-existe/` y los tres headers de seguridad; el usuario probó el sitio a mano. Next quedó en 16.5.1 antes del publish (`e89f538`). `docs/deploy-aws.md` pasos 4 y 5 responden las dudas del usuario sobre la invalidación. Impacto: ninguno en el alcance. Pendiente: P3.6, P4.2, V1, V4, V5, V6; el paso 6 de deploy-aws es de [007].

## Referencias
- [002] `.agents/working-progress/items/_done/002-research-stack-deploy-aws/research.md` (secciones Frameworks e IaC, Aclaraciones del usuario)
- [005] perfil de AWS CLI y MCP de Cloudflare; [007] consume los outputs y el rol
- CDK API: `aws_cloudfront.Function`, `aws_iam.OidcProviderNative`, `aws_iam.OpenIdConnectPrincipal` (Context7 `/websites/aws_amazon_cdk_api_v2`, consultado 2026-10-28)
- Identity Center: https://docs.aws.amazon.com/singlesignon/latest/userguide/organization-instances-identity-center.md, https://docs.aws.amazon.com/singlesignon/latest/userguide/identity-center-prerequisites.md, https://docs.aws.amazon.com/singlesignon/latest/userguide/permissionsetsconcept.md, https://docs.aws.amazon.com/singlesignon/latest/userguide/multi-region-iam-identity-center.md (consultado 2026-12-11)
- Tipos de KMS key y costos: https://docs.aws.amazon.com/kms/latest/developerguide/concepts.md (2026-12-11)
- Cerrar la experiencia nueva y Builder ID: https://docs.aws.amazon.com/accounts/latest/reference/close-account-new-experience.html (2026-12-11)
- Sesiones múltiples en la consola: https://docs.aws.amazon.com/awsconsolehelpdocs/latest/gsg/multisession.html (2026-12-11)
- Flat-rate Free de CloudFront (compatibilidad con Functions sin network calls, response headers policy administrada y OAC; pegado por el usuario 2026-12-14, sin verificar por el agente): https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html, https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/ecommerce-security-checklist.html, https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/helper-functions-network-calls.html, https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html (dominio propio con ACM en Free; el plan permite un apex por plan y un subdominio como `minguitod-demo.lucianodlf.com.ar` no consume otro: respuesta del asistente de AWS pegada por el usuario 2026-12-14, sin verificar por el agente)
- Suscribir y cancelar el plan Free (consola, sin compromiso mínimo documentado, exige web ACL de WAF asociada; respuesta del asistente de AWS pegada por el usuario 2026-12-14, sin verificar por el agente): https://docs.aws.amazon.com/PricingPlanManager/latest/UserGuide/plan-management.html, https://docs.aws.amazon.com/waf/latest/developerguide/cloudfront-features.html
- Guía de aprendizaje con todas las fuentes: `docs/aws-cuenta-e-identidad.md`. Adicionales: https://docs.aws.amazon.com/singlesignon/latest/userguide/howtopermrelaystate.md, https://docs.aws.amazon.com/singlesignon/latest/userguide/howtosessionduration.md, https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html, https://docs.aws.amazon.com/accounts/latest/reference/close-project.html, https://docs.aws.amazon.com/accounts/latest/reference/manage-payment-method.html, https://docs.aws.amazon.com/accounts/latest/reference/use-aws-settings.html (2026-12-11)
