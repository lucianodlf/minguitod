# Deploy en AWS (S3 + CloudFront) con dominio en Cloudflare

Guía paso a paso para publicar MinguitoD en `https://minguitod-demo.lucianodlf.com.ar`. Todo lo que toca la cuenta de AWS, Cloudflare o la configuración de GitHub lo ejecutás vos; el repo trae el código de infraestructura (`infra/`), los scripts y los workflows listos.

Los IDs de la cuenta en esta guía se publican como marcadores (`<AWS_ACCOUNT_ID>`, `<AWS_ORG_ID>`...): reemplazalos por los tuyos. Cómo se anonimizan: `scripts/anon-filter.sh`.

Decisiones y fundamentos: `.agents/working-progress/items/_done/002-research-stack-deploy-aws/research.md` y planes de `006` y `007`.

## Qué se crea

| Recurso | Para qué | Costo esperado |
|---|---|---|
| S3 privado (Block Public Access, SSE-S3, solo TLS) | Archivos del export estático (`out/`, ~3 MB) | Centavos o cero con créditos |
| CloudFront con OAC + CloudFront Function | HTTPS, caché y `index.html` en subrutas (`/settings/`) | Always Free (1 TB / 10M requests por mes) |
| Certificado ACM en `us-east-1` | TLS del subdominio | Gratis |
| AWS Budget de USD 1 con alertas por email | Aviso ante cualquier gasto | Gratis |
| Proveedor OIDC + rol IAM | Deploy desde GitHub Actions sin access keys | Gratis |

Lo que **no** se crea: Lambda, DynamoDB, Cognito (diferidos, ver `docs/backend-aws.md`).

## Requisitos locales

- AWS CLI v2, Node 22 (`.nvmrc`) y pnpm 10 (`corepack enable`).
- Acceso al panel de Cloudflare de `lucianodlf.com.ar` (o el MCP de Cloudflare autenticado).
- Opcional: `gh` (GitHub CLI) para el paso 6.

## Paso 0 — Cuenta y plan

Se usa **solo la cuenta clásica `<AWS_ACCOUNT_ID>`** (`<AWS_ACCOUNT_ALIAS>`, registro "advanced", management account de la organización `<AWS_ORG_ID>`). La "experiencia nueva" de AWS (proyectos en `settings.aws.com`, login con Builder ID) no admite root, IAM ni Identity Center y no se usa.

La cuenta está en **Paid plan**, con este criterio:

- Prioridad: quedarse dentro de los servicios Always Free (S3, CloudFront, ACM, IAM, Budgets).
- Limitar el gasto antes que mantener la demo: si el Budget avisa un cargo, se desactivan recursos (deshabilitar la distribución o correr "Desarmar todo") en lugar de pagar.
- En Paid plan el Budget de USD 1 **solo alerta**, no frena el gasto. La protección fuerte es suscribir la distribución al plan flat-rate Free de CloudFront después del paso 4 (P4.2 de [006]); leer en ese momento qué pasa al superar sus límites.

Decisión registrada en `.agents/working-progress/knowledge/decisions.md` (criterio C3 de [006]).

## Paso 1 — No operar como root

Conceptos (organization instance, permission sets, KMS, preguntas de `aws configure sso`): `docs/aws-cuenta-e-identidad.md`.

Hoy el perfil autentica como `root`. La organización ya existe con todas las features (`aws organizations describe-organization`), así que se crea una **organization instance** de Identity Center en la management account.

1. Consola de AWS (como root, región `us-east-1`) → **IAM Identity Center** → Enable.
2. En **Instance configuration** elegí **Single-Region instance** (la opción por defecto):
   - Cifrado con **AWS owned key**: sin costo. Las opciones **Multi-Region** y **Custom** (create new key) crean una KMS key administrada por el cliente, que tiene cargo mensual y por uso.
   - **Primary Region** `us-east-1`: no se puede cambiar después.
   - **Permission sets** habilitados: no se pueden deshabilitar, y es lo que se necesita.
   - Sin regiones adicionales: se pueden agregar después (requieren customer managed key, con costo).
3. Users → Add user (tu email) → Permission sets → `AdministratorAccess` (podés achicarlo después, por ejemplo con `PowerUserAccess` para el día a día) → asignarlo a la cuenta `<AWS_ACCOUNT_ID>`.
4. En la terminal:

