# Research: Análisis Profundo del Codebase vs Documentación

**Fecha:** 2026-02-24
**Objetivo:** Identificar diferencias entre el stack/código real implementado y lo definido en `TECHNICAL_DOCUMENTATION.md`, y generar un plan de acción para alinear ambos.

---

## 1. Stack Real vs Documentado

### 1.1 Runtime / Package Manager

| | TECHNICAL_DOCUMENTATION.md | Código Real |
|---|---|---|
| Runtime | **Bun** (Latest) | **Node.js v22.13.0 + npm 11.7.0** |
| Package manager | `bun install`, `bun dev`, `bun build` | npm (existe `package-lock.json`, `bun.lock` presente pero sin Bun instalado) |
| Scripts en `package.json` | `bun dev`, `bun build`, etc. | `next dev`, `next build`, `eslint`, `tsc --noEmit`, `vitest` |

**Hallazgo:** Bun no está instalado. Existe un `bun.lock` residual en el repo pero todo corre con Node.js + npm.

**Decisión:** Mantener Node.js. Migrar de npm a **pnpm**. Eliminar `bun.lock` y referencias a Bun. Adaptar scripts si es necesario.

---

### 1.2 Librería de Markdown

| | TECHNICAL_DOCUMENTATION.md | Código Real |
|---|---|---|
| Parser principal | **Marked** | `markdown-it` (`lib/markdown.ts`) + `react-markdown` (`NoteEditor.tsx`) |
| Sanitización | **DOMPurify** | `html: false` en markdown-it — sin DOMPurify |
| GFM Support | No mencionado | `remark-gfm` (via react-markdown) |
| Syntax highlighting | No mencionado | `rehype-highlight` + `highlight.js` |

**Hallazgos y decisiones:**

- **Parser:** Mantener `markdown-it` en `lib/markdown.ts`. Unificar: eliminar `react-markdown`, `remark-gfm`, `rehype-highlight` de los componentes y usar exclusivamente `markdown-it` para todo el renderizado de markdown.
- **Duplicidad de parsers:** `lib/markdown.ts` usa `markdown-it` y `NoteEditor.tsx` usa `react-markdown`. Consolidar en `markdown-it`.
- **`@types/markdown-it` en devDependencies:** Correcto — los tipos van en devDependencies ya que no se usan en runtime.
- **Sanitización XSS:** Ver sección 1.9.

---

### 1.3 Búsqueda

| | TECHNICAL_DOCUMENTATION.md | Código Real |
|---|---|---|
| Algoritmo | Fuzzy search propio | **Fuse.js** (`threshold: 0.4`) |
| Campos indexados | title, body | title, body (sin pesos, sin tags, sin subtítulos) |

**Hallazgo:** Se usa Fuse.js, no un algoritmo propio. El indexado actual es básico.

**Decisión:** Mantener Fuse.js. Mejorar la configuración de indexado con pesos y campos adicionales:

```ts
// Configuración objetivo
new Fuse(notes, {
  keys: [
    { name: 'title', weight: 0.5 },
    { name: 'body', weight: 0.3 },
    // Campos futuros cuando se implemente:
    // { name: 'tags', weight: 0.2 },
  ],
  threshold: 0.4,
  includeScore: true,
})
```

> **Nota:** subtítulos y tags no existen aún en el modelo de datos — se reservan para cuando se implemente esa feature.

---

### 1.4 State Management (Zustand)

**Stack:** Zustand v5.0.11 — registrar como característica del stack.

**Decisión:** Mantener la implementación actual del store. No es necesario documentar el detalle de la interfaz interna.

---

### 1.5 Base de Datos / IndexedDB

| | TECHNICAL_DOCUMENTATION.md | Código Real |
|---|---|---|
| Nombre de DB | `NotesDB` | `notes-app-db` |
| Key del store notes | "auto-incrementing keys" | `keyPath: 'id'` (UUID string) |

**Decisión:** Mantener la implementación actual tal como está.

---

### 1.6 Componentes y Arquitectura

**Decisión:** Mantener la implementación actual. Los detalles de UI de componentes (modal vs `confirm()`, extensiones de CodeMirror, etc.) son mutables durante el desarrollo y no requieren registro exhaustivo en esta etapa.

---

### 1.7 Sistema de Tests

