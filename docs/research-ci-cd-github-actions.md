# Research: CI/CD con GitHub Actions para NotesMD

**Fecha:** 2026-03-03 (actualizado)
**Proyecto:** NotesMD — Next.js 16 + React 19 + pnpm + Jest
**Objetivo:** Implementar pipeline de CI que valide cambios antes de integrar a `main`

---

## Stack Actual de Validaciones

| Herramienta | Estado | Configuración |
|-------------|--------|---------------|
| **TypeScript** | ✅ Configurado | `strict: true` en `tsconfig.json` |
| **ESLint** | ✅ Configurado | `eslint-config-next` |
| **Jest** | ✅ Configurado | `jest.config.js` + `next/jest` (36 tests) |
| **pnpm** | ✅ Package manager | Lockfile: `pnpm-lock.yaml` |
| **Node.js** | ✅ v22.13.0 | `.nvmrc` en raíz |

### Scripts disponibles

```json
{
  "lint": "eslint",
  "typecheck": "tsc --noEmit",
  "test": "jest",
  "test:watch": "jest --watch",
  "build": "next build"
}
```

---

## Objetivo del CI: Validación antes de mergear a main

**Este workflow NO es para releases.** Su propósito es garantizar que cualquier cambio integrado a `main` sea válido — lint, tipos, tests y build pasando.

El flujo de trabajo contemplado es:

```
Feature Branch → PR a main → CI valida → Code Review → Merge a main
                                ↓
                   (falla) → bloquea el merge
```

Los releases y el versionado son responsabilidad de un proceso separado (ver sección de Changelog más abajo).

---

## Workflow Implementado: `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  validate:
    name: Lint, Typecheck, Test & Build
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version-file: '.nvmrc'

      - uses: pnpm/action-setup@v4
        with:
          run_install: false

      - name: Get pnpm store path
        shell: bash
        run: echo "STORE_PATH=$(pnpm store path --silent)" >> $GITHUB_ENV

      - uses: actions/cache@v4
        with:
          path: ${{ env.STORE_PATH }}
          key: ${{ runner.os }}-pnpm-${{ hashFiles('**/pnpm-lock.yaml') }}
          restore-keys: ${{ runner.os }}-pnpm-

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: ESLint
        run: pnpm lint

      - name: TypeScript check
        run: pnpm typecheck

      - name: Tests
        run: pnpm test -- --ci --passWithNoTests

      - name: Build
        run: pnpm build
