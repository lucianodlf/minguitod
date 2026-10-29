---
item: "002"
decision: Con qué arquitectura, IaC y pipeline se despliega MinguitoD en AWS a costo cero sostenido, y cómo se divide el trabajo hasta verlo online.
validation: high
updated: 2026-10-28
---

# Research [002] Stack y despliegue en AWS free tier

## Resumen
La app actual no necesita backend: con `output: "export"` compila a 3,2 MB estáticos sin tocar código (probado). Recomendación: S3 privado + CloudFront (OAC + CloudFront Function) con AWS CDK en TypeScript, deploy por GitHub Actions con OIDC, releases con release-please (`vX.Y.Z`). Lambda + DynamoDB + Cognito entran recién cuando haya una feature que los justifique (sync/cuentas), con Lambda Function URL en vez de API Gateway. La pre-investigación tiene tres datos erróneos (API Gateway, Cognito, DynamoDB) y omite el cambio de free tier de 2025: una cuenta en "Free plan" se cierra a los 6 meses, así que el demo exige cuenta en "Paid plan" con alarma de presupuesto. Docker no aporta al deploy estático; queda opcional (GHCR). Veredicto: seguir, con una aclaración pendiente del usuario (tipo de cuenta AWS).

## Pregunta y criterio
Decidir cómo desplegar en AWS el conjunto actual de features (notas locales en IndexedDB, búsqueda, editor, tema) con:
- Costo USD 0 sostenido en el tiempo (no solo durante créditos), con protección ante facturas sorpresa.
- Stack AWS mostrable en portfolio (IaC, CI/CD, OIDC, releases), manteniendo React + Next.js.
- Prácticas estándar de open source, sin sobreingeniería para un demo.
- Herramientas oficiales de agentes instaladas a nivel proyecto.

## Hallazgos

### Free tier de AWS (modelo vigente)
- Desde el 2025-07-15 una cuenta nueva elige "Free plan" (hasta USD 200 en créditos, sin cobros) o "Paid plan". Fuente: aws.amazon.com/free, consultado 2026-10-28. Estado: verified
- El Free plan "closes on its own 6 months after you open it or when your credits run out"; luego AWS suspende la cuenta y borra todo a los 90 días si no se pasa a Paid. Fuente: aws.amazon.com/free y Free Tier FAQs, consultado 2026-10-28. Estado: verified
- En Paid plan se mantienen los servicios Always Free "as long as you are an AWS customer". Fuente: Free Tier FAQs, consultado 2026-10-28. Estado: verified
- Lambda: 1M requests y 400.000 GB-s por mes en el free tier. Fuente: aws.amazon.com/lambda/pricing, consultado 2026-10-28. Estado: verified (otras fuentes AWS lo listan como Always Free)
- DynamoDB: el free tier mensual es 25 GB de almacenamiento + 25 WCU/25 RCU **en modo provisioned**, tabla Standard; on-demand no tiene capacidad gratis (sí los 25 GB). Fuente: aws.amazon.com/dynamodb/pricing, consultado 2026-10-28. Estado: verified
- API Gateway: 1M llamadas/mes (REST y HTTP) **solo 12 meses** para clientes nuevos; las cuentas posteriores a 2025-07-15 reciben créditos en su lugar. No es Always Free. Fuente: aws.amazon.com/api-gateway/pricing, consultado 2026-10-28. Estado: verified
- Lambda Function URLs no tienen precio propio (se paga la invocación Lambda). Fuente: aws.amazon.com/lambda/pricing, consultado 2026-10-28. Estado: verified
- Cognito Lite/Essentials: 10.000 MAU/mes gratis, sin vencimiento; Plus sin free tier. Fuente: aws.amazon.com/cognito/pricing, consultado 2026-10-28. Estado: verified
- S3: la página de precios no lista cuota Always Free; el uso entra por créditos. Los primeros 100 GB/mes de salida a internet son gratis (agregado entre servicios). Fuente: aws.amazon.com/s3/pricing, consultado 2026-10-28. Estado: verified
- CloudFront pay-as-you-go: 1 TB de salida, 10M requests y 2M invocaciones de CloudFront Functions por mes, Always Free (desde 2021-12). Excluye invalidaciones, Lambda@Edge y Origin Shield. Fuente: aws.amazon.com/free/networking y CloudFront FAQs (vía búsqueda), consultado 2026-10-28. Estado: verified
- CloudFront flat-rate "Free" (USD 0/mes): 1M requests, 100 GB, 5 GB de S3 incluidos, WAF, DNS de Route 53, logs; sin cargos por exceso. "Free Tier accounts cannot use CloudFront Flat-Rate Plans". Fuente: docs.aws.amazon.com/PricingPlanManager/latest/UserGuide/plans.html y aws.amazon.com/cloudfront/pricing, consultado 2026-10-28. Estado: verified
- AWS Budgets: presupuestos y notificaciones gratis; los dos primeros presupuestos con acciones, gratis. Fuente: aws.amazon.com/aws-cost-management/aws-budgets/pricing, consultado 2026-10-28. Estado: verified
- Amplify Hosting: 1.000 minutos de build, 5 GB almacenamiento, 15 GB servidos por mes, ligado al Free Tier (no Always Free). Fuente: aws.amazon.com/amplify/pricing (vía búsqueda), consultado 2026-10-28. Estado: unverified en duración para cuentas nuevas

