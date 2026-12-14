# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0](https://github.com/lucianodlf/minguitod/compare/v0.1.0...v0.2.0) (2026-12-14)


### Features

* add GitNexus skills for debugging, exploring, impact analysis, and refactoring ([8213620](https://github.com/lucianodlf/minguitod/commit/82136205b7720a79a46b70834cb75b10cfd32cc1))
* align stack, fix dark mode, add CI workflow and changelog ([104c983](https://github.com/lucianodlf/minguitod/commit/104c9838604fe32e58594c093c1c7f323a5c9e57))
* **config:** add .gitignore and project.yml for Serena configuration ([20069ae](https://github.com/lucianodlf/minguitod/commit/20069aea293ab59e86095f333568ccf9f30b5580))
* **design:** sistema Papelitos, isotipo del bombín y dominio de tags, wikilinks, checklists y export ([d826cbf](https://github.com/lucianodlf/minguitod/commit/d826cbf3fda42d5be0ba612749be8c6e3359e3c8))
* **design:** sistema Papelitos, isotipo del bombín y dominio de tags, wikilinks, checklists y export ([7885707](https://github.com/lucianodlf/minguitod/commit/7885707ff7170bd9bf6597754ffa4c83b2c0859c))
* improve markdown editor with react-markdown, CodeMirror enhancements, and fix theme toggle ([6000f07](https://github.com/lucianodlf/minguitod/commit/6000f0742b94b887c61573066beb1abf46817019))
* **infra:** primer deploy de MinguitodSite y outputs desde el stack ([8e211d4](https://github.com/lucianodlf/minguitod/commit/8e211d420e3947fdf1857e98c5fbf1a43880cc8c))
* **infra:** stack CDK S3 + CloudFront, workflows de release/deploy por OIDC y guía de deploy ([71a01d7](https://github.com/lucianodlf/minguitod/commit/71a01d707b9ee21d4f7c4a60a423c0847898a9d2))
* **skills:** agregar nuevas habilidades de Vercel y mejoras de diseño ([19fd29f](https://github.com/lucianodlf/minguitod/commit/19fd29f732549c6b0a1bbcae3a4d8f88baf11a45))
* **ui:** ciclo impeccable 1 - neón nocturno, editor sobre el papel y tarjetas más limpias ([7a0ea5f](https://github.com/lucianodlf/minguitod/commit/7a0ea5f5a661d66466efb80480a715a12c992033))
* **ui:** ciclo impeccable 2 - sello ¡Listo!, tinta fresca y ajustes de la re-crítica ([4e52a72](https://github.com/lucianodlf/minguitod/commit/4e52a72fa74e8ffa7e3f244052b5c5eb0c73fc70))
* **ui:** migrate to shadcn/ui with unified design tokens and system theme ([5371df4](https://github.com/lucianodlf/minguitod/commit/5371df48abd97c342d6bc935e7b79e6e8a42b772))
* **ui:** rediseño Papelitos con features estilo Keep ([86dc47d](https://github.com/lucianodlf/minguitod/commit/86dc47dc38dda4370b125a1855b955c19b63c7ac))
* **ui:** rename app title to ⌥ md ([ba9a41d](https://github.com/lucianodlf/minguitod/commit/ba9a41d3941a363500a94597fd407701fd2c7b15))


### Bug Fixes

* **ci:** resolve eslint warnings and jest flags in CI workflow ([8e34c54](https://github.com/lucianodlf/minguitod/commit/8e34c5406377fe840dd7f9baf4f2c30549d2e9b9))
* **db:** replace IndexedDB pre-init script with localStorage ([5e9e5c9](https://github.com/lucianodlf/minguitod/commit/5e9e5c949370e721f23f9e5aba2ec54678ff27af))
* **deps:** add @lezer/highlight as direct dependency ([b849c46](https://github.com/lucianodlf/minguitod/commit/b849c467059b1faae8cb056289bbd8d026235eb2))
* **infra:** actualizar documentación sobre flujo de releases y deploy ([484387c](https://github.com/lucianodlf/minguitod/commit/484387cf2378819dbfa5f321368a0304194d1d44))

## Historial previo a v0.2.0

Cambios anteriores al primer release, escritos a mano. Desde v0.2.0, [release-please](https://github.com/googleapis/release-please) agrega las secciones por versión arriba de esta.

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
