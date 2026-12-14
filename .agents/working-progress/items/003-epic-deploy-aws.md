---
id: "003"
title: Despliegue en AWS con CI/CD y releases
type: epic
status: backlog         # backlog | todo | doing | verify | done | blocked | dropped
priority: alta          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: L                 # S = 1 sesión | M = 2-3 | L = épica
parent:
depends_on: []
blocked_by:
ref: []
sessions: 0             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-10-28
closed:
---

# [003] Despliegue en AWS con CI/CD y releases

## Contexto
Llevar MinguitoD, con las features actuales, a AWS como demo de portfolio a costo cero: sitio estático en S3 + CloudFront con CDK, subdominio `minguitod-demo.lucianodlf.com.ar` en Cloudflare, deploy por GitHub Actions con OIDC y releases `vX.Y.Z`. La investigación y las decisiones están en [002] (`.agents/working-progress/items/_done/002-research-stack-deploy-aws/research.md`). La demo de Vercel y los workflows de Claude se retiran.

## Intención original
1. Apruebo
2. Ya tengo cuente Free plan
3. Uso subdominio mio desde el admin de Cloudflare. no recuerdo en que proyecto uso la cli o MCP oficial de cloudflare. Investigalo y vamos a usarla aca tabmien, ya tengo cuenta. el subdominio se puede llamar "minguitod-demo.lucianodlf.com.ar"
4. No. usamos workflow nuevo y lo saco de Vercel.

Entiendo que al usar otro stack con AWS el tipo de almacenamiento de DB va a cambiar y la idea es usar tambien algun servicio de Auth para incoporar login y multiusuario (a confirmar)

## Alcance
Hijos, en orden:
1. [002] Investigación de stack y deploy (research · S).
2. [004] Limpieza del repo y reconciliación del remoto (chore · S).
3. [005] Herramientas de agentes del proyecto (chore · S).
4. [006] Sitio estático en AWS con CDK y subdominio Cloudflare (feat · M).
5. [007] CI/CD con deploy por OIDC y releases (chore · M).
6. [008] Imagen Docker en GHCR por release (chore · S · opcional).

## Criterios de aceptación
- [ ] C1 Hijos obligatorios ([002], [004] a [007]) en `done`; [008] en `done` o `dropped`.
- [ ] C2 Costo protegido: AWS Budget con alerta activo y decisión tomada sobre el paso de la cuenta a Paid plan antes de los 6 meses.
- [ ] C3 Verificación de punta a punta: un release `vX.Y.Z` despliega solo y `https://minguitod-demo.lucianodlf.com.ar` sirve la app con las features actuales (crear, editar, buscar con Ctrl+K, tema, settings, recarga en `/settings/`).

## Fuera de alcance
- Backend (Lambda, DynamoDB), login y multiusuario: a confirmar, anotado en `docs/ROADMAP.md` (propuesta en `docs/backend-aws.md`).
- Personalización de diseño y features nuevas.

## Restricciones
- React + Next.js se mantienen; la app sigue siendo local-first (IndexedDB) en esta épica.
- Herramientas de agentes instaladas a nivel proyecto, no global.

## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: verified | partial | failed
- Evidencia: comando + resultado, captura o caso reproducido.
- Señales de desvío: funcionalidad no pedida / tests tocados / idas y vueltas: ninguna | detalle.
- Pendiente manual (usuario): ...

## Cierre
<!-- La completa /wp-done: 2-3 líneas, commits, knowledge actualizado, futures. -->
