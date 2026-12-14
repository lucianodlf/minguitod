# Backend futuro en AWS: sync entre dispositivos (propuesta)

Estado: **propuesta, sin implementar ni desplegar**. El backend, el login y el multiusuario siguen "a confirmar" (`docs/ROADMAP.md`, "Sync entre dispositivos"). Este documento deja el contrato listo para que, cuando se decida, el trabajo sea enchufar y no rediseñar.

## Qué ya está preparado en la app

| Pieza | Dónde | Por qué sirve al sync |
|---|---|---|
| IDs generados en el cliente (`crypto.randomUUID()`) | `src/lib/notes.ts` | Crear notas offline sin coordinar con el servidor |
| `updatedAt` en cada escritura | `src/lib/store.ts` | Resolución last-write-wins |
| Soft delete (`deletedAt`) con papelera | `src/lib/types.ts`, `store.ts` | Un borrado se propaga como una actualización más |
| Merge LWW puro y testeado | `src/lib/merge.ts` | Hoy lo usa el import de archivos; mañana el pull remoto |
| Etiquetas materializadas (`tags`) | `src/lib/notes.ts` | Indexables del lado servidor |
| Backup JSON versionado | `src/lib/transfer.ts` | Mismo formato de nota que el payload de la API |

## Arquitectura propuesta (todo Always Free en Paid plan)

```
Navegador (IndexedDB = fuente de lectura)
   │  cola de cambios pendientes
   ▼
CloudFront ──/api/*──► Lambda Function URL (auth: JWT de Cognito)
                          │
                          ▼
                     DynamoDB (provisioned 25 RCU / 25 WCU)
                     PK = userId, SK = noteId
                     GSI: userId + updatedAt (pull incremental)

Cognito User Pool (Essentials, 10.000 MAU gratis) — login con email/Google
```

- **Lambda Function URL** en lugar de API Gateway: API Gateway no es Always Free para cuentas nuevas (research [002]).
- **DynamoDB provisioned**: la capacidad gratis (25/25) solo aplica a ese modo.
- La Function URL se publica detrás de CloudFront (`/api/*`) para compartir dominio y evitar CORS.

## Contrato de la API (borrador)

| Método | Ruta | Cuerpo / query | Respuesta |
|---|---|---|---|
| `GET` | `/api/notes?since=<ISO>` | — | `{ notes: Note[], serverTime: ISO }` (incluye borradas con `deletedAt`) |
| `PUT` | `/api/notes` | `{ notes: Note[] }` (lote ≤ 25) | `{ accepted: string[], conflicts: Note[] }` |

Reglas:

1. El servidor guarda una nota solo si `incoming.updatedAt > stored.updatedAt` (la misma regla que `mergeNotes`). Si no, la devuelve en `conflicts` y el cliente la mergea.
2. `userId` sale siempre del JWT, nunca del cuerpo.
3. Las notas en la papelera vencida (> 7 días) se borran físicamente con un TTL de DynamoDB sobre `purgeAt`.

## Cambios en el cliente (cuando se implemente)

1. `src/lib/sync.ts`: cola de salida en un object store nuevo `pending` (versión 2 de `notes-app-db`), `push()` al ganar conexión y `pull(since)` al iniciar y al recuperar foco; el resultado del pull pasa por `mergeNotes`.
2. `store.ts`: después de cada mutación, `sync.enqueue(note)`; escuchar `online`/`visibilitychange`.
3. Sin sesión iniciada, la app sigue siendo 100 % local (el modo actual).

## Preguntas abiertas para decidir antes de implementar

- ¿Hace falta multiusuario o alcanza con sync personal entre dispositivos?
- ¿Login social (Google) o solo email? Cognito Essentials cubre ambos.
- ¿Notas compartidas públicas (link de solo lectura)? Cambia el modelo de permisos.
