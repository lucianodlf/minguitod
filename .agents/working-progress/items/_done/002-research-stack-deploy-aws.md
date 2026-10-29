---
id: "002"
title: Stack y despliegue en AWS free tier
type: research
status: done            # backlog | todo | doing | verify | done | blocked | dropped
priority: alta          # alta | media | baja (la asigna el agente, ver `wp conv items`)
size: S                 # S = 1 sesión | M = 2-3 | L = épica
parent: "003"
depends_on: []
blocked_by:
ref: []
sessions: 1             # sesiones reales; lo suma /wp-save
futures:                # fecha del chequeo de futures, o "skip" (solo feat)
created: 2026-10-28
updated: 2026-10-28
closed: 2026-10-28
---

# [002] Stack y despliegue en AWS free tier

## Contexto
MinguitoD es 100% client-side (IndexedDB, sin backend) y hoy su demo vive en Vercel (`notesmd-navy.vercel.app`). El usuario quiere desplegarlo en AWS como stack de ejemplo para portfolio, a costo cero con free tier, con IaC, GitHub Actions, releases `vX.Y.Z` y herramientas oficiales de agentes (plugins, MCP, skills) instaladas en el proyecto. Hay una pre-investigación de otro agente (`.agents/working-progress/items/_done/002-research-stack-deploy-aws/inputs/pre-research-new-deploy.md`) que hay que validar y criticar. Esta investigación decide la arquitectura y la división en ítems; la implementación hasta ver la app online con las features actuales va en ítems hijos.

## Intención original
# Objetivo general

Analizar en profundidad el proyecto e investigar todo lo necesario para trazar un plan de ruta con estos objetivos:

- Actualizar el stack para hacer un despliegue en AWS (ej: Lambada, DynamoDB) y la combinacion recomendada que permita sostenerlo como proyecto de demo (portfolio) a costo cero con free tier. La intencion de usar AWS primordial para tener ese stack de ejemplo. Si hay limitaciones por la capa gratuita entonces se toma otra desicion.
  - Hay una pre investigacion para validar si la propuesta es viable: /home/rafiki/Projects/MinguitoD/.agents/working-progress/_scratch/pre-research-new-deploy.md
  - Buscar criticar la propuesta anterior, buscando si hay mejores opciones manteniendo el criterio de usar AWS free tier. Si no es posible, entonces recomendar otra opcion como supabase (que ya fue contemplada en otro momento).
- Se va a mantener en el stack el uso de React y next. Salvo se indique otra configuracion posible para poder satisfacer el requerimiento de AWS ya comentado.
- Usar los links de consultas que estan en prompt-stack-and-deploy.md y tambien /home/rafiki/Projects/MinguitoD/.agents/working-progress/_scratch/links-extra.md (complementos posibles)
- Se quiere usar Plugins, MCP y Skills oficiales que esten disponibles para aplicar las mejores practicas recomendas en el stack que se utilice como tambien en las configuraciones de deploy (segun se recomiende). Siempre local en este proyecto.
- Se quiere usar Github Actions para automatizar deploy
- Se quiere usar versionado para release con tags vXYZ, opciona de dockenizar y usar servicio de registro (Propongo opciones sin conocer cuales son las posibilidades al usar AWS). 
- Limpiar el proyecto de archivos inecesarios por detectarlos herencia antigua o desconectado de features, stack, librerias. (una review generalizada).
- De acuerdo a tu investigacion me vas a dar las mejores alternativas para lograr el objetivo aplicando las practicas mas usadas y recomendadas en el ambito del software y los proyectos open source. Siempre que se ajusten a este caso de uso de un proyecto demo para portfolio. 
- Aunque el proyecto sea demo, no implica que no tenga personalidad. El proyecto va tener un diseño y features especificas con un criterio personal.

Luego de investigar, dame tu informe de research y propuesta generando un nuevo item para este proceso, dividirlo en specs segun recomiendes. El alcance completo es la investigacion completa, la desicion y la implementacion hasta el despliegue y verlo funcionando online con el conjunto de features tal como esta ahora. Despues continuaremos trabajando con la personalizacion y features. Fuera del alcance.

(Argumento adicional: "Hace la investigacion en profundidad ahora junto con la creacion del item.")

## Alcance
1. Validar y criticar la pre-investigación contra fuentes oficiales vigentes (free tier posterior al 2025-07-15).
2. Decidir arquitectura AWS, IaC, CI/CD, versionado y registro de imágenes para un demo de costo cero.
3. Relevar plugins, MCP y skills oficiales instalables a nivel proyecto.
4. Relevar archivos heredados o desconectados para limpiar.
5. Proponer la división en ítems (épica) hasta el despliegue online con las features actuales.

## Criterios de aceptación
- [x] C1 `research.md` en la carpeta de detalle con hallazgos con fuente y fecha, opciones, veredicto y derivados.
- [x] C2 Cada afirmación de la pre-investigación marcada como confirmada, corregida o descartada.
- [x] C3 Propuesta de épica con hijos (tipo, tamaño, dependencias) presentada al usuario.

## Fuera de alcance
- Implementar infra, CI/CD, limpieza o cambios de código (van en los hijos de la épica).
- Backend con sync, auth o features nuevas (personalización posterior).

## Verificación
<!-- La completa el agente al pasar a verify. -->
Veredicto: verified
- Evidencia: `.agents/working-progress/items/_done/002-research-stack-deploy-aws/research.md` con fuentes consultadas el 2026-10-28; build estático probado (`output: "export"`, 3,2 MB, config restaurada); el usuario aprobó la épica [003] el 2026-10-28.
- Señales de desvío: ninguna.
- Pendiente manual (usuario): decidir el paso a Paid plan (queda como C3 de [006]).

## Cierre
Investigación entregada en `.agents/working-progress/items/_done/002-research-stack-deploy-aws/research.md`: sitio estático en S3 privado y CloudFront con CDK, deploy por GitHub Actions con OIDC, releases con release-please. Pre-investigación validada punto por punto y movida a `.agents/working-progress/items/_done/002-research-stack-deploy-aws/inputs/pre-research-new-deploy.md`; la épica [003] con sus hijos fue aprobada.
Commits: `552a149` (alta de ítems de la épica); la investigación no tiene commits propios con trailer `Item: 002`.
Knowledge: nada nuevo, las decisiones ya están en `.agents/working-progress/knowledge/decisions.md`.
Futures: nada (`research`).