```

### Decisiones del workflow

| Decisión | Justificación |
|----------|---------------|
| `node-version-file: '.nvmrc'` | Fuente única de verdad para la versión de Node |
| `pnpm/action-setup@v4` | Setup oficial de pnpm para GitHub Actions |
| Cache de `pnpm store` por hash de lockfile | Restaura sin re-download si no cambiaron deps |
| `--frozen-lockfile` | Falla si `pnpm-lock.yaml` está desactualizado |
| `--ci` en Jest | Modo no-interactivo, falla en snapshots desactualizados |
| Orden lint → typecheck → test → build | Fail-fast: los errores más rápidos primero |
| `concurrency: cancel-in-progress` | Cancela runs anteriores del mismo PR al pushear |
| Trigger en `push` a `main` | Valida también commits directos (ej: merge) |
| Trigger en `pull_request` a `main` | Valida antes del merge |

---

## Workflows Existentes

El proyecto ya tiene dos workflows de Claude Code:

- **`claude-code-review.yml`** — Review automático de PRs por Claude
- **`claude.yml`** — Interacción con Claude via comentarios (`@claude`)

El nuevo `ci.yml` es independiente y complementario — valida aspectos técnicos mientras Claude hace review de calidad de código.

---

## Badges de Estado

Los badges se agregan en el `README.md`. Tipos recomendados para este proyecto:

### Badge de CI (GitHub Actions — dinámico)

```markdown
[![CI](https://github.com/lucianodlf/notesmd/actions/workflows/ci.yml/badge.svg)](https://github.com/lucianodlf/notesmd/actions/workflows/ci.yml)
```

Se actualiza automáticamente con cada run. No requiere configuración extra.

### Badge de Cobertura de Tests (Codecov — requiere setup)

Para activar coverage dinámico:

1. Crear cuenta en [codecov.io](https://codecov.io) y conectar el repo
2. Agregar secret `CODECOV_TOKEN` en GitHub Settings → Secrets
3. Agregar script a `package.json`:

```json
"test:coverage": "jest --coverage --coverageReporters=lcov"
```

4. Agregar step al workflow CI después de `Tests`:

```yaml
- name: Upload coverage to Codecov
  uses: codecov/codecov-action@v4
  with:
    token: ${{ secrets.CODECOV_TOKEN }}
    files: ./coverage/lcov.info
```

5. Badge resultante:

```markdown
[![Coverage](https://codecov.io/gh/lucianodlf/notesmd/graph/badge.svg)](https://codecov.io/gh/lucianodlf/notesmd)
```

### Badges estáticos de versiones (shields.io)

No requieren configuración, pero deben actualizarse manualmente al cambiar versiones:

```markdown
[![Node.js](https://img.shields.io/badge/node-v22.13.0-brightgreen?logo=nodedotjs)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
```

---

## Registro Incremental de Cambios (Changelog)

### El problema

Sin un sistema de tracking, antes de un release hay que reconstruir manualmente qué cambió revisando commits y PRs. Es tedioso y propenso a omisiones.

### Opciones evaluadas

| Enfoque | Esfuerzo setup | Automatización | Para qué sirve |
|---------|---------------|---------------|----------------|
| `CHANGELOG.md` manual | Ninguno | Ninguna | Proyectos pequeños con disciplina |
| **git-cliff** (desde commits) | Bajo | Alta | Proyectos con Conventional Commits ✅ |
| release-please (PRs automáticos) | Medio | Total | Releases frecuentes y automatizados |
| changesets | Alto | Alta | Monorepos o librerías npm |

### Recomendación: CHANGELOG.md + Conventional Commits + git-cliff (opcional)

**El flujo recomendado para NotesMD es:**

**1. `CHANGELOG.md` con formato [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)**

```markdown
# Changelog

## [Unreleased]

### Added
- Dark mode con paleta WCAG AA verificada
- CI workflow con pnpm + Jest

### Fixed
- Dark mode no activaba clases en Tailwind v4

## [0.1.0] — 2026-02-24

### Added
- MVP: editor Markdown con CodeMirror 6
- Búsqueda fuzzy con Fuse.js
- Persistencia IndexedDB local-first
```

**2. Commits con Conventional Commits** (ya en uso en este proyecto):

| Prefix | Sección en CHANGELOG |
|--------|---------------------|
| `feat:` | Added |
| `fix:` | Fixed |
| `refactor:` | Changed |
| `docs:` | omitir o Changed |
| `chore:`, `test:` | omitir (interno) |

**3. Automatización opcional con git-cliff:**

```bash
pnpm add -D git-cliff

# Genera CHANGELOG desde commits no incluidos en la última versión
npx git-cliff --unreleased --prepend CHANGELOG.md
```

Con un `cliff.toml` se puede filtrar solo `feat:` y `fix:` para el changelog público.

### Flujo de trabajo día a día

```
1. Crear feature branch desde main
2. Commits con formato Conventional Commits
3. PR → CI valida → Claude review → Merge a main
4. Agregar cambios relevantes a [Unreleased] en CHANGELOG.md

Al momento de release:
5. Renombrar [Unreleased] → [0.x.0] con fecha
6. Crear nueva sección [Unreleased] vacía
7. git tag v0.x.0 && git push --tags
8. Crear GitHub Release pegando el contenido del CHANGELOG
```

Este flujo evita reconstruir el historial en el momento del release — siempre está actualizado.

---

## Mejores Prácticas Aplicadas

1. **Versiones fijadas** en actions (`@v4`, no `@latest`) — reproducibilidad
2. **Cache de pnpm store** — builds significativamente más rápidos en runs subsiguientes
3. **`--frozen-lockfile`** — detecta lockfile desactualizado antes de CI
4. **Concurrency groups** — evita runs redundantes al pushear rápido
5. **Permisos por defecto** — `contents: read`, mínimo necesario
6. **Un solo job** — suficiente para este tamaño de proyecto

---

## Siguientes Pasos

1. ✅ Crear `.github/workflows/ci.yml`
2. [ ] Crear `CHANGELOG.md` con sección `[Unreleased]` inicial
3. [ ] Configurar branch protection en GitHub: requerir CI passing antes de merge
4. [ ] Configurar Codecov para coverage badge dinámico (opcional)
5. [ ] Instalar `git-cliff` si se quiere automatizar la generación del CHANGELOG

---

*Actualizado: 2026-03-03*
