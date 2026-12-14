---
updated: 2026-12-14
focus: ["012", "007"]
---

# Estado

## Foco
- [012] Diagrama de arquitectura y ficha del portfolio (verify)
- [007] CI/CD con deploy por OIDC y releases (verify)

## Último hecho
- [011] cerrado con `/wp-done` en modo forzado. Los hallazgos quedaron en `Pendiente al cerrar` de `.agents/working-progress/items/_done/011-chore-repo-publico.md`. Futures: no aplica. Cosecha: nada.
- Los IDs de AWS se anonimizan con el filtro git `clean`/`smudge` (`scripts/anon-filter.sh`). El job de gitleaks está en CI con `.gitleaks.toml`.
- El repo `lucianodlf/minguitod` es público y el `CHANGELOG.md` ya no tiene contenido duplicado.

## Próximo paso
- Subir los commits locales sin push: `608cde7`, `2033133` y el `09a8786` del portfolio.
- Revisar [012] y [007] y cerrarlos con `/wp-done` si los aceptás.

## Esperando tu decisión
- Historial: los commits anteriores al 14/12/26 siguen mostrando los IDs de AWS, y gitleaks encuentra 8 sobre el historial completo. Si cambiás de idea, la salida es `git filter-repo` en un repo nuevo.
>cm no se pasa a un repo nuevo, como desicion queda en este repo

## Verificación manual pendiente
- En cada clon nuevo, crear `.env.anonymize` y correr los tres `git config` del encabezado de `scripts/anon-filter.sh`. Sin eso, nada frena una subida con IDs reales hasta que el job de gitleaks la detecta en el push.
>cm no dejarlo como pendiente. Queda como nota en readme para quien clone el repo, aca deja de ser un pendiente.

## Futures
- Últimos 4 cerrados: 0 feat, 2 refactor/chore/fix. Retro WP sugerida (`/wp-feedback`).

[date:14/12/26]

<!-- wp:status -->