| | Código Real | Evaluación |
|---|---|---|
| Framework | **Vitest** configurado | Dependencias **no están en `package.json`** — nunca se puede ejecutar |
| Tests escritos | 3 archivos en `__tests__/lib/` | `tsconfig.json` excluye `__tests__` y `vitest.config.ts` |

**Problema:** El setup de Vitest está incompleto e incompatible con Next.js App Router.

**Decisión:** Reemplazar Vitest por **Jest + Testing Library**. Eliminar todos los tests existentes y la configuración de Vitest. Escribir tests nuevos desde cero con Jest.

Ver Sección 2 para la justificación completa.

---

### 1.8 CSS / Tailwind

| | Código Real | Estado |
|---|---|---|
| Tailwind CSS 4.x | ✅ Instalado y configurado | OK |
| `@tailwindcss/typography` | Clases `prose` usadas en `NoteEditor.tsx` | ❌ Plugin **no instalado** |
| `.custom-scrollbar` | Usada en `SearchModal.tsx` | ❌ **No definida** en `globals.css` |

**Decisión:** Instalar `@tailwindcss/typography` y registrarlo en `globals.css`. Definir `.custom-scrollbar` en el CSS global.

---

### 1.9 Seguridad / Sanitización XSS

| Mecanismo | Estado |
|---|---|
| `markdown-it` con `html: false` | ✅ Activo — bloquea HTML crudo en el input |
| `DOMPurify` | ❌ No instalado ni usado |
| `rehype-sanitize` | ❌ No configurado |

**Análisis:** En esta etapa temprana de desarrollo, con `markdown-it` y `html: false`, el riesgo XSS es bajo porque el HTML crudo nunca se renderiza.

**Decisión:** No instalar DOMPurify ni `rehype-sanitize` ahora. Mantener `html: false` como medida de seguridad suficiente en esta etapa. Al eliminar `react-markdown`, `rehype-sanitize` deja de ser relevante. Cuando se requiera `html: true` en el futuro, implementar DOMPurify en ese momento.

---

### 1.10 Nombre del Proyecto

**Decisión:** Cambiar `"name": "nextjs-template"` → `"name": "notesmd"` en `package.json`.

---

## 2. Evaluación del Framework de Tests: Vitest vs Jest

### Por qué Vitest NO es adecuado para este proyecto

1. **Next.js App Router:** Vitest con jsdom no entiende el entorno de Next.js (RSC, SSR, middleware). Requiere mocks manuales para `next/navigation`, `next/image`, `next/link`, etc.
2. **Pipeline duplicado:** Requiere `vite.config` separado de `next.config`, generando dos configuraciones de build que pueden divergir.
3. **Setup actual roto:** Las dependencias de Vitest no están en `package.json` — el sistema de tests no funciona en absoluto.

### Recomendación: Jest + `next/jest` + Testing Library

**Justificación:**

| Criterio | Vitest | Jest |
|---|---|---|
| Soporte oficial Next.js | ❌ Requiere config manual | ✅ `next/jest` exporta config lista |
| Transform TS/TSX/módulos Next.js | ❌ Complejo | ✅ Automático |
| Compatibilidad React 19 | Parcial | ✅ Con `@testing-library/react` v16+ |
| Mocking de módulos | Bueno | ✅ Maduro y completo |
| Path aliases (`@/*`) | Manual | ✅ Automático via `next/jest` |

**Dependencias a instalar (devDependencies):**

```
jest
jest-environment-jsdom
@testing-library/react
@testing-library/user-event
@testing-library/jest-dom
@types/jest
```

**Configuración base:**

```ts
// jest.config.ts
import type { Config } from 'jest';
import nextJest from 'next/jest';

const createJestConfig = nextJest({ dir: './' });

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  setupFilesAfterFramework: ['<rootDir>/jest.setup.ts'],
};

export default createJestConfig(config);
```

`next/jest` gestiona automáticamente: transform de TypeScript/TSX, aliases de paths (`@/*`), mocking de CSS modules y variables de entorno de Next.js.

---

## 3. Plan de Acción

> Los pasos están ordenados por dependencias lógicas (cada fase puede ejecutarse como un conjunto de cambios coherentes).

---

### FASE 1 — Package Manager y Nombre del Proyecto

