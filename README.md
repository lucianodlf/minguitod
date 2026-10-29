# MinguitoD

[![CI](https://github.com/lucianodlf/notesmd/actions/workflows/ci.yml/badge.svg)](https://github.com/lucianodlf/notesmd/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/node-v22.13.0-brightgreen?logo=nodedotjs)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

Aplicación web para tomar notas en Markdown con búsqueda fuzzy y guardado automático, local-first y sin backend. Evolución de NotesMD, construida con Next.js 16, React 19, CodeMirror 6 y Tailwind CSS 4.

- Inspiración: Google Keep, pero a medida (le sobran cosas y le faltan otras).
- Proyecto para explorar el desarrollo con agentes IA.

Despliegue en AWS (S3 + CloudFront): en preparación.

---

## Características

- **Editor Markdown** — CodeMirror 6 con syntax highlighting y vista previa en tiempo real
- **Autosave** — Guardado automático con debounce (800ms)
- **Búsqueda Fuzzy** — Fuse.js con acceso rápido via `Ctrl+K`
- **Vistas flexibles** — Cuadrícula y lista
- **Modo oscuro** — Tema claro/oscuro con persistencia
- **Persistencia local** — IndexedDB (local-first, sin backend)
- **Notas fijadas** — Organización por prioridad

---

## Stack

| Capa | Tecnología |
|---|---|
| Runtime | Node.js v22.13.0 + **pnpm** |
| Framework | Next.js 16 + React 19 + TypeScript 5.9 |
| Estado | Zustand v5 |
| Markdown | markdown-it 14 (único parser) |
| Búsqueda | Fuse.js 7 (fuzzy, pesos: title 0.5, body 0.3) |
| Persistencia | IndexedDB via `idb` |
| Editor | CodeMirror 6 |
| CSS | Tailwind CSS 4 + @tailwindcss/typography + shadcn/ui |
| Tests | Jest 29 + Testing Library |

---

## Inicio Rápido

### Requisitos

- Node.js v22+
- pnpm (`npm install -g pnpm`)

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/lucianodlf/notesmd.git
cd notesmd  # repo remoto aún llamado notesmd

# Instalar dependencias
pnpm install

# Iniciar servidor de desarrollo
pnpm dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000).

---

## Comandos

```bash
pnpm dev          # Servidor de desarrollo
pnpm build        # Build de producción
pnpm typecheck    # Verificar tipos TypeScript
pnpm lint         # ESLint
pnpm test         # Jest (tests unitarios)
pnpm test:watch   # Jest en modo watch
```

---

## Estructura del Proyecto

```
src/
├── app/
│   ├── page.tsx           # Página principal (lista de notas)
│   ├── settings/          # Página de configuración
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Estilos globales + tokens CSS
├── components/
│   ├── ui/                # Componentes shadcn/ui
│   ├── NoteCard.tsx       # Tarjeta de nota
│   ├── NoteEditor.tsx     # Editor CodeMirror + preview markdown
│   └── SearchModal.tsx    # Modal de búsqueda fuzzy
└── lib/
    ├── types.ts           # Tipos: Note, AppSettings
    ├── db.ts              # CRUD IndexedDB
    ├── store.ts           # Estado global (Zustand)
    ├── search.ts          # searchNotes() con Fuse.js
    └── markdown.ts        # renderMarkdown() con markdown-it

__tests__/lib/             # Tests Jest
docs/
├── ROADMAP.md             # Mejoras futuras planificadas
└── assets/                # Logo
```

---

## Uso

### Crear una nota

1. Clic en **"+ Nueva nota"** o en el campo superior
2. Escribe el título y contenido en Markdown
3. Se guarda automáticamente

### Buscar notas

- `Ctrl+K` / `⌘K` — abre el buscador
- Flechas ↑↓ para navegar, `Enter` para abrir

### Atajos en el editor

| Atajo | Acción |
|---|---|
| `Ctrl+P` | Alternar vista previa |
| `Ctrl+Z` / `Ctrl+Y` | Deshacer / Rehacer |
| `Esc` / `Ctrl+Enter` | Cerrar editor |
| `Tab` | Indentar (2 espacios) |

---

## Roadmap

Las mejoras planificadas están documentadas en [docs/ROADMAP.md](./docs/ROADMAP.md), incluyendo:

- Sistema de tags/etiquetas
- Export/Import de notas (JSON, Markdown)
- Tests de componentes React
- Soporte HTML en editor con DOMPurify
- Integracion RAG, Ask IA
- Backend Supabase (test otras alternativas)
- Integracion obsidian
- ...
---

## Licencia

MIT — ver [LICENSE](./LICENSE).