### Frameworks e IaC
- Next.js con `output: "export"` genera HTML estático en `out/`; no soporta rutas dinámicas sin `generateStaticParams`, cookies, rewrites/redirects/headers, Server Actions ni optimización de imágenes por defecto. Fuente: docs de Next.js vía Context7 (`/vercel/next.js`), consultado 2026-10-28. Estado: verified
- Prueba local: con `output: "export"` y `trailingSlash: true` el build pasa sin cambios de código; rutas `/`, `/settings`, `/_not-found` estáticas; `out/` pesa 3,2 MB. `src/` no usa server features (grep de `use server`, `cookies()`, `headers()`, `next/image`, `route.ts`: sin resultados). Fuente: ejecución local 2026-10-28 (config restaurada después). Estado: verified
- Serverless Framework v4 es gratis para individuos y organizaciones con menos de USD 2M de ingresos, pero exige login o license/access key en cada uso, también en CI. Fuente: serverless.com/framework/docs/guides/upgrading-v4 y foro oficial (vía búsqueda), consultado 2026-10-28. Estado: verified
- AWS CDK v2: `aws-cdk-lib` 2.275.0 (2026-10-26). `S3BucketOrigin.withOriginAccessControl` crea el origen con OAC. Fuente: npm y CDK API docs, consultado 2026-10-28. Estado: verified
- OpenNext para AWS (SSR de Next en Lambda) está activo: v4.1.13 (2026-10-28). Fuente: GitHub releases, consultado 2026-10-28. Estado: verified
- Next.js latest es 16.4.3; el proyecto compila con 16.1.6. Desde 16.3, `next dev` instala guía para agentes versionada (docs + `AGENTS.md`). Fuente: npm y vercel.com/docs/agent-resources/skills, consultado 2026-10-28. Estado: verified

### CI/CD y versionado
- GitHub OIDC hacia AWS: proveedor `https://token.actions.githubusercontent.com`, audiencia `sts.amazonaws.com`, condición `sub` por rama o environment, `permissions: id-token: write`, acción `aws-actions/configure-aws-credentials`. Repos creados desde 2026-07-15 usan `sub` con IDs inmutables. Fuente: docs.github.com (OIDC in AWS), consultado 2026-10-28. Estado: verified
- Versiones latest: `aws-actions/configure-aws-credentials` v6.3.0, `actions/checkout` v7.0.1, `actions/setup-node` v7.1.0, `pnpm/action-setup` v6.1.0, `googleapis/release-please-action` v5.0.0, `docker/build-push-action` v7.4.0. El CI actual usa v4 de checkout, setup-node y pnpm. Fuente: GitHub releases API, consultado 2026-10-28. Estado: verified
- release-please crea un PR de release desde Conventional Commits, actualiza `CHANGELOG.md` y `package.json`, y al mergearlo crea tag y GitHub Release; outputs `release_created` y `tag_name`; necesita `contents`, `issues` y `pull-requests: write`. El README muestra ejemplo con `@v4` aunque la última es v5.0.0. Fuente: github.com/googleapis/release-please-action, consultado 2026-10-28. Estado: verified (cambios de v5 sin revisar)