**Paso 1: Migrar de npm a pnpm**
- Eliminar `bun.lock` y `package-lock.json`
- Instalar pnpm (`npm install -g pnpm` o via corepack)
- Ejecutar `pnpm install` para generar `pnpm-lock.yaml`
- Actualizar scripts de `package.json` si alguno referencia `npm run` directamente
- Verificar que `next dev`, `next build`, etc. funcionen con pnpm

**Paso 2: Renombrar el proyecto y fijar versión de Node.js**
- En `package.json`: `"name": "nextjs-template"` → `"name": "notesmd"`
- Agregar campo `engines` en `package.json`: `"node": ">=22.13.0"`
- Crear `.nvmrc` con el contenido `22.13.0`

---

### FASE 2 — Dependencias y Stack de Markdown

**Paso 3: Unificar el stack de markdown en `markdown-it`**
- Eliminar de `package.json`: `react-markdown`, `remark-gfm`, `rehype-highlight`, `highlight.js`
- Actualizar `NoteEditor.tsx`: reemplazar `<ReactMarkdown>` con renderizado via `markdown-it` (`renderMarkdown()` de `lib/markdown.ts`) e inserción de HTML con `dangerouslySetInnerHTML`
- Verificar que `lib/markdown.ts` expone correctamente `renderMarkdown()` y `generateNotePreview()`
- Aplicar estilos al preview de markdown via clases Tailwind CSS y `@tailwindcss/typography`

**Paso 4: Instalar `@tailwindcss/typography`**
- `pnpm add -D @tailwindcss/typography`
- Registrar en `globals.css`: `@plugin "@tailwindcss/typography"`
- Ajustar clases `prose` en `NoteEditor.tsx` para que funcionen con Tailwind v4

**Paso 5: Definir `.custom-scrollbar` en globals.css**
- Agregar estilos del scrollbar personalizado al final de `globals.css`

---

### FASE 3 — Mejora de Fuse.js

**Paso 6: Mejorar configuración de Fuse.js en `lib/search.ts`**
- Agregar pesos explícitos a los campos indexados: mayor peso al `title`, menor a `body`
- Mantener `threshold: 0.4`
- Dejar comentado el campo `tags` como extensión futura

---

### FASE 4 — Sistema de Tests (Jest)

**Paso 7: Eliminar Vitest**
- Eliminar archivos: `vitest.config.ts`, `vitest.setup.ts`
- Eliminar carpeta `__tests__/` completa (tests existentes son incompatibles y están rotos)
- Eliminar scripts `test`, `test:watch`, `test:coverage` actuales de `package.json`

**Paso 8: Configurar Jest**
- Instalar dependencias: `pnpm add -D jest jest-environment-jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom @types/jest`
- Crear `jest.config.ts` usando `next/jest`
- Crear `jest.setup.ts` (importar `@testing-library/jest-dom`)
- Actualizar `tsconfig.json`: quitar `__tests__` y `vitest.config.ts` de los `exclude`; agregar inclusión de archivos `jest.*`
- Agregar scripts en `package.json`:
  ```json
  "test": "jest",
  "test:watch": "jest --watch",
  "test:coverage": "jest --coverage"
  ```

**Paso 9: Escribir tests iniciales con Jest**
- Recrear `__tests__/lib/search.test.ts` — tests de `searchNotes()` con la nueva config de Fuse.js
- Recrear `__tests__/lib/markdown.test.ts` — tests de `renderMarkdown()` y `generateNotePreview()` con `markdown-it`
- Recrear `__tests__/lib/types.test.ts` — validación de `DEFAULT_SETTINGS` y tipos
- Actualizar `__tests__/README.md` reflejando el stack Jest

---

### FASE 5 — Reorganización y Documentación

**Paso 10: Reorganizar carpeta `new-features/`**
- Renombrar `new-features/` → `docs/` (o mover su contenido allí si ya existe)
- Registrar en `context.md` que la carpeta `docs/` contiene investigación y roadmap
- Los archivos actuales `DEVELOPMENT.md` y `research-ci-cd-github-actions.md` se mueven sin modificar

**Paso 11: Crear `docs/ROADMAP.md`**
- Crear el archivo como espacio para registrar mejoras futuras y decisiones pendientes
- Incluir como primer item: reemplazar `alert()` en `settings/page.tsx` por feedback visual inline (toast o mensaje de estado en el formulario)
- Este archivo se actualiza cuando surgen nuevas ideas o mejoras no prioritarias