```bash
aws configure sso --profile minguitod
```
>cm Me pide ingresar una url. que deberia poner?
> resp: La AWS access portal URL. Tu instancia tiene el identity store `<AWS_IDENTITY_STORE_ID>`, así que la URL por defecto es `https://<AWS_IDENTITY_STORE_ID>.awsapps.com/start`; confirmala en la consola de Identity Center → Settings ("AWS access portal URL"). Después: SSO region `us-east-1`, scopes `sso:account:access` (Enter), autorizás en el navegador, elegís la cuenta `<AWS_ACCOUNT_ID>` y el rol `AdministratorAccess`, region por defecto `us-east-1`. Detalle en `docs/aws-cuenta-e-identidad.md` sección 4.
```
MinguitoD on  main [!⇡] via  v22.13.0 took 1m10s
❯ aws configure sso --profile minguitod
SSO session name (Recommended): lucianodlf
SSO start URL [None]:

```

```bash
aws sso login --profile minguitod
```

El login del navegador es el del portal de Identity Center: usuario (username, no el email de root) y una contraseña que se define con el email de invitación o con **Reset password** en Identity Center → Users. No es la de root. Verificá con `aws sts get-caller-identity --profile minguitod`: el ARN debe contener `AWSReservedSSO_AdministratorAccess`. Qué escribe `aws configure sso`, qué es el perfil y las opciones de skills y MCP que ofrece al final: `docs/aws-cuenta-e-identidad.md`, sección 4.

5. Activá MFA en root y guardá sus credenciales; no las uses para el día a día.

Opcional: **Turn on multi-session** en el menú de la cuenta de la consola permite tener hasta cinco sesiones (root, usuario de Identity Center, otra cuenta) abiertas a la vez en el mismo navegador. Es solo del navegador: no agrega ni muestra cuentas en Organizations.

## Paso 2 — Chequeo previo (solo lectura)

```bash
export AWS_PROFILE=minguitod
```

```bash
./infra/scripts/00-preflight.sh
```

Muestra la identidad (avisa si es root), si ya existe un proveedor OIDC de GitHub (AWS admite uno por URL; si existe, exportá `EXISTING_OIDC_PROVIDER_ARN` como indica el script), si falta el bootstrap de CDK y el estado del stack.

>cm salida:
```bash
 ./infra/scripts/00-preflight.sh
==> Identidad del perfil 'minguitod'
    arn:aws:sts::<AWS_ACCOUNT_ID>:assumed-role/AWSReservedSSO_AdministratorAccess_<AWS_SSO_ROLE_SUFFIX>/lucianodlf
==> Cuenta y región
    cuenta: <AWS_ACCOUNT_ID>  región: us-east-1
==> Proveedor OIDC de GitHub existente (AWS admite uno por URL)
    No existe: el stack lo crea.
==> Bootstrap de CDK en us-east-1
    Falta. Siguiente paso: ./01-bootstrap.sh
==> Stack MinguitodSite
    No desplegado todavía.
```


## Paso 3 — Bootstrap de CDK (una vez por cuenta y región)

```bash
./infra/scripts/01-bootstrap.sh
```

