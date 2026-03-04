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
- [ ] CI/CD con GitHub Actions (ver `docs/research-ci-cd-github-actions.md`)

---

*Actualizado: 2026-02-24*