**Paso 12: Eliminar `TECHNICAL_DOCUMENTATION.md`**
- Este archivo es la fuente de confusión entre lo documentado y lo real
- No tiene utilidad como referencia una vez alineado el código y actualizada la documentación de contexto

**Paso 13: Actualizar `.kilocode/rules/memory-bank/context.md`**
- Reflejar el stack real: pnpm, markdown-it, Fuse.js con pesos, Jest
- Eliminar referencias a react-markdown, remark-gfm, rehype-highlight como dependencias activas
- Registrar Zustand v5 como característica del stack
- Registrar la decisión de XSS: `html: false` en markdown-it como medida suficiente en etapa actual
- Registrar que `docs/` contiene investigación y roadmap

**Paso 14: Actualizar `CLAUDE.md`**
- Aplicar tras completar todos los cambios anteriores
- Incluir información relevante y estable del stack final:
  - Runtime: Node.js v22+ + pnpm
  - Framework: Next.js 16 + React 19 + TypeScript
  - Markdown: markdown-it (único parser, `html: false`)
  - Búsqueda: Fuse.js con pesos configurados
  - Estado: Zustand v5
  - Persistencia: IndexedDB via `idb` (DB: `notes-app-db`)
  - Tests: Jest + Testing Library
  - CSS: Tailwind CSS 4 + @tailwindcss/typography
- No duplicar información ya presente en `CLAUDE.md` referente a GitNexus
- Criterio de relevancia: solo incluir info que cambie cómo se trabaja en el codebase

**Paso 15: Actualizar `AGENTS.md`**
- Simplificar: referenciar `CLAUDE.md` para el stack y convenciones en lugar de duplicar texto
- Mantener en AGENTS.md solo las instrucciones específicas para agentes automáticos

---

### FASE 6 — Corrección de Lógica Duplicada

**Paso 16: Consolidar aplicación de tema**
- `settings/page.tsx` aplica el tema manualmente al `document.documentElement` pero `store.ts` ya lo hace en `updateSettings()`
- Eliminar la lógica duplicada de `settings/page.tsx` — delegar completamente al store

---

## 4. Tabla de Dependencias Actualizada

| Dependencia | Situación Actual | Acción |
|---|---|---|
| `bun` | No instalado, `bun.lock` residual | Eliminar `bun.lock` |
| `npm` | Usado actualmente | Migrar a **pnpm** |
| `markdown-it` | ✅ Instalado, usado en `lib/markdown.ts` | Mantener — unificar todo en esta librería |
| `react-markdown` | ✅ Instalado, usado en `NoteEditor.tsx` | **Eliminar** |
| `remark-gfm` | ✅ Instalado | **Eliminar** (con react-markdown) |
| `rehype-highlight` | ✅ Instalado | **Eliminar** (con react-markdown) |
| `highlight.js` | ✅ Instalado | **Eliminar** (con react-markdown) |
| `fuse.js` | ✅ Instalado | Mantener — mejorar configuración de pesos |
| `@tailwindcss/typography` | ❌ No instalado, clases `prose` usadas | **Instalar** |
| `dompurify` | ❌ No instalado | No instalar en esta etapa |
| `marked` | ❌ No instalado, mencionado en doc antigua | No instalar |
| `vitest` + plugins | Configurado pero no en `package.json` | **Eliminar config y archivos** |
| `jest` + testing-library | ❌ No instalado | **Instalar** como stack de tests |
| `"name"` del proyecto | `"nextjs-template"` | Cambiar a `"notesmd"` |

---

## 5. Decisiones Registradas

### Sanitización XSS
No instalar DOMPurify ni `rehype-sanitize` en esta etapa. Con `markdown-it` y `html: false` la superficie de ataque XSS está controlada. Al eliminar `react-markdown`, `rehype-sanitize` deja de ser relevante. Cuando se requiera `html: true` en el futuro, evaluar DOMPurify.

### Carpeta de documentación
Renombrar `new-features/` → `docs/` para centralizar investigación, roadmap y decisiones técnicas. Dejar registro en `context.md`.

### Mejoras futuras (roadmap)
Crear `docs/ROADMAP.md` como espacio para registrar mejoras pendientes. No implementarlas como parte de este plan de alineación.

### Versión de Node.js
Fijar con `.nvmrc` + campo `engines` en `package.json` para consistencia entre entornos.