>cm salida:
```bash
 ./infra/scripts/01-bootstrap.sh 
Se va a crear el stack CDKToolkit en aws://<AWS_ACCOUNT_ID>/us-east-1. ¿Continuar? [s/N] s
Lockfile is up to date, resolution step is skipped
Packages: +297
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

   ╭───────────────────────────────────────────────╮
   │                                               │
   │     Update available! 10.30.2 → 12.29.0.      │
   │     Changelog: https://pnpm.io/v/12.29.0      │
   │   To update, run: corepack use pnpm@12.29.0   │
   │                                               │
   ╰───────────────────────────────────────────────╯

Downloading aws-cdk-lib@2.275.0: 37.86 MB/37.86 MB, done
Downloading @aws-cdk/asset-awscli-v1@2.2.292: 21.17 MB/21.17 MB, done
Downloading aws-cdk@2.1147.0: 8.13 MB/8.13 MB, done
Progress: resolved 297, reused 253, downloaded 44, added 297, done

dependencies:
+ aws-cdk-lib 2.275.0
+ constructs 10.8.1

devDependencies:
+ @types/jest 29.5.14
+ @types/node 24.19.2
+ aws-cdk 2.1147.0
+ jest 29.7.0
+ ts-jest 29.4.15
+ ts-node 10.9.2
+ typescript 5.9.3

Done in 2.9s using pnpm v10.30.2

> minguitod-infra@0.1.0 cdk /home/rafiki/Projects/MinguitoD/infra
> cdk bootstrap aws://<AWS_ACCOUNT_ID>/us-east-1

npm warn Unknown env config "verify-deps-before-run". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
npm warn Unknown env config "npm-globalconfig". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
npm warn Unknown env config "_jsr-registry". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
npm notice
npm notice New minor version of npm available! 11.18.0 -> 11.21.3
npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.21.3
npm notice To update run: npm install -g npm@11.21.3
npm notice
 ⏳  Bootstrapping environment aws://<AWS_ACCOUNT_ID>/us-east-1...
Trusted accounts for deployment: (none)
Trusted accounts for lookup: (none)
Using default execution policy of 'arn:aws:iam::aws:policy/AdministratorAccess'. Pass '--cloudformation-execution-policies' to customize.
CDKToolkit: creating CloudFormation changeset...
✅  Environment aws://<AWS_ACCOUNT_ID>/us-east-1 bootstrapped.
****************************************************
*** Newer version of CDK is available [2.1150.0] ***
*** Upgrade recommended (npm install -g aws-cdk) ***
****************************************************
```


## Paso 4 — Desplegar la infraestructura y validar el certificado

```bash
export BUDGET_EMAIL=tu-email@ejemplo.com
```

```bash
./infra/scripts/02-deploy-infra.sh
```

El script corre los tests, muestra `cdk diff`, pide confirmación y despliega. CloudFormation se queda esperando hasta que el certificado ACM se valide: **en otra terminal**:

```bash
AWS_PROFILE=minguitod ./infra/scripts/03-acm-dns-record.sh
```

Te imprime el CNAME de validación. En Cloudflare → DNS → Records → Add record:

| Tipo | Nombre | Destino | Proxy |
|---|---|---|---|
| CNAME | `_xxxx.minguitod-demo` (lo que imprima el script) | `_yyyy.acm-validations.aws` | **DNS only** (nube gris) |

El CNAME lo creás vos a mano: CDK no gestiona Cloudflare, y mientras no exista el stack sigue en `CREATE_IN_PROGRESS` y el certificado en `Pending validation` (en ese estado el stack todavía no tiene outputs). Cloudflare no permite proxyar destinos `acm-validations.aws`. Cuando ACM valida (unos minutos), el stack sigue creando la distribución y el deploy termina con los outputs (`BucketName`, `DistributionId`, `DistributionDomainName`, `DeployRoleArn`, `CertificateArn`), guardados en `infra/cdk-outputs.json` (no se versiona).

El CNAME de validación tiene otro nombre (`_xxxx.minguitod-demo...`) que el registro `A` de `minguitod-demo`, así que no chocan: el `A` se queda hasta el paso 5.

Para seguir el estado sin la consola (reemplazá `<ARN>` por el `CertificateArn` que ves en ACM):

```bash
aws acm describe-certificate --certificate-arn <ARN> --region us-east-1 --profile minguitod --query Certificate.Status --output text
dig +short CNAME _xxxx.minguitod-demo.lucianodlf.com.ar
```

El primero debe pasar de `PENDING_VALIDATION` a `ISSUED`. Si `dig` no devuelve el destino `acm-validations.aws`, el registro todavía no se propagó o está mal escrito.

Sin dominio propio (solo `*.cloudfront.net`): `DOMAIN_NAME= ./infra/scripts/02-deploy-infra.sh` y salteá los CNAME.

## Paso 5 — Apuntar el subdominio y publicar

Hoy `minguitod-demo` es un registro `A 192.0.2.1` proxied (la página "en construcción"). Un CNAME no puede convivir con otro registro del mismo nombre: **borrá ese registro A** en Cloudflare → DNS → Records justo antes de crear el CNAME (el sitio queda sin respuesta unos segundos).

En Cloudflare, el registro nuevo:

| Tipo | Nombre | Destino | Proxy |
|---|---|---|---|
| CNAME | `minguitod-demo` | `dxxxx.cloudfront.net` (output `DistributionDomainName`) | **DNS only** |

