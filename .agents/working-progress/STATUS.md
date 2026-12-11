---
updated: 2026-11-16
focus: ["006", "007", "005"]
---

# Estado

## Foco
- [006] Sitio estático en AWS con CDK (doing): código y `cdk synth` listos, falta que ejecutes `docs/deploy-aws.md` pasos 0-6.
- [007] CI/CD con OIDC y releases (doing): archivos listos y protegidos por variables, faltan los settings del repo.
- [005] Herramientas de agentes (verify, partial).

## Último hecho
- [009] cerrado con `/wp-done` forzado y veredicto `partial`. Commits `7885707`, `86dc47d`, `71a01d7`, `7a0ea5f`, `4e52a72`. Cosecha: nada. Futures: no aplica (epic).
- `wp check`: ok. `wp status` reporta `wp strays: 2`, que no investigué.

## Próximo paso
- Hacer la revisión visual de la app (claro, oscuro, mobile) con `pnpm dev`. Quedó anotada como pendiente de [009].
- Seguir `docs/deploy-aws.md` pasos 0-6 para cerrar [006] y [007].
- Revisar la Verificación de [005] y cerrarlo con `/wp-done`.
- Renombrar el repo a `minguitod` en GitHub antes de [007] si se quiere (el badge de CI y OIDC dependen del nombre).

## Esperando tu decisión
- Pasar la cuenta de AWS de Free plan a Paid plan antes de los 6 meses (C3 de [006]).
- Backend, login y multiusuario: a confirmar, entrada en `.agents/working-progress/INBOX.md`.

## Verificación manual pendiente
- Revisión visual de [009] (C6/V7) y `actionlint` sobre los workflows (V6, descarga bloqueada).
- Dar de baja el proyecto en el panel de Vercel ([004]; pide login).

## Futures
- Últimos 3 cerrados: 0 feat, 1 refactor/chore/fix; feat sin chequeo: 0.

<!-- wp:status -->