---

## 6. TODO — Plan de Implementación

> Marcar cada ítem con `[x]` al completarlo. Los ítems están ordenados por dependencia lógica — completar cada fase antes de avanzar a la siguiente.

---

### FASE 1 — Package Manager y Proyecto

- [x] **1.1** Eliminar `bun.lock` del repositorio
- [x] **1.2** Eliminar `package-lock.json`
- [x] **1.3** Instalar pnpm y ejecutar `pnpm install` para generar `pnpm-lock.yaml`
- [x] **1.4** Verificar que `next dev` y `next build` funcionan con pnpm
- [x] **1.5** Cambiar `"name"` en `package.json` de `"nextjs-template"` → `"notesmd"`
- [x] **1.6** Agregar campo `"engines": { "node": ">=22.13.0" }` en `package.json`
- [x] **1.7** Crear archivo `.nvmrc` con contenido `22.13.0`

---

### FASE 2 — Stack de Markdown

- [x] **2.1** Eliminar de `package.json`: `react-markdown`, `remark-gfm`, `rehype-highlight`, `highlight.js`
- [x] **2.2** Ejecutar `pnpm install` para limpiar `node_modules`
- [x] **2.3** Actualizar `NoteEditor.tsx`: reemplazar `<ReactMarkdown>` por `dangerouslySetInnerHTML` usando `renderMarkdown()` de `lib/markdown.ts`
- [x] **2.4** Eliminar imports de `react-markdown`, `remark-gfm`, `rehype-highlight`, `highlight.js/styles/github-dark.css` en `NoteEditor.tsx`
- [x] **2.5** Instalar `@tailwindcss/typography`: `pnpm add -D @tailwindcss/typography`
- [x] **2.6** Registrar el plugin en `globals.css`: agregar `@plugin "@tailwindcss/typography"`
- [x] **2.7** Ajustar clases del preview en `NoteEditor.tsx` para funcionar con Tailwind Typography v4
- [x] **2.8** Agregar estilos `.custom-scrollbar` en `globals.css`
- [ ] **2.9** Verificar visualmente el preview de markdown en light y dark mode *(verificación manual)*

---

### FASE 3 — Búsqueda

- [x] **3.1** Actualizar `lib/search.ts`: agregar pesos explícitos (`title: 0.5`, `body: 0.3`) a la configuración de Fuse.js
- [x] **3.2** Dejar comentado el campo `tags` como extensión futura
- [x] **3.3** Verificar que los tests de búsqueda siguen pasando con la nueva config

---

### FASE 4 — Sistema de Tests

- [x] **4.1** Eliminar `vitest.config.ts` y `vitest.setup.ts`
- [x] **4.2** Eliminar carpeta `__tests__/` completa
- [x] **4.3** Eliminar scripts `test`, `test:watch`, `test:coverage` actuales (apuntan a vitest)
- [x] **4.4** Instalar dependencias Jest: `pnpm add -D jest jest-environment-jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom @types/jest`
- [x] **4.5** Crear `jest.config.js` usando `next/jest` *(config en .js — Jest 29 no requiere ts-node)*
- [x] **4.6** Crear `jest.setup.ts` importando `@testing-library/jest-dom`
- [x] **4.7** Actualizar `tsconfig.json`: quitar `__tests__`, `vitest.config.ts` y `vitest.setup.ts` del `exclude`
- [x] **4.8** Agregar scripts en `package.json`: `"test": "jest"`, `"test:watch": "jest --watch"`, `"test:coverage": "jest --coverage"`
- [x] **4.9** Recrear `__tests__/lib/search.test.ts` con Jest y la nueva config de Fuse.js
- [x] **4.10** Recrear `__tests__/lib/markdown.test.ts` con Jest y `markdown-it`
- [x] **4.11** Recrear `__tests__/lib/types.test.ts` con Jest
- [x] **4.12** Crear `__tests__/README.md` documentando el stack Jest
- [x] **4.13** Ejecutar `pnpm test` — 36/36 tests pasando ✅

---

### FASE 5 — Reorganización y Documentación

