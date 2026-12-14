# Inbox

## Procesado por [009] (2026-11-05)
- Hecho: tags, colores, wikilinks/backlinks, magic commands, export/import, PWA, plantillas y nota diaria (como comandos `/`), tests de NoteCard y store; `alert()` y confirmación de borrado tachados en `docs/ROADMAP.md`.
- Sigue abierto: HTML crudo (DOMPurify), Mermaid, focus mode / vista dividida, drag & drop, recordatorios, historial de versiones, encriptación, IA, colaboración, extensión de navegador, app nativa.
- Nuevo: CSP con hash del script de tema (diferido desde [006]); `actionlint` sobre los workflows (no se pudo correr en la sesión remota).

## Ideas del roadmap sin revisar (2026-10-28)
Origen: `docs/ROADMAP.md` y `.agents/working-context/ROADMAP-generalista-ideas.md`. Ninguna está validada; pasar a ítem solo si el usuario la confirma.

De `docs/ROADMAP.md` (lo que venía trabajando el usuario):
- Tags/etiquetas (también propuesto en `docs/research-ui-supabase-features.md` §4.5 como `#tag` inline). Solapa con ROADMAP-generalista 1.1.
- Export/Import de notas (JSON, Markdown). Solapa con ROADMAP-generalista 3.1.
- HTML crudo en el editor (requiere DOMPurify). Sin equivalente en el generalista.
- Tests de componentes React (NoteCard, SearchModal, NoteEditor). `__tests__/components/SearchModal.test.tsx` ya existe desde la migración shadcn; falta el resto.
- Laboratorio (repos separados): `notesmd-cli`, `notesmd-supabase`, `notesmd-mcp`. Duplicados parcialmente por Supabase en `docs/research-ui-supabase-features.md` §3.
- Quedaron resueltos por la migración shadcn (`5371df4`): reemplazo de `alert()` en settings y modal de borrado. Falta confirmar y tachar en `docs/ROADMAP.md` (en MinguitoD aún figuran como pendientes).

De `docs/research-ui-supabase-features.md` (propuesta más reciente, 2026-07-25, con fases 1-6): colores de nota, wikilinks `[[ ]]` y backlinks, magic commands (slash y `[[`), adjuntos con Supabase Storage, sync offline-first con Supabase.

De ROADMAP-generalista-ideas (otro agente, ideas sueltas): carpetas/notebooks, focus mode, historial de versiones, temas personalizables, board view, galería de imágenes, plantillas, colaboración, búsqueda avanzada, asistente IA, daily notes, presentación, Mermaid, PWA offline, performance, a11y, onboarding, estadísticas, encriptación, backup, app móvil/escritorio, extensión de navegador. Posible solape: tags, export, PWA y Mermaid.

## Divergencia notesmd vs MinguitoD (2026-10-28)
Los dos directorios comparten remoto (`origin/main`) y divergieron desde `ba9a41d`. `~/Projects/notesmd/` tiene 2 commits propios (20b611d, 757ae19): logo e `icon.svg`, README "evolucionando a MinguitoD", renombre de `ROADMAP.md` a `.agents/working-context/ROADMAP.bk.old.md`, retiro de `.kilocode/` y `AGENTS.md`. MinguitoD tiene 5 commits propios (Serena, limpieza `.kilocode`, docs, migración shadcn). Un `git push` desde MinguitoD sería rechazado por no ser fast-forward. Decidir cómo reconciliar (traer logo/icon/README de notesmd, y qué hacer con el remoto).

## Diferido de [003] (2026-10-28)
- Backend, login y multiusuario (a confirmar por el usuario). No cambia el almacenamiento actual: IndexedDB sigue local; DynamoDB entraría para sync entre dispositivos o notas compartidas. Candidatos de auth: Cognito Essentials (10.000 MAU Always Free, gestionado) o better-auth (librería, necesita runtime de servidor y DB propios: Lambda + DynamoDB). Pasar por explorar o research antes de un ítem. Ver `.agents/working-progress/items/_done/002-research-stack-deploy-aws/research.md`.

## Otros hallazgos
- `git status` de MinguitoD muestra borrados sin commitear en `.serena/` (project.yml, memories). Decidir si se quitan del repo o se restauran.
- `.agents/working-context/research.md` es del inicio de NotesMD (2026-02-24, alineación de stack: Bun a pnpm, Vitest a Jest, markdown-it). No es del fork; sus 16 fases están casi todas marcadas hechas. Solo queda `2.9` sin tildar (verificación visual manual).
- El tema por defecto pasó a `system` y el script anti-FOUC usa `localStorage`, pero `research.md` §7 y el CHANGELOG (`Added`) aún describen el pre-init leyendo IndexedDB. Revisar `CHANGELOG.md`.
- `wp strays` marca `.claude/worktrees/` y `.swc/` como sin trackear hace más de 14 días: agregarlos a `.gitignore` o borrarlos.

## Diferido de [004] (2026-10-28)
- `origin/main` traía cambios de UI que no se aplicaron en el merge (resueltos con la versión shadcn de MinguitoD): logo SVG y título `notes md` en el header de `src/app/page.tsx`, y ajustes responsive (header compacto, editor a pantalla completa en móvil) en `src/app/page.tsx` y `src/components/NoteEditor.tsx`. Recuperables con `git show 20b611d -- src/app/page.tsx src/components/NoteEditor.tsx`. Es código de la app: fuera del alcance de [004].
- (diferido de [007]) `CHANGELOG.md`: release-please dejó `## [Unreleased]` (historial previo escrito a mano) debajo de `## [0.2.0]`, duplicando su contenido. Evidencia: `CHANGELOG.md:36`. Ubicación: `CHANGELOG.md:36`
