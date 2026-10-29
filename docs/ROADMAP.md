# Roadmap — NotesMD

Registro de mejoras futuras y decisiones pendientes. Agregar ítems cuando surjan ideas o mejoras no prioritarias para el ciclo actual.

---

## UI / UX

- [ ] Reemplazar `alert()` nativo en `settings/page.tsx` por feedback visual inline (toast o mensaje de estado en el formulario)
- [ ] Modal de confirmación de borrado en `NoteCard` (actualmente usa `window.confirm()`)

## Features

- [ ] Sistema de tags/etiquetas para notas (impacta el modelo de datos y la configuración de Fuse.js)
- [ ] Export/Import de notas (JSON, Markdown)
- [ ] Soporte de HTML crudo en el editor (requiere implementar DOMPurify al habilitar `html: true` en markdown-it)

## Infraestructura

- [ ] Tests de componentes React (NoteCard, SearchModal, NoteEditor con mock de CodeMirror)
- [x] CI/CD con GitHub Actions (ver `.agents/working-progress/knowledge/research-ci-cd-github-actions.md`)

---

## 🧪 Laboratorio — Experimental

> Ideas que viven al borde del caos controlado. Cada una merece su propio repo, su propio README lleno de promesas, y probablemente su propio momento de arrepentimiento a las 2am.

- [ ] **`notesmd-cli`** *(repo separado)* — Porque a veces querés crear una nota sin abandonar la terminal. Un CLI minimalista para agregar, listar y buscar notas directamente desde la línea de comandos. Para los que consideran que abrir el browser es demasiado esfuerzo.

- [ ] **`notesmd-supabase`** *(repo separado)* — Migrar la persistencia de IndexedDB a Supabase en Docker self-hosted: sync en tiempo real, autenticación, y el orgullo de mantener tu propio servidor de base de datos en una Raspberry Pi que apoya contra la pared.

- [ ] **`notesmd-mcp`** *(repo separado)* — Exponer NotesMD como servidor MCP para que Claude y otros agentes IA puedan leer, crear y buscar notas directamente. El objetivo final: que el agente tome mejores notas que vos.


---

*Actualizado: 2026-03-04*
