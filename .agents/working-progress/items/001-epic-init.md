---
id: "001"
title: Retomar NotesMD como MinguitoD
type: epic
status: backlog         # backlog | todo | doing | verify | done | blocked | dropped
priority: media         # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: L                 # S = 1 sesión | M = 2-3 | L = épica
parent:
depends_on: []
blocked_by:
ref: []
sessions: 0             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-10-28
closed:
---

# [001] Retomar NotesMD como MinguitoD

## Contexto
NotesMD (`~/Projects/notesmd/`) se bifurcó el 2026-07-25 a este directorio para continuarlo como MinguitoD (el README de notesmd dice "evolucionando a MinguitoD"). Aquí se hizo la migración a shadcn/ui (fase 1-2 de `docs/research-ui-supabase-features.md` §5): tokens unificados, Command palette, AlertDialog, tema `system`. Quedan sin implementar tags, colores, wikilinks/backlinks, magic commands, Supabase y adjuntos. Tras meses sin tocarlo, esta épica ordena el estado, reconcilia ambos directorios y decide qué ideas pasan a ítems.

## Intención original
El proyecto se derivó de ~/Projects/notesmd/ y la decisión es continuarlo aquí. Hace tiempo que no lo retomo y no sé en qué estado está, por lo que quiero que lo analices en profundidad para ver cuáles son las últimas propuestas que quedaron trazadas, qué registros hay sobre la intención del "fork" desde notesmd. Puedes explorar notesmd también para comparar.
- Hay una versión de `docs/ROADMAP.md` y otra `.agents/working-context/ROADMAP-generalista-ideas.md` (ambas deben contener ideas que no están revisadas, pero pueden pasar a una lista de features, roadmap o al inbox para verificarlas. Más teniendo en cuenta que ROADMAP-generalista... es una propuesta de otro agente para tener "ideas", mientras que roadmap.md refleja un poco más lo que venía trabajando antes).
- `.agents/working-context/research.md`: no recuerdo si fue al iniciar este "fork" o es el inicio de notesmd.

## Alcance
1. Registrar el estado real: la última propuesta trazada es `docs/research-ui-supabase-features.md` (fases 1-2 hechas, 3-6 pendientes). `research.md` es de inicio de NotesMD (2026-02-24), no del fork. No hay registro explícito de la intención del fork salvo el README de notesmd y los commits.
2. Reconciliar `~/Projects/notesmd/` y este directorio (mismo remoto, historia divergida desde `ba9a41d`).
3. Revisar las ideas de `docs/ROADMAP.md` y `ROADMAP-generalista-ideas.md` (volcadas en `.agents/working-progress/INBOX.md`) y decidir cuáles pasan a ítems.

## Criterios de aceptación
- [ ] C1 El usuario confirma el estado resumido en `.agents/working-progress/STATUS.md` y `PROJECT.md`.
- [ ] C2 Decidida la reconciliación con notesmd (qué traer, qué hacer con el remoto).
- [ ] C3 Las ideas del INBOX quedaron descartadas o convertidas en ítems priorizados.
- [ ] C4 Verificación de punta a punta: `pnpm lint && pnpm typecheck && pnpm test:ci && pnpm build` pasa en este directorio.


## Fuera de alcance
- Implementar features nuevas (tags, colores, wikilinks, Supabase, adjuntos): quedan diferidas hasta decidir el orden.
- Cambios de código en esta épica.



## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: verified | partial | failed
- Evidencia: comando + resultado, captura o caso reproducido.
- Señales de desvío: funcionalidad no pedida / tests tocados / idas y vueltas: ninguna | detalle.
- Pendiente manual (usuario): ...

## Cierre
<!-- La completa /wp-done: 2-3 líneas, commits, knowledge actualizado, futures. -->
