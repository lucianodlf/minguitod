---
updated: 2026-12-14
focus: ["006"]
---

# Estado

## Foco
- [006] Sitio estático en AWS con CDK y subdominio Cloudflare (doing). Quedan P4.2, V4, V5 y V6 en su plan.

## Último hecho
- [005] cerrado en modo forzado. Se entregó el tooling de agentes del proyecto. Futures: nada (`chore`). Cosecha: nada.
- Pendiente al cerrar [005], anotado en su Cierre: la Verificación quedó en `partial` y el hilo `>cm` de C1 sigue diciendo "abierto". El estado actual de `aws-mcp` no se pudo comprobar, porque no cargó en esta sesión.

## Próximo paso
- Terminar P4.2, V4, V5 y V6 de [006] y pasarlo a `verify`.
>cm Para que es p4.2? tiene sentido ahora? vale la pena?
> resp: Sirve solo como tope duro de gasto: el flat-rate Free (USD 0, 1M requests, 100 GB, "no overage charges") garantiza que no se cobre nada. Pero el pay-as-you-go ya incluye Always Free de 1 TB y 10M requests por mes, 10 veces más, así que un demo no los alcanza. El plan flat-rate además excluye funciones (logging, reglas de caché propias, failover) y la doc no dice si admite dominio propio, CloudFront Function ni response headers policy, ni cómo se cancela. Recomiendo descartarlo; el Budget de USD 1 ya avisa. Fuente: docs.aws.amazon.com/PricingPlanManager/latest/UserGuide/plans.html y aws.amazon.com/cloudfront/pricing (2026-12-14). Si lo descartás, hay que ajustar la línea de `decisions.md` del 2026-12-11 y `docs/deploy-aws.md:35`.
>cm Falta V4 nomas. Podes 
> resp: El comentario quedó cortado en "Podes". Hecha la mitad sin credenciales de V4: `curl -I` anónimo al endpoint S3 del bucket da 403. Falta `aws s3api get-public-access-block`, que va contra la cuenta y por `CLAUDE.md` lo corrés vos.
- Subir a `origin` los 6 commits locales sin push de `main`.
- Abiertos sin empezar: [008] imagen Docker en GHCR, [010] CSP con hash del script de tema.

## Esperando tu decisión
- Los cambios sin commitear en `.agents/working-progress/items/_done/006-feat-sitio-estatico-aws-cdk.md` son de otra sesión y no los toqué.

## Futures
- Últimos cerrados: [005], [007], [011] y [012] son todos `chore` o `docs`, sin ningún `feat`. Retro WP sugerida (`/wp-feedback`).

[date:14/12/26]

<!-- wp:status -->