DNS-only para no encadenar dos CDN (Cloudflare delante de CloudFront complica el TLS y la caché).

Primer deploy del sitio (build + `s3 sync` + invalidación):

```bash
./infra/scripts/04-publish-site.sh
```
>cm Complete el publish, quedo en espera mostrando <AWS_CLOUDFRONT_DISTRIBUTION_ID> (esto lo devulve amazon? como puedo verificar en la consola de amazon?)
> resp: No: `<AWS_CLOUDFRONT_DISTRIBUTION_ID>` es el ID de la distribución de CloudFront (output `DistributionId`), y aparece en la confirmación `Publicar ... e invalidar <AWS_CLOUDFRONT_DISTRIBUTION_ID>? [s/N]`, que espera tu respuesta. El ID de la invalidación es otro y lo imprime la última línea del script después de confirmar. En la consola: CloudFront → Distributions → `<AWS_CLOUDFRONT_DISTRIBUTION_ID>` → pestaña **Invalidations** (`In progress` / `Completed`). Por CLI: `aws cloudfront list-invalidations --distribution-id <AWS_CLOUDFRONT_DISTRIBUTION_ID> --profile minguitod`, o `aws cloudfront wait invalidation-completed --distribution-id <AWS_CLOUDFRONT_DISTRIBUTION_ID> --id <InvalidationId> --profile minguitod`.

Verificación (no necesita credenciales):

```bash
./infra/scripts/05-verify.sh https://minguitod-demo.lucianodlf.com.ar
```

>cm La verificacion dio ok:
> resp: Confirmado: las seis rutas responden lo esperado (`/no-existe/` da 404 a propósito) y los tres headers de seguridad están presentes.
```bash
./infra/scripts/05-verify.sh https://minguitod-demo.lucianodlf.com.ar

ok   200 /
ok   200 /settings/
ok   200 /settings
ok   200 /manifest.webmanifest
ok   200 /sw.js
ok   404 /no-existe/
Headers de seguridad:
x-frame-options: SAMEORIGIN
x-content-type-options: nosniff
strict-transport-security: max-age=31536000
{"version":"e89f538-dirty"}
```
>cm manual tambien funciona
> resp: Anotado: la demo queda validada de punta a punta; falta el paso 6.

Después probá a mano: crear, editar y buscar con `Ctrl+K`; cambiar el tema; recargar en `/settings/` sin 404; instalar como app (PWA) y abrirla sin conexión.

## Paso 6 — Deploy automático desde GitHub (OIDC + release-please)

```bash
AWS_PROFILE=minguitod ./infra/scripts/github-setup.sh
```

Imprime los comandos `gh` para crear el environment `production` y sus variables (`AWS_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL`). No hay secretos: el rol se asume por OIDC y solo acepta tokens de `repo:lucianodlf@25226996/minguitod@1437745830:environment:production` (formato inmutable del `sub`, que usa este repo).

Además, en GitHub → Settings → Actions → General: **Allow GitHub Actions to create and approve pull requests** (release-please abre el PR de release).

Con eso queda el flujo de releases y deploy automático (commits convencionales, PR de release, tag, deploy, redeploy manual, interruptor `RELEASES_ENABLED`): ver [`releases.md`](./releases.md).

## Desarmar todo

```bash
aws s3 rm "s3://$(aws cloudformation describe-stacks --stack-name MinguitodSite --query "Stacks[0].Outputs[?OutputKey=='BucketName'].OutputValue" --output text)" --recursive
```

```bash
cd infra && pnpm cdk destroy MinguitodSite
```

Y borrá los dos CNAME en Cloudflare.

## Problemas conocidos

- **`OptInRequired`** en Route 53 / EC2: la cuenta no terminó el registro. No afecta a este stack (no usa Route 53), pero completalo antes del paso 3.
- **El deploy queda colgado en `SiteCertificate`**: falta el CNAME de validación o está proxyado (nube naranja).
- **403/404 en `/settings`**: verificá que la distribución tenga asociada la función `IndexRewrite` (viewer-request).
- **CSP**: no se configura Content-Security-Policy porque el script inline de tema de `src/app/layout.tsx` necesitaría un hash. Pendiente en el ítem [010] (`.agents/working-progress/items/010-chore-csp-script-tema.md`).
