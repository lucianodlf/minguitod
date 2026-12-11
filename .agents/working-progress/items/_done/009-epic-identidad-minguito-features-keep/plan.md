---
item: "009"
approved: 2026-11-04     # el usuario pidió ejecución autónoma
updated: 2026-11-05
---

# Plan [009] Identidad Minguito, design system y features estilo Keep

## Objetivo
Implementar todo lo que no requiere acción externa: identidad visual nueva, features locales del roadmap y la parte de código de [006] y [007], dejando documentación y scripts para lo que sí la requiere.

## Reglas
- Siempre: lint, typecheck, test:ci y build antes de cada commit.
- Nunca: comandos contra AWS, Cloudflare o settings de GitHub (prohibido por el usuario).
- Nunca: adjuntos (video, voz, imágenes) en esta etapa.

## Pasos
### F1: Producto y design system
- [x] P1.1 `PRODUCT.md` (inferido del pedido y del repo; puntos marcados)
- [x] P1.2 `DESIGN.md` + tokens en `src/app/globals.css` (contraste verificado ≥4.5:1 en los 16 papelitos claro/oscuro)
- [x] P1.3 Fuentes self-hosted (Fontsource): Fraunces, Figtree, JetBrains Mono
- [x] P1.4 Isotipo (bombín + papelito): `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `public/icons/*`, `docs/assets/logo.*`, `src/components/Isotipo.tsx`

### F2: Dominio
- [x] P2.1 Modelo: `color`, `tags`, `archived`, `deletedAt`; `lineNumbers` en settings
- [x] P2.2 `tags.ts`, `links.ts`, `tasks.ts`, `notes.ts`, `merge.ts`, `transfer.ts` con tests
- [x] P2.3 Plugins de markdown-it (checklists, `#tags`, wikilinks) y enlaces externos en pestaña nueva
- [x] P2.4 Store: archivo, papelera, purga, duplicar, importar, estado del editor

### F3: UI
- [x] P3.1 Home: header, bufanda, sidebar (vistas + etiquetas), filtro por color, masonry, skeletons, estados vacíos
- [x] P3.2 `NoteCard`: Markdown renderizado, checklists clicables, cinta en fijadas, toolbar (color, archivar, papelera, más)
- [x] P3.3 `QuickCapture` estilo Keep
- [x] P3.4 `NoteEditor`: autocompletado `[[`/`#`/`/`, backlinks, colores, archivo, wrap, guardado solo con cambios, mobile full-screen
- [x] P3.5 Toasts con Deshacer, atajos `c`/`n`/`/`/`?`, diálogo de atajos
- [x] P3.6 Settings: export ZIP/JSON, import, números de línea
- [x] P3.7 PWA: manifest, service worker, íconos

### F4: Deploy (sin tocar la cuenta)
- [x] P4.1 [006] F1: `output: "export"` + `trailingSlash`
- [x] P4.2 [006] F2: `infra/` CDK con tests y synth
- [x] P4.3 [007] F1-F3 (archivos): CI por SHA, release.yml, deploy.yml, dependabot, config de release-please
- [x] P4.4 `docs/deploy-aws.md`, `infra/scripts/*`, `docs/backend-aws.md`

## Verificación
- [x] V1 `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` → exit 0, 88 tests, `out/` generado
- [x] V2 `cd infra && pnpm test && pnpm synth` → 7 tests, synth sin credenciales
- [x] V3 Playwright sobre `out/` servido estático: captura rápida, checklist 2/3, colores, fijar, archivar con toast, papelera, filtro por etiqueta, wikilink → navega y muestra backlink, búsqueda `#cocina`, tema oscuro, recarga persistente, descarga del ZIP; 0 errores de consola
- [x] V4 `impeccable detect` sobre `src/app` y `src/components` → sin hallazgos
- [x] V5 `grep -rnE 'uses: [^@]+@v[0-9]' .github/workflows/` → sin resultados (todo por SHA)
- [ ] V6 `actionlint` → no ejecutado (la descarga del binario fue bloqueada por permisos del entorno)
- [ ] V7 Revisión visual del usuario en su navegador (claro, oscuro, mobile)

## Registro (2026-11-05)
- Commits: `7885707` (design + dominio), `86dc47d` (UI), `71a01d7` (infra, workflows, docs).
- Decisiones tomadas sin consulta (autonomía pedida): ver `knowledge/decisions.md` 2026-11-05.
- Pendiente usuario: todo lo de `docs/deploy-aws.md` (pasos 0-6) y revisar `PRODUCT.md`.

## Registro: ciclo impeccable (2026-11-05)
- Skill impeccable actualizada (`npx skills update impeccable`).
- Ronda 1: critique con dos evaluaciones independientes (diseño + detector/navegador). Cambios en `7a0ea5f`: neón nocturno solo en carteles, editor transparente sobre el papel, tarjetas sin tags duplicados, 44px táctil, animación de caída, checkboxes propios, fixes a11y (headings, contraste de wikilinks rotos, input de import, "Cerrar").
- Ronda 2: re-critique. Fixes: glow de foco que se aplicaba a campos de texto (regresión), sello "¡Listo!" en checklists completas, tinta fresca de día, editor con altura según contenido, tags del editor solo en vista previa, snippets de búsqueda sin Markdown, lista centrada con sus encabezados, globo con neón continuo (drop-shadow), pin activo en rojo, bombín del estado vacío sobre azulejo.
- Detector de impeccable sobre `src/`: 0 hallazgos. Hallazgos del build (`cream-palette`, `repeating-stripes-gradient`) son decisiones documentadas de DESIGN.md (papel de diario y bufanda).
- `actionlint` no se pudo correr (descarga bloqueada); workflows revisados a mano.