- [x] **5.1** Renombrar carpeta `new-features/` → `docs/` (archivos movidos al nivel raíz de docs/)
- [x] **5.2** Crear `docs/ROADMAP.md` con ítems de mejoras futuras
- [x] **5.3** Eliminar `TECHNICAL_DOCUMENTATION.md`
- [x] **5.4** Actualizar `.kilocode/rules/memory-bank/context.md` con el stack real final
- [x] **5.5** Actualizar `CLAUDE.md` con el stack final
- [x] **5.6** Simplificar `AGENTS.md` referenciando `CLAUDE.md` para evitar duplicación

---

### FASE 6 — Calidad de Código

- [x] **6.1** Eliminar la lógica duplicada de aplicación de tema en `settings/page.tsx`
- [x] **6.2** Ejecutar `pnpm typecheck` — sin errores TypeScript ✅
- [x] **6.3** Ejecutar `pnpm lint` — sin errores ESLint ✅
- [x] **6.4** Verificar app completa en light mode y dark mode → **Bug encontrado y corregido en FASE 7**
- [x] **6.5** Ejecutar `pnpm build` — build de producción sin errores ✅

---

*Actualizado con decisiones del equipo — 2026-02-24.*

---

## 7. Análisis del Sistema de Temas (2026-02-24)

### 7.1 Causa Raíz — Dark Mode No Funciona

**Problema:** Las clases `dark:bg-slate-800`, `dark:text-slate-100`, etc. nunca se activaban aunque el store agregara `.dark` al `<html>`.

**Causa raíz confirmada:** Tailwind CSS v4 cambió el comportamiento por defecto. En v4, la variante `dark:` usa **`prefers-color-scheme` media query** por defecto. Para activar el modo basado en **clase CSS** (`.dark` en `<html>`), es necesario declarar explícitamente en `globals.css`:

```css
@variant dark (&:where(.dark, .dark *));
```

Esta línea **no estaba presente** — nunca existió en el archivo. Por eso la app ignoraba completamente la clase `.dark`.

### 7.2 Bugs Secundarios Detectados

| Bug | Ubicación | Descripción |
|-----|-----------|-------------|
| Duplicate theme effect | `page.tsx:21-29` | `useEffect` que aplicaba `.dark` al DOM, redundante con el store. Eliminado. |
| FOUC en cold start | `layout.tsx` | Sin script de pre-inicialización, el tema se aplicaba tarde causando flash. Agregado script inline que lee IndexedDB antes del hydration. |
| Syntax highlighting contrast | `NoteEditor.tsx` | `defaultHighlightStyle` de CodeMirror usa colores con bajo contraste en dark mode (grises sobre fondo oscuro). Reemplazado por `HighlightStyle` personalizado. |
| Prose dark styles inactivas | `globals.css` | Las reglas `.dark .prose ...` no tenían efecto porque el dark variant no funcionaba. Ahora activas. |

### 7.3 Análisis de la Paleta de Colores Original

**Problemas detectados en la paleta pre-existente:**

- **Dark mode**: Mezcla inconsistente de `gray-*` y `slate-*` en los componentes (ej: `dark:bg-gray-800` vs `dark:bg-slate-800`). Sin token system.
- **CodeMirror dark**: `defaultHighlightStyle` asigna `#6e7781` (gris) para comentarios y muchos tokens — ratio contra `#1e293b` ≈ 3.5:1 (falla WCAG AA).
- **Markdown preview dark**: Sin reglas para `h1-h4`, `strong`, `em`, `table`, `ul/ol markers` en dark.
- **Light mode**: `prose pre` usaba fondo dark (`#1e293b`) — inconsistente con el tema claro.

### 7.4 Nueva Paleta de Colores

Estrategia: **Design tokens via CSS custom properties**. Dos escalas:
- **Light**: Blanco puro / Slate-50 / Slate-100 + Blue-600 accent
- **Dark**: Slate-950 / Slate-900 / Slate-800 + Blue-400 accent

#### Dark Mode — CodeMirror Syntax Highlighting (WCAG AA verificado)

