---
updated: 2026-12-14
focus: ["011", "012", "007"]
---

# Estado

## Foco
- [011] Preparar y publicar el repo en GitHub sin datos sensibles (verify, veredicto `partial`)
- [012] Diagrama de arquitectura y ficha del portfolio (verify)
- [007] CI/CD con deploy por OIDC y releases (verify)

## Último hecho
- **IDs de AWS:** el repo publica marcadores y la copia local conserva los valores reales. Lo hace un filtro de git (`scripts/anon-filter.sh`, `.gitattributes`) que toma los valores de `.env.anonymize`, ignorado por git.
- **CI:** se agregó un job de gitleaks con `.gitleaks.toml`, que suma una regla para IDs de cuenta. Los tres jobs del CI pasaron.
- **CHANGELOG:** la sección `[Unreleased]` pasa a llamarse "Historial previo a v0.2.0".
- **Repo:** `lucianodlf/minguitod` es público y responde 200 sin sesión. El `docs/deploy-aws.md` publicado no tiene IDs. Commit `94a60ff`, con push hecho.
- **Portfolio:** F9 actualizado en `~/Projects/portfolio/proyectos/minguitod/proyecto.md`, commit `09a8786`, sin push.

## Próximo paso
- **Push pendiente:** subir el commit `608cde7` de este repo y el `09a8786` del portfolio.

## Esperando tu decisión
- **Historial:** los commits anteriores al 14/12/26 siguen mostrando los IDs de AWS; gitleaks encuentra 8 sobre el historial completo. Lo aceptaste al descartar el repo nuevo. Si cambiás de idea, la salida es `git filter-repo` en un repo nuevo.
- **Cierre de [011]:** se cierra con `/wp-done` si aceptás el veredicto `partial`. C1 y C5 quedan sin efecto por esa decisión.

## Verificación manual pendiente
- En cualquier clon nuevo, crear `.env.anonymize` y correr los tres `git config` del encabezado de `scripts/anon-filter.sh`. Sin eso, nada frena una subida con IDs reales hasta que el job de gitleaks la detecta en el push.

## Futures
- Últimos 3 cerrados: 0 feat, 1 refactor/chore/fix. Retro WP sugerida (`/wp-feedback`).

<!-- wp:status -->