### Herramientas de agentes (oficiales)
- Agent Toolkit for AWS: plugin `aws-core@claude-plugins-official` para Claude Code (MCP `https://aws-mcp.us-east-1.api.aws/mcp` + skills), sin costo adicional; requiere `uv` para el proxy MCP; rules file recomendado para `CLAUDE.md`. Fuente: docs.aws.amazon.com/agent-toolkit (what-is, quick-start), consultado 2026-10-28. Estado: verified
- El setup automático (`setup.md`, `aws configure agent-toolkit`) agrega reglas al `CLAUDE.md` del proyecto, pero no documenta si la config MCP es global o por proyecto. Fuente: raw.githubusercontent.com/aws/agent-toolkit-for-aws/.../setup.md, consultado 2026-10-28. Estado: verified (scope MCP: unverified)
- `claude plugin install` acepta `--scope user|project|local`, así que `aws-core` se puede instalar a nivel proyecto. Fuente: `claude plugin install --help`, Claude Code 2.1.312, 2026-10-28. Estado: verified
- Skills de Vercel se instalan/actualizan con `npx skills add vercel-labs/agent-skills --skill <nombre>`; existen además `next-dev-loop` (vercel/next.js) y `deploy-to-vercel`. Fuente: vercel.com/docs/agent-resources/skills, consultado 2026-10-28. Estado: verified
- En este repo las tres skills de Vercel y `github-actions-templates` están instaladas en `.agents/skills/` pero desactivadas (`skillOverrides: off` en `.claude/settings.local.json`). `github-actions-templates` es de `wshobson/agents`, no oficial. Fuente: lectura del repo 2026-10-28. Estado: verified

### Alternativa Supabase
- Free plan: 2 proyectos activos, 500 MB DB, 50.000 MAU, 1 GB storage, 5 GB egress; "Free projects are paused after 1 week of inactivity". Fuente: supabase.com/pricing, consultado 2026-10-28. Estado: verified

### Estado del repo (para limpieza)
- `README.md` todavía dice "NotesMD" y enlaza la demo de Vercel. `CHANGELOG.md` desactualizado (describe pre-init de tema con IndexedDB). Fuente: lectura del repo y `.agents/working-progress/INBOX.md`. Estado: verified
- Borrados sin commitear: `.serena/` completo y `.agents/working-context/`. Restos sin uso: `.claude/skills/gitnexus/` (4 skills, `.gitnexus` en `.gitignore`), `.claude/worktrees/` vacío, permisos viejos en `.claude/settings.local.json` (`my-notes-app/notesmd`, `mcp__serena__*`). Estado: verified
- `.github/workflows/claude.yml` y `claude-code-review.yml` dependen del secret `CLAUDE_CODE_OAUTH_TOKEN`; mantener o quitar es criterio del usuario. Estado: verified
- `docs/research-ci-cd-github-actions.md` y `docs/research-ui-supabase-features.md` son investigaciones de proceso dentro de `docs/` (producto). Estado: verified
- `shadcn` y `components.json` sí se usan (`@import "shadcn/tailwind.css"` en `src/app/globals.css`). Estado: verified
- `main` está 6 commits adelante de `origin/main` y divergió de `~/Projects/notesmd/` (INBOX y [001] C2): un push no sería fast-forward. El deploy por Actions depende de resolverlo. Estado: verified

