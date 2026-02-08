# Documentación de Desarrollo

## Stack Técnico

### Framework y Core
- **Next.js 16** (App Router)
- **React 19**
- **TypeScript 5.9**
- **Bun** (package manager)
- **Tailwind CSS 4**

### Editor y Markdown
- **CodeMirror 6** - Editor de código/markdown con extensiones
- **markdown-it** - Parser Markdown
- **fuse.js** - Búsqueda difusa

### Estado y Persistencia
- **zustand** - Gestión de estado
- **idb** - IndexedDB para almacenamiento local

### Calidad de Código
- ESLint
- TypeScript strict mode

## Comandos

```bash
bun install        # Instalar dependencias
bun dev            # Iniciar servidor de desarrollo
bun build          # Build de producción
bun lint           # Verificar código
bun typecheck      # Verificar tipos TypeScript
```

## Características Principales

1. **Editor Markdown** - Editor enriquecido con CodeMirror para escribir notas en Markdown
2. **Búsqueda** - Fuzzy search con Fuse.js
3. **Persistencia local** - IndexedDB para guardar notas offline
4. **Minimalista** - Template base enfocado en simplicidad
5. **Extensible** - Sistema de recipes para añadir características

## Estructura del Proyecto

```
docs/
  DEVELOPMENT.md    # Esta documentación
src/
  app/              # Next.js App Router
  components/       # Componentes React
  lib/              # Utilidades y helpers
  stores/           # Zustand stores
```
