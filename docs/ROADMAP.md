# Roadmap — NotesMD

Registro de mejoras futuras y decisiones pendientes. Agregar ítems cuando surjan ideas o mejoras no prioritarias para el ciclo actual.

---

## UI / UX

- [x] Reemplazar `alert()` nativo en `settings/page.tsx` por feedback visual inline (toast o mensaje de estado en el formulario)
- [x] Modal de confirmación de borrado en `NoteCard` (actualmente usa `window.confirm()`)
- [x] Design system propio e isotipo (`DESIGN.md`, sistema "Papelitos")
- [ ] Vista dividida editor / vista previa en pantallas anchas
- [ ] Reordenar notas con drag & drop (como Keep)
- [ ] Recordatorios con fecha (notificaciones del navegador)

## Features

- [x] Sistema de tags/etiquetas para notas (impacta el modelo de datos y la configuración de Fuse.js)
- [x] Export/Import de notas (JSON, Markdown)
- [x] Colores de nota, archivo, papelera, checklists, wikilinks + backlinks, magic commands
- [x] PWA offline
- [ ] Sync entre dispositivos (propuesta en `docs/backend-aws.md`, a confirmar)
- [ ] Mermaid en la vista previa
- [ ] Adjuntos (imágenes, audio): diferido por decisión del usuario
- [ ] Soporte de HTML crudo en el editor (requiere implementar DOMPurify al habilitar `html: true` en markdown-it)

## Infraestructura

- [ ] Tests de componentes React (NoteCard y SearchModal hechos; falta NoteEditor con mock de CodeMirror)
- [x] CI/CD con GitHub Actions (ver `.agents/working-progress/knowledge/research-ci-cd-github-actions.md`)
- [ ] Deploy en AWS (infra y scripts listos en `infra/`, ejecutar según `docs/deploy-aws.md`)
- [ ] Content-Security-Policy con hash del script de tema (ítem [010])
- [ ] Opcional: suscribir la distribución de CloudFront al plan flat-rate Free (USD 0, 1M requests y 100 GB, sin cargos por exceso) si el modo actual basado en Budget da problemas. Se descartó en [006] porque el demo no alcanza los límites. Antes de hacerlo: exige una web ACL de WAF asociada, que queda fuera del stack y puede aparecer como deriva en `cdk diff` (declararla con `webAclId`). Detalle y fuentes en `.agents/working-progress/items/006-feat-sitio-estatico-aws-cdk/plan.md` (Referencias).

## Ideas sin validar

Venían del INBOX (ROADMAP generalista de otro agente). Ninguna está confirmada; pasar a ítem solo si se decide.

- [ ] Focus mode
- [ ] Historial de versiones de notas
- [ ] Encriptación de notas
- [ ] Asistente IA
- [ ] Colaboración
- [ ] Extensión de navegador
- [ ] App nativa (móvil o escritorio)

---

## 🧪 Laboratorio — Experimental

> Ideas que viven al borde del caos controlado. Cada una merece su propio repo, su propio README lleno de promesas, y probablemente su propio momento de arrepentimiento a las 2am.

- [ ] **`notesmd-cli`** *(repo separado)* — Porque a veces querés crear una nota sin abandonar la terminal. Un CLI minimalista para agregar, listar y buscar notas directamente desde la línea de comandos. Para los que consideran que abrir el browser es demasiado esfuerzo.

- [ ] **`notesmd-supabase`** *(repo separado)* — Migrar la persistencia de IndexedDB a Supabase en Docker self-hosted: sync en tiempo real, autenticación, y el orgullo de mantener tu propio servidor de base de datos en una Raspberry Pi que apoya contra la pared.

- [ ] **`notesmd-mcp`** *(repo separado)* — Exponer NotesMD como servidor MCP para que Claude y otros agentes IA puedan leer, crear y buscar notas directamente. El objetivo final: que el agente tome mejores notas que vos.


---

*Actualizado: 2026-12-14*