### Validación de la pre-investigación (`.agents/working-progress/items/_done/002-research-stack-deploy-aws/inputs/pre-research-new-deploy.md`)
| Afirmación | Resultado |
|---|---|
| S3 + CloudFront para el frontend | Confirmada. Falta OAC, bucket privado y CloudFront Function para rutas de Next. |
| CloudFront 1 TB/mes gratis para siempre | Confirmada (pay-as-you-go Always Free). |
| API Gateway 1M llamadas "Always Free" | **Corregida**: 12 meses o créditos. Para costo cero sostenido, usar Lambda Function URL. |
| Lambda 1M requests Always Free | Confirmada. |
| DynamoDB 25 GB y capacidad "Always Free" | **Corregida en parte**: la capacidad gratis es solo en modo provisioned (25 WCU/RCU). |
| Cognito 50.000 MAU gratis | **Corregida**: 10.000 MAU (Lite/Essentials). |
| Serverless Framework recomendado para empezar | **Discutida**: exige login/key también en CI, sirve sobre todo para Lambdas. Para un repo TypeScript con frontend estático, CDK (oficial, mismo lenguaje) es más directo. |
| Express + serverless-http en una Lambda | **Descartada para este alcance**: no hay API que exponer con las features actuales. |
| "Costo real USD 0" sin matices | **Corregida**: con Free plan la cuenta se cierra a los 6 meses; hace falta Paid plan + Budgets. S3 sin cuota Always Free (centavos por debajo de USD 0,01 para 3 MB) salvo con el flat-rate Free de CloudFront. |
| Imágenes en S3 y CloudWatch alarms | Válidas como ideas futuras; fuera de este alcance (no hay adjuntos). |

## Opciones

### Hosting del frontend (features actuales)
| Opción | A favor | En contra | Costo |
|---|---|---|---|
| A. S3 privado + CloudFront (OAC) + CloudFront Function, CDK | Patrón de referencia AWS, IaC mostrable, sin servidores; la app ya compila estática | Hay que resolver rutas (`/settings/` -> `index.html`) e invalidaciones | USD 0 con flat-rate Free (Paid plan); con pay-as-you-go, centavos de S3 |
| B. Amplify Hosting | Cero infra, previews por PR | Free tier temporal, menos "stack" para mostrar, oculta la arquitectura | Gratis mientras dure free tier/créditos |
| C. OpenNext/SST (SSR en Lambda) | Next completo en AWS | La app no usa SSR; agrega Lambda, colas y caché sin beneficio | Bajo pero no garantizado 0 |
| D. Seguir en Vercel | Ya existe la demo | No cumple el objetivo AWS | USD 0 (Hobby) |

### IaC
| Opción | A favor | En contra |
|---|---|---|
| AWS CDK (TypeScript) | Oficial, mismo lenguaje que el repo, constructs de L2 para S3/CloudFront/OIDC/Budgets, valorado en empresas | Requiere `cdk bootstrap` (bucket y repo ECR de staging) |
| Serverless Framework v4 | Popular para Lambdas | Login/key obligatorio, débil para sitios estáticos, dependencia de un SaaS |
| SAM / CloudFormation | Oficial | Más verboso para CloudFront |
| Terraform/OpenTofu | Multi-cloud | Estado remoto que hay que alojar; menos "AWS nativo" |

### Backend futuro (cuando haya sync o cuentas)
| Opción | A favor | En contra |
|---|---|---|
| Lambda (Function URL detrás de CloudFront) + DynamoDB provisioned 25/25 + Cognito Essentials | Todo Always Free en Paid plan | Diseño de sync y auth es trabajo de features |
| Supabase Free | Postgres, auth y storage integrados, ya investigado | Se pausa tras 1 semana sin uso; no es AWS |

### Versionado e imágenes
| Opción | A favor | En contra |
|---|---|---|
| release-please + deploy al publicar release | Estándar en OSS, usa Conventional Commits (ya convención WP), genera CHANGELOG y tag `vX.Y.Z` | Un PR de release extra por ciclo |
| Tags a mano + workflow `on: push: tags: v*` | Simple | CHANGELOG manual |
| Docker (`nginx` sirviendo `out/`) publicado en GHCR por tag | Muestra empaquetado, permite self-host | No lo usa el deploy; mantenimiento extra |
| ECR | Nativo AWS | Sin cuota Always Free confirmada (unverified); innecesario sin cómputo que lo consuma |