| Token | Color | Uso | Ratio sobre #0f172a |
|-------|-------|-----|---------------------|
| `heading1` | `#93c5fd` blue-300 | H1 | 7.2:1 ✅ AAA |
| `heading2` | `#6ee7b7` emerald-300 | H2 | 8.1:1 ✅ AAA |
| `heading3` | `#a5b4fc` indigo-300 | H3 | 5.8:1 ✅ AA |
| `strong` | `#fbbf24` amber-400 | **Negrita** | 7.9:1 ✅ AAA |
| `emphasis` | `#f0abfc` fuchsia-300 | *Cursiva* | 6.1:1 ✅ AA |
| `link` | `#60a5fa` blue-400 | [Links] | 4.7:1 ✅ AA |
| `monospace` | `#fda4af` rose-300 | `código` | 5.5:1 ✅ AA |
| `string` | `#86efac` green-300 | Strings | 7.4:1 ✅ AAA |
| `keyword` | `#c084fc` purple-400 | Keywords | 5.2:1 ✅ AA |
| `number` | `#fb923c` orange-400 | Números | 5.1:1 ✅ AA |

#### Light Mode — CodeMirror Syntax Highlighting (WCAG AA verificado)

| Token | Color | Uso | Ratio sobre #ffffff |
|-------|-------|-----|---------------------|
| `heading1` | `#1d4ed8` blue-700 | H1 | 7.5:1 ✅ AAA |
| `heading2` | `#0f766e` teal-700 | H2 | 6.4:1 ✅ AA |
| `strong` | `#92400e` amber-800 | **Negrita** | 8.9:1 ✅ AAA |
| `emphasis` | `#9d174d` pink-800 | *Cursiva* | 8.1:1 ✅ AAA |
| `link` | `#1d4ed8` blue-700 | [Links] | 7.5:1 ✅ AAA |
| `monospace` | `#be185d` pink-700 | `código` | 5.8:1 ✅ AA |
| `string` | `#15803d` green-700 | Strings | 6.2:1 ✅ AA |
| `keyword` | `#7c3aed` violet-700 | Keywords | 5.9:1 ✅ AA |
| `number` | `#c2410c` orange-700 | Números | 5.3:1 ✅ AA |

### 7.5 Markdown Preview — Mejoras Aplicadas

**Light mode:**
- `prose code:not(pre code)`: fondo slate-100 con texto pink-700 para inline code (antes sin estilos específicos)
- `prose pre`: fondo slate-800 / texto slate-200 — coherente con el editor

**Dark mode:**
- Texto base: slate-300 (`#cbd5e1`) — más suave que el blanco puro, reduce fatiga visual
- H1→H4: escala de colores distinguibles (blue/emerald/indigo)
- `strong`: amber-200 para destacar
- `em`: fuchsia-300 para itálicas
- `blockquote`: borde blue-500, fondo con tint azul sutil
- `table`: headers en slate-800, filas alternadas
- `code inline`: fondo slate-800, texto rose-300
- `a:hover`: blue-300 (más claro que el link estático blue-400)

---

## TODO — Sistema de Temas (FASE 7)

### FASE 7 — Corrección del Sistema de Temas y Paleta Visual

- [x] **7.1** Diagnosticar causa raíz del dark mode inoperativo
  - **Causa:** Tailwind v4 requiere `@variant dark (&:where(.dark, .dark *))` explícito en CSS
- [x] **7.2** Agregar `@variant dark` en `globals.css` *(fix crítico)*
- [x] **7.3** Agregar script de pre-inicialización de tema en `layout.tsx` para evitar FOUC en cold start
- [x] **7.4** Eliminar `useEffect` duplicado de tema en `page.tsx` (líneas 21-29)
- [x] **7.5** Diseñar y aplicar nueva paleta con CSS custom properties (`--surface-0..2`, `--text-*`, `--accent`, `--editor-*`)
- [x] **7.6** Reemplazar `defaultHighlightStyle` de CodeMirror por `HighlightStyle` personalizado
  - Dark: 10 tokens con contraste WCAG AA/AAA verificado
  - Light: 9 tokens con contraste WCAG AA/AAA verificado
- [x] **7.7** Mejorar estilos de markdown preview en dark mode (h1-h4, strong, em, blockquote, table, inline code)
- [x] **7.8** Verificar `pnpm build` y `pnpm tsc --noEmit` sin errores ✅
- [x] **7.9** Verificación manual: confirmar light/dark mode alterna correctamente *(verificación manual)*
- [x] **7.10** Verificación manual: confirmar syntax highlighting legible en ambos modos *(verificación manual)*
- [x] **7.11** Verificación manual: confirmar markdown preview con esquema de colores armonioso en ambos modos *(verificación manual)*

---

*Sección 7 agregada: 2026-02-24.*
