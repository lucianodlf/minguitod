---
id: "006"
title: Sitio estático en AWS con CDK y subdominio Cloudflare
type: feat
status: done            # backlog | todo | doing | verify | done | blocked | dropped
priority: alta          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: M                 # S = 1 sesión | M = 2-3 | L = épica
parent: "003"
depends_on: ["002", "005"]
blocked_by:
ref: []
sessions: 3             # sesiones reales; lo suma /wp-save
futures: 2026-12-14     # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-12-14
closed: 2026-12-14
---

# [006] Sitio estático en AWS con CDK y subdominio Cloudflare

## Contexto
Decisión de [002]: la app compila estática (`output: "export"`, probado) y se sirve desde S3 privado + CloudFront, con infraestructura en AWS CDK v2 (TypeScript). El DNS de `lucianodlf.com.ar` está en Cloudflare: el certificado ACM (en `us-east-1`) se valida con un CNAME DNS-only (Cloudflare no permite proxyar destinos `acm-validations.aws`) y `minguitod-demo.lucianodlf.com.ar` apunta por CNAME a la distribución. La cuenta AWS está en Free plan: se cierra a los 6 meses y no permite el plan flat-rate de CloudFront.

## Alcance
1. `next.config.ts` con `output: "export"` y `trailingSlash: true`.
2. Proyecto CDK en `infra/`: bucket S3 privado, distribución CloudFront con OAC, CloudFront Function que resuelve `index.html` en subrutas, response headers policy de seguridad, certificado ACM y alias del subdominio.
3. AWS Budget mensual de USD 1 con alerta por email.
4. Rol IAM para GitHub Actions por OIDC, limitado al repo y a la rama o environment de deploy (lo consume [007]).
5. Registros DNS en Cloudflare (validación ACM y CNAME del subdominio, ambos DNS-only) vía MCP o a mano.
6. Primer deploy manual (`cdk deploy`) y documentación de los comandos en el README.

## Criterios de aceptación
- [x] C1 `cdk synth` y `cdk deploy` sin errores; bucket sin acceso público.
- [x] C2 Budget activo con alerta enviada a tu email.
- [x] C3 Decisión registrada sobre pasar la cuenta a Paid plan (y, si se pasa, suscribir la distribución al flat-rate Free).
- [x] C4 Verificación de punta a punta: `https://minguitod-demo.lucianodlf.com.ar` con HTTPS válido sirve la app; crear, editar y buscar notas funciona; recargar en `/settings/` no da 404.

## Fuera de alcance
- Deploy automático (va en [007]).
- Lambda, DynamoDB, Cognito.

## Verificación
Veredicto: verified
- Evidencia: V1 a V8 de `.agents/working-progress/items/_done/006-feat-sitio-estatico-aws-cdk/plan.md` tildadas. `MinguitodSite` en `CREATE_COMPLETE`; `05-verify.sh` dio 200 en `/`, `/settings/`, `/settings` y 404 en `/no-existe/`, con los headers de seguridad (2026-12-14). V4: `aws s3api get-public-access-block` (corrido por el usuario) con los cuatro flags en `true`, y `curl -I` anónimo al endpoint S3 del bucket dio 403 (2026-12-14). V1 y V2 no se volvieron a correr en esta sesión.
- Señales de desvío: ninguna. Desvíos documentados en el plan: output `CertificateArn` extra y `02-deploy-infra.sh` sin `--outputs-file`. P4.2 se descartó por decisión del usuario.
- Pendiente manual (usuario): ninguno; V5 (Budget) y V8 (navegador) ya confirmados.

## Cierre
Sitio estático publicado en `https://minguitod-demo.lucianodlf.com.ar` con S3 privado (OAC) + CloudFront, stack CDK `MinguitodSite` en `us-east-1`, Budget de USD 1 y rol OIDC listo para [007]. Paid plan registrado; el plan flat-rate Free de CloudFront se descartó y quedó como ítem opcional en `docs/ROADMAP.md`.
Commits: `git log --oneline --grep "Item: 006"`.
Knowledge: línea del 2026-12-14 en `.agents/working-progress/knowledge/decisions.md`.
Futures: nada.

## Avance (2026-11-05, desde [009])
- F1 y F2 hechas: `next.config.ts` con export estático; `infra/` con `SiteStack`, 7 tests y `cdk synth` sin credenciales. `budgetEmail` se pasa por `BUDGET_EMAIL` (no se versiona).
- F3/F4 pendientes del usuario: `docs/deploy-aws.md` pasos 0-5 y scripts `infra/scripts/00..05`.