## Evidencia en contra
- Se buscó si el flat-rate Free de CloudFront sirve con cuenta nueva: no sirve en Free plan, solo en Paid plan.
- Se buscó si API Gateway sigue siendo gratis para cuentas nuevas: no, pasa a créditos.
- Se probó si la app necesita servidor: no; el build estático pasó sin cambios de código.
- Riesgo: el flat-rate Free corta en 1M requests/100 GB (sin cobro); para un demo es suficiente.

## Recomendación
Veredicto: **seguir**, con una aclaración del usuario.

1. Arquitectura del alcance actual: Next.js `output: "export"` -> S3 privado + CloudFront con OAC, CloudFront Function para `index.html` en subrutas, headers de seguridad por response headers policy. Suscribir la distribución al plan flat-rate Free (USD 0 fijo, sin excesos) si la cuenta está en Paid plan.
2. IaC con AWS CDK v2 en TypeScript, en `infra/` dentro del mismo repo: stack del sitio, rol OIDC para GitHub y un AWS Budget de USD 1 con alerta por email.
3. CI/CD: mantener `ci.yml` (actualizando acciones a v7/v6), agregar release-please para tags `vX.Y.Z` y un workflow de deploy que corre al crearse la release (o `workflow_dispatch`), autenticado por OIDC sin access keys.
4. Lambda + DynamoDB + Cognito: no en esta épica. Entran con la primera feature que los necesite (sync entre dispositivos o notas compartidas), usando Function URL + DynamoDB provisioned + Cognito Essentials, todo Always Free. Supabase queda descartado como plan B por las pausas por inactividad.
5. Docker: opcional y de prioridad baja (imagen `nginx` en GHCR por release); ECR no.
6. Herramientas locales: `aws-core` con `claude plugin install aws-core@claude-plugins-official --scope project`, rules de Agent Toolkit en `CLAUDE.md`, subir Next a 16.4.x para el `AGENTS.md` versionado, actualizar y reactivar las skills de Vercel; la skill no oficial `github-actions-templates` se reemplaza o se quita.

Falta aclarar (criterio del usuario, no datos):
- ¿Hay cuenta AWS? ¿Free plan o Paid plan? El costo cero sostenido exige Paid plan + Budget; con Free plan el demo muere a los 6 meses.
- ¿Dominio propio o la URL `*.cloudfront.net`? Un dominio implica Route 53 (incluido en flat-rate) o DNS externo, y el certificado ACM debe estar en `us-east-1`.
- ¿Se mantienen los workflows de Claude (`claude.yml`, `claude-code-review.yml`) y la demo de Vercel?

### Aclaraciones del usuario (2026-10-28)
- Cuenta AWS en **Free plan**. Consecuencia: se cierra a los 6 meses o al agotar créditos, y no admite el flat-rate de CloudFront. Mientras dure, el costo es 0 (créditos); para sostener el demo hay que pasar a Paid plan antes del mes 6 (los Always Free siguen). Queda como C3 de [006].
- Dominio: `minguitod.demo.lucianodlf.com.ar`, zona en Cloudflare. Cloudflare ya se usó en `~/Projects/odoo/poliedrica-catalogo` (wrangler, Workers Static Assets, custom domain `poliedricaweb.demo.lucianodlf.com.ar`); en `~/Projects/odoo/poliedrica/.agents/working-progress/items/053-task-deploy-catalogo-cloudflare-workers.md` §6 se evaluó el plugin oficial (`/plugin marketplace add cloudflare/skills`, `/plugin install cloudflare@cloudflare`) sin conectar el MCP de la API. Fuente: developers.cloudflare.com/agent-setup/claude-code, consultado 2026-10-28. Estado: verified
- El CNAME de validación de ACM (`*.acm-validations.aws`) no se puede proxyar en Cloudflare. Fuente: cloudflare-docs `dns/proxy-status/limitations` vía Context7, consultado 2026-10-28. Estado: verified. El CNAME del subdominio hacia CloudFront también va DNS-only para no encadenar dos CDN (hipótesis, a confirmar en [006]).
- Se retiran la demo de Vercel y los workflows de Claude.
- Backend, login y multiusuario: "a confirmar"; diferido a `.agents/working-progress/INBOX.md` con Cognito y better-auth como candidatos.

