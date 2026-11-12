# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

Historial previo a la primera versión publicada. A partir del primer release, [release-please](https://github.com/googleapis/release-please) agrega las secciones por versión sobre este archivo.

### Added

- **Identidad "Papelitos"** (`DESIGN.md`, `PRODUCT.md`): paleta papel de diario / tinta / rojo cartel, ocho colores de nota, fuentes Fraunces + Figtree + JetBrains Mono self-hosted, franja "bufanda" a cuadros
- **Isotipo**: bombín con un papelito en la cinta (favicon, apple-icon, íconos PWA, `docs/assets/logo.*`)
- **Features estilo Keep**: captura rápida inline, colores, archivo, papelera con restauración y purga a 7 días, toasts con Deshacer, duplicar, copiar Markdown, grilla masonry, atajos `c`, `n`, `/`, `?`
- **Markdown**: checklists clicables, etiquetas `#tag` (materializadas en `Note.tags`), wikilinks `[[Nota]]` con backlinks, autocompletado de `[[`, `#` y comandos `/` con plantillas
- **Export/Import**: ZIP de Markdown con frontmatter compatible con Obsidian, respaldo JSON e import de `.json`, `.md` y `.zip` con merge last-write-wins
- **PWA**: manifest, service worker y modo offline
- **Infra** (`infra/`): stack AWS CDK con S3 privado + CloudFront (OAC), ACM, Budget y rol OIDC; scripts de deploy y `docs/deploy-aws.md`
- **Workflows** `release.yml` (release-please) y `deploy.yml` (OIDC), desactivados hasta configurar variables; Dependabot para acciones
- **CI workflow** (`ci.yml`): GitHub Actions valida lint, typecheck, tests y build en PRs y pushes a `main`
- **`.nvmrc`** y `packageManager` (`pnpm@10.30.2`) en `package.json`: versiones fijas de Node y pnpm
- **Jest** (`jest.config.js`, `jest.setup.ts`): tests unitarios con `next/jest` y Testing Library
- **Design tokens CSS**: custom properties (`--surface-*`, `--text-*`, `--accent`, `--editor-*`) para modo claro y oscuro
- **Syntax highlighting personalizado** en CodeMirror (`HighlightStyle` claro/oscuro con contraste WCAG AA/AAA)
- **shadcn/ui** (`components.json`, `src/components/ui/`): componentes Radix para diálogos, botones, selects y búsqueda; tokens de color unificados
- **Tema `system`** por defecto, además de `light` y `dark`
- **Ícono** de la app (`src/app/icon.svg`) y logo en `docs/assets/`
- **Roadmap** (`docs/ROADMAP.md`): registro de mejoras futuras

### Changed

- **Export estático** (`output: "export"`, `trailingSlash: true`)
- **CI**: acciones fijadas por SHA (checkout v7.0.1, setup-node v7.1.0, pnpm/action-setup v6.1.0) y job de infra
- **Editor**: salto de línea automático, números de línea opcionales, resaltado según el tema resuelto (antes ignoraba `system`) y guardado solo si hubo cambios
- **Paquete** renombrado a `minguitod`
- **Nombre del proyecto**: NotesMD evoluciona a MinguitoD (el repositorio remoto sigue siendo `notesmd`)
- **Package manager**: migrado de npm a **pnpm**
- **Parser markdown unificado**: solo `markdown-it` con `html: false`; eliminados `react-markdown`, `remark-gfm`, `rehype-highlight` y `highlight.js`
- **Búsqueda Fuse.js**: pesos explícitos (`title: 0.5`, `body: 0.3`)
- **Tema**: `store.ts` aplica la clase `.dark` y sincroniza `localStorage`; el script inline de `layout.tsx` lee `localStorage` para evitar el flash (FOUC)
- **Documentos de proceso** (`research-*.md`) movidos de `docs/` a `.agents/working-progress/knowledge/`

### Fixed

- **`Esc` con el autocompletado abierto** cerraba el editor completo
- **Abrir y cerrar una nota** la reordenaba al principio (se guardaba sin cambios)
- **Dark mode inoperativo**: Tailwind CSS v4 requiere `@variant dark (&:where(.dark, .dark *))` en `globals.css`
- **IndexedDB corrompida en primer uso**: el pre-init en `layout.tsx` abría la DB sin `onupgradeneeded`; reemplazado por `localStorage`
- **Lógica de tema duplicada** en `page.tsx` y `settings/page.tsx`: ahora solo pasa por el store

### Removed

- **Vitest**, `package-lock.json`, `bun.lock`: reemplazados por Jest y `pnpm-lock.yaml`
- **`TECHNICAL_DOCUMENTATION.md`**, `docs/DEVELOPMENT.md`, `AGENTS.md`, `.kilocode/`: documentación y boilerplate desactualizados
- **Serena**, **GitNexus** y los workflows `claude.yml` y `claude-code-review.yml`: herramientas de agentes sin uso
