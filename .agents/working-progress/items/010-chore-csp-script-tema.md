---
id: "010"
title: Content-Security-Policy con hash del script de tema
type: chore
status: backlog         # backlog | todo | doing | verify | done | blocked | dropped
priority: media         # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: S                 # S = 1 sesión | M = 2-3 | L = épica
parent: "003"
depends_on: []
blocked_by:
ref: ["006"]
sessions: 0             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-12-14
updated: 2026-12-14
closed:
---

# [010] Content-Security-Policy con hash del script de tema

## Contexto
Diferido desde [006] (ver su `plan.md`): la distribución de CloudFront usa `ResponseHeadersPolicy.SECURITY_HEADERS` sin Content-Security-Policy, porque el script inline de tema de `src/app/layout.tsx` se rompería sin un hash. La demo ya está publicada, así que suma seguridad a algo que está en línea. Antes estaba en el INBOX.

## Criterios de aceptación
- [ ] C1 La distribución envía un header `Content-Security-Policy` que permite el script inline de tema por hash, sin `'unsafe-inline'` para scripts.
- [ ] C2 El hash sale del contenido real del script y no queda desincronizado si el script cambia (cómo se calcula y dónde se fija, a decidir al planificar).
- [ ] C3 La app funciona con la CSP activa: tema sin flash, editor, PWA y service worker, en claro y oscuro.
- [ ] C4 `infra/scripts/05-verify.sh` (o el chequeo equivalente) comprueba el header; `docs/deploy-aws.md` deja de listar el CSP como pendiente.

## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: verified | partial | failed
- Evidencia: comando + resultado, captura o caso reproducido.
- Señales de desvío: funcionalidad no pedida / tests tocados / idas y vueltas: ninguna | detalle.
- Pendiente manual (usuario): ...

## Cierre
<!-- La completa /wp-done: 2-3 líneas, commits, knowledge actualizado, futures. -->