## Derivados
- Ítems: épica [003] con [004], [005], [006], [007], [008]; [004] resuelve también [001] C2.
- Decisión: registrada en `.agents/working-progress/knowledge/decisions.md` (2026-10-28).
- Explorar (diferido en INBOX): qué feature justifica el backend AWS y qué auth usar.
- Propuesta de explorar (diferida): qué feature justifica el backend AWS (sync, compartir notas públicas, adjuntos) para la etapa de personalización.

## Fuentes
- [AWS Free Tier](https://aws.amazon.com/free/), AWS (consultado 2026-10-28)
- [AWS Free Tier FAQs](https://aws.amazon.com/free/free-tier-faqs/), AWS (consultado 2026-10-28)
- [AWS Lambda pricing](https://aws.amazon.com/lambda/pricing/), AWS (consultado 2026-10-28)
- [Amazon DynamoDB pricing](https://aws.amazon.com/dynamodb/pricing/), AWS (consultado 2026-10-28)
- [Amazon API Gateway pricing](https://aws.amazon.com/api-gateway/pricing/), AWS (consultado 2026-10-28)
- [Amazon Cognito pricing](https://aws.amazon.com/cognito/pricing/), AWS (consultado 2026-10-28)
- [Amazon S3 pricing](https://aws.amazon.com/s3/pricing/), AWS (consultado 2026-10-28)
- [Amazon CloudFront pricing](https://aws.amazon.com/cloudfront/pricing/), AWS (consultado 2026-10-28)
- [Free Networking and Content Delivery](https://aws.amazon.com/free/networking/), AWS (consultado 2026-10-28)
- [CloudFront Flat-Rate Plans](https://docs.aws.amazon.com/PricingPlanManager/latest/UserGuide/plans.html), AWS (consultado 2026-10-28)
- [AWS flat-rate pricing plans (anuncio)](https://aws.amazon.com/about-aws/whats-new/2025/11/aws-flat-rate-pricing-plans), AWS, 2025-11 (consultado 2026-10-28)
- [AWS Budgets pricing](https://aws.amazon.com/aws-cost-management/aws-budgets/pricing/), AWS (consultado 2026-10-28)
- [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/), AWS (consultado 2026-10-28)
- [What is the Agent Toolkit for AWS](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/what-is-agent-toolkit.md), AWS (consultado 2026-10-28)
- [Agent Toolkit: Getting started](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/quick-start.md), AWS (consultado 2026-10-28)
- [Agent Toolkit: Skills](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/skills.md), AWS (consultado 2026-10-28)
- [Agent Toolkit setup.md](https://raw.githubusercontent.com/aws/agent-toolkit-for-aws/refs/heads/main/setup-instructions/setup.md), AWS (consultado 2026-10-28)
- [Upgrading to Serverless Framework V4](https://www.serverless.com/framework/docs/guides/upgrading-v4), Serverless Inc. (consultado 2026-10-28)
- [Configuring OpenID Connect in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws), GitHub (consultado 2026-10-28)
- [release-please-action](https://github.com/googleapis/release-please-action), Google (consultado 2026-10-28)
- [Next.js Static Exports](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/static-exports.mdx), Vercel, vía Context7 (consultado 2026-10-28)
- [Vercel Agent Skills](https://vercel.com/docs/agent-resources/skills), Vercel, 2026-09-15 (consultado 2026-10-28)
- [CDK aws_cloudfront module](https://docs.aws.amazon.com/cdk/api/v2/docs/aws-cdk-lib.aws_cloudfront-readme.html), AWS (consultado 2026-10-28)
- [Supabase pricing](https://supabase.com/pricing), Supabase (consultado 2026-10-28)
