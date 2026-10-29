# Investigación: Migración UI (Radix/shadcn), Persistencia Supabase y Nuevas Features

> Fecha de investigación: 2026-07-25. Fuentes: documentación oficial vía Context7 MCP
> (`/websites/ui_shadcn`, `/radix-ui/website`, `/supabase/supabase`, `/obsidianmd/obsidian-developer-docs`,
> `/markdown-it/markdown-it`, `/codemirror/autocomplete`, `/krisk/fuse`) y supabase.com/pricing.

## 1. Estado actual del proyecto

- App local-first, 100% client-side (`'use client'`), sin backend ni API routes.
- Modelo: `Note { id, title, body, createdAt, updatedAt, pinned? }` (`src/lib/types.ts`).
- Capas: `db.ts` (IndexedDB vía `idb`) → `store.ts` (Zustand, único punto de mutación) → componentes (`NoteCard`, `NoteEditor`, `SearchModal`).
- Tema: 2 capas (script inline anti-FOUC en `layout.tsx` + fuente de verdad en `AppSettings.theme`/IndexedDB), tokens CSS `--surface-*`, `--text-*`, `--accent*`, `--editor-*` en `globals.css`, dark mode por clase con `@variant dark (&:where(.dark, .dark *))`.
- UI hecha a mano con Tailwind 4; sin librería de componentes.

**Qué se conserva en todas las propuestas:** la separación `types.ts → db.ts → store.ts → componentes`, markdown-it como único parser, pnpm, Jest.

---

## 2. Migración UI: Radix UI + shadcn/ui + Tailwind 4

### 2.1 Qué es cada capa

| Capa | Rol | ¿Dependencia runtime? |
|---|---|---|
| Radix Primitives | Componentes headless (sin estilos) con accesibilidad, foco y teclado resueltos: Dialog, Popover, DropdownMenu, Select, Switch, Tooltip… | Sí (`radix-ui` o paquetes `@radix-ui/react-*`) |
| shadcn/ui | **No es una librería**: un CLI que copia el código fuente de componentes (Radix + Tailwind) a `src/components/ui/`. El código queda en el repo y se edita libremente. | No (solo Radix + utilidades como `clsx`/`tailwind-merge` que instala el init) |
| Tailwind 4 | Estilos. Ya está en el proyecto. | Ya presente |

Importante: **no usar Radix Themes** (el sistema de diseño cerrado de Radix) — la doc oficial advierte conflictos de filosofía con Tailwind. shadcn usa solo los *Primitives*, que se estilan con clases Tailwind sin fricción.

### 2.2 Compatibilidad con el stack actual

- shadcn/ui soporta Next.js + React 19 + **Tailwind v4** de forma nativa: en `components.json`, `tailwind.config` se deja **vacío** (v4 no usa config JS) y `"rsc": false` encaja con la app 100% client-side.
- Setup: `pnpm dlx shadcn@latest init` y luego `pnpm dlx shadcn@latest add button dialog ...` (se agregan componentes de a uno; migración gradual, no big-bang).

### 2.3 Integración con el sistema de temas existente

shadcn genera en `globals.css`:

```css
@custom-variant dark (&:is(.dark *));   /* equivalente al @variant dark actual */

:root { --background: oklch(1 0 0); --primary: ...; }
.dark { --background: oklch(0.145 0 0); ... }

@theme inline {
  --color-background: var(--background);
  --color-primary: var(--primary);
  /* expone cada token como clase utility: bg-background, text-primary, ... */
}
```

Es **el mismo patrón** que ya usa el proyecto (custom properties redefinidas en `.dark`), con dos diferencias:

1. shadcn expone los tokens a Tailwind con `@theme inline` → clases `bg-background`, `border-border`, etc. Hoy el proyecto usa las variables a mano.
2. Nombres semánticos distintos: `--background/--card/--muted/--accent` vs `--surface-0..2/--text-*`.

**Propuesta de convergencia:** adoptar los nombres de shadcn como canon y mapear la paleta actual (Slate + Blue) a sus tokens:

| Token shadcn | Actual (light) | Actual (dark) |
|---|---|---|
| `--background` | `--surface-0` (white) | slate-950 |
| `--card` / `--popover` | `--surface-1` (slate-50) | slate-900 |
| `--muted` | `--surface-2` (slate-100) | slate-800 |
| `--primary` | `--accent` (blue-600) | blue-400 |
| `--foreground` / `--muted-foreground` | `--text-*` | `--text-*` |

Los tokens `--editor-*` (CodeMirror) quedan como están. El flujo de tema (script inline + store) **no cambia**: shadcn solo necesita que exista la clase `.dark` en `<html>`, que ya existe.

### 2.4 Mapeo de componentes (migración incremental)

| Actual | shadcn/ui | Notas |
|---|---|---|
| `SearchModal` (Ctrl+K) | `Command` + `Dialog` (patrón "command palette" oficial) | Mayor ganancia: foco, teclado y aria resueltos. La búsqueda sigue en Fuse.js (Command permite `shouldFilter={false}`) |
| Botones ad-hoc | `Button` | |
| `NoteCard` + acciones | `Card` + `DropdownMenu` (pin, delete, color) | DropdownMenu prepara el selector de color de §4.4 |
| `settings/page.tsx` | `Select` (tema), `Switch`, `Label` | |
| Confirmación de borrado | `AlertDialog` | Hoy no existe; accesible por defecto |
| Toasts/feedback | `Sonner` | Opcional |

**Orden sugerido:** init + tokens → Button/Card → SearchModal→Command → settings → resto. Cada paso es un PR pequeño que pasa lint/typecheck/test/build.

**Nuevas dependencias:** `radix-ui` (o los `@radix-ui/react-*` que traiga cada componente), `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react` (iconos, opcional). Todo tree-shakeable; el código de UI vive en el repo.

---

## 3. Persistencia con Supabase (híbrido offline-first, multi-usuario)

### 3.1 Aclaración de nomenclatura: el "modo actual"

El modo actual de la app se denomina **arquitectura client-only / sin backend** (también "local-first"): toda la lógica corre en el navegador y la persistencia es local. Con Supabase hay dos formas de conectar:

| | (a) Cliente directo (`supabase-js` + RLS) | (b) Serverless functions intermedias |
|---|---|---|
| Qué es | El navegador habla directo con Supabase (PostgREST/Auth/Storage) usando la **publishable/anon key** | El navegador llama a una función (Next.js Route Handler o Supabase Edge Function) y esta habla con la DB |
| Analogía con hoy | **Reutiliza el modo actual**: `db.ts` cambia IndexedDB por llamadas supabase-js; sigue sin haber backend propio | Introduce una capa server que hoy no existe |
| Seguridad | La anon key es pública por diseño; la protección real es **Row Level Security** en Postgres. Obligatorio: RLS activado en toda tabla + policies por `auth.uid()` | Puede usar la **secret/service_role key** (jamás en el cliente: bypassa RLS). Permite validación server-side y lógica privilegiada |
| Cuándo hace falta (b) | — | Secretos de terceros (llamar APIs externas con API keys), lógica que RLS no puede expresar, webhooks, jobs, rate-limiting propio |
| Costo/complejidad | Mínimo: 1 dependencia (`@supabase/supabase-js`), 0 infra | Deploy de funciones, cold starts, más superficie a testear |
| Deploy de la app | Sigue siendo un sitio estático (GitHub Pages/Vercel/Netlify) | Route Handlers exigen hosting Node (Vercel); Edge Functions van dentro de Supabase |

**Recomendación:** (a) cliente directo + RLS. Para una app de notas CRUD por usuario, RLS cubre el 100% de la autorización y conserva la arquitectura actual. Adoptar (b) puntualmente solo si aparece un caso concreto (p. ej. integración con una API externa con secreto). No son excluyentes: se puede añadir una Edge Function aislada más adelante sin rediseñar nada.

### 3.2 Esquema propuesto

```sql
create table notes (
  id uuid primary key,                    -- generado en el cliente (compatible offline)
  user_id uuid references auth.users not null default auth.uid(),
  title text not null default '',
  body text not null default '',
  pinned boolean not null default false,
  color text,                             -- §4.4
  tags text[] not null default '{}',      -- §4.5 (derivado del body)
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz                  -- soft delete: necesario para sync
);

alter table notes enable row level security;

create policy "own notes select" on notes for select using ((select auth.uid()) = user_id);
create policy "own notes insert" on notes for insert with check ((select auth.uid()) = user_id);
create policy "own notes update" on notes for update using ((select auth.uid()) = user_id);
create policy "own notes delete" on notes for delete using ((select auth.uid()) = user_id);
```

Migraciones versionadas con Supabase CLI (`supabase/migrations/*.sql`), aplicadas igual en local y cloud (`supabase db push`).

### 3.3 Dev: Supabase self-hosted

Dos opciones oficiales; para desarrollo la CLI es la recomendada:

1. **Supabase CLI (recomendada para dev):** `supabase init` una vez, `supabase start` levanta el stack completo en Docker (Postgres, Auth, Storage, Studio local). Imprime URL y anon key locales → `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<anon key local>
   ```
2. **Docker Compose self-hosted** (`supabase/docker` con `.env`): pensado para *producción* autogestionada; innecesario para dev. Queda documentado como plan B si algún día se quiere salir del cloud.

### 3.4 Prod: Supabase Cloud free tier (verificado 2026-07-25 en supabase.com/pricing)

| Recurso | Límite free |
|---|---|
| Base de datos | 500 MB (shared CPU, 500 MB RAM) |
| Storage (archivos) | 1 GB |
| MAUs (usuarios activos/mes) | 50.000 |
| API requests | Ilimitadas |
| Realtime | 200 conexiones concurrentes, 2M mensajes/mes |
| Edge Functions | 500.000 invocaciones |
| Egress | 5 GB (+5 GB cacheado) |
| Proyectos activos | 2 |
| **Pausa por inactividad** | **El proyecto se pausa tras ~1 semana sin actividad** |

Para una app personal/pequeña sobra. Riesgos a tener presentes: la **pausa por inactividad** (mitigable: el uso normal la evita; o un ping semanal) y el techo de 1 GB de Storage para adjuntos (§4.1). Salto a Pro: desde $25/mes.

### 3.5 Diseño del sync offline-first

Principio: **IndexedDB sigue siendo la fuente de lectura de la UI** (la app abre instantánea y funciona sin red); Supabase es la réplica remota autoritativa entre dispositivos.

- `db.ts` no cambia su API pública (`getAllNotes`, `saveNote`, …) — sigue siendo la única puerta a IndexedDB.
- Nuevo módulo `src/lib/sync.ts`:
  - **Cola de salida:** cada mutación local se escribe en IndexedDB y se anota en un store `pending_ops` (nuevo object store en `notes-app-db`). Con conexión, la cola se drena con `upsert` a Supabase.
  - **Pull:** al iniciar sesión / recuperar conexión: `select * from notes where updated_at > last_sync` y merge en IndexedDB.
  - **Conflictos:** last-write-wins por `updated_at` (ya existe en `Note`). Suficiente para un solo usuario en varios dispositivos; `// ponytail: LWW, CRDT solo si aparece edición concurrente real`.
  - **Borrados:** soft delete (`deleted_at`) para que el pull pueda propagar eliminaciones.
  - **IDs:** `crypto.randomUUID()` generado en el cliente (funciona offline, sin coordinación con el server).
- `store.ts`: tras cada mutación llama a `sync.enqueue()`; escucha `online/offline` para drenar la cola. La UI no espera a la red.
- **Realtime (opcional, fase 2 del sync):** suscripción a `postgres_changes` sobre `notes` para propagar cambios entre dispositivos abiertos en vivo. Requiere policy de SELECT (ya cubierta por RLS). Sin Realtime, el pull al ganar foco/conexión ya da una experiencia correcta.
- **Auth:** `supabase.auth.signInWithPassword` / `signInWithOAuth` + `onAuthStateChange` para mantener la sesión en el store. Estado "sin sesión" = modo actual puro (solo local), de modo que la app sigue siendo usable sin cuenta.

Dependencia nueva: `@supabase/supabase-js`. Archivos nuevos: `src/lib/supabase.ts` (cliente único, mismo patrón que `markdown.ts`), `src/lib/sync.ts`, `supabase/` (migraciones + config CLI).

---

## 4. Propuestas por feature

### 4.1 Adjuntos en notas (imágenes, pdf, md, txt)

- **Remoto:** Supabase Storage, bucket **privado** (los buckets son privados por defecto; todo pasa por RLS sobre `storage.objects`). Convención de path: `{user_id}/{note_id}/{filename}` con policy que compara la primera carpeta con `auth.uid()`. Lectura vía `createSignedUrl(path, 3600)` (URLs firmadas con expiración) — apto para `<img>` y links de descarga.
- **Local/offline:** IndexedDB almacena `Blob` nativamente → nuevo object store `attachments` (`{ id, noteId, name, mimeType, blob, updatedAt }`). El sync sube blobs pendientes con `upload()` cuando hay red.
- **Modelo:** tabla `attachments (id, note_id, user_id, name, mime_type, size, created_at)` + RLS idéntica a `notes`. En el markdown, el adjunto se referencia como `![nombre](attachment://id)` y `renderMarkdown()` resuelve `attachment://` a object-URL local o signed URL.
- **Límite a vigilar:** 1 GB total en free tier → imponer tamaño máximo por archivo (p. ej. 5 MB) en la UI.
- Esfuerzo: medio-alto (es la feature más grande; depende de §3).

### 4.2 Enlaces entre notas compatibles con Obsidian

- **Sintaxis** (formato Obsidian): `[[Título de nota]]`, alias `[[Título|texto visible]]`, heading `[[Título#Sección]]`. Obsidian resuelve por *linkpath* (título/basename) con subpath opcional `#heading` — mismo modelo a replicar: resolución **por título** contra las notas existentes.
- **Parser:** plugin inline de markdown-it registrado sobre la instancia única `md` de `markdown.ts`:
  ```ts
  md.inline.ruler.after('link', 'wikilink', wikilinkRule);
  ```
  La regla detecta `[[...]]`, hace split de `|` (alias) y `#` (subpath), y emite un token que renderiza `<a class="wikilink" data-target="...">`. Un click handler en el preview navega a la nota (o ofrece crearla si no existe, como Obsidian).
- **Backlinks:** función pura `extractWikilinks(body): string[]` (regex sobre el markdown, sin parsear HTML) + índice invertido en memoria derivado en el store (`Map<noteTitle, noteIds[]>`). Panel "Notas que enlazan aquí" en el editor.
- Sin dependencias nuevas. No depende de Supabase (los links viajan dentro del `body`). Esfuerzo: bajo-medio.

### 4.3 Magic commands con sugerencia dinámica

- **Base técnica:** `@codemirror/autocomplete` — mismo ecosistema CodeMirror 6 ya instalado, cero dependencias de UI nuevas. Se registra un `CompletionSource` propio vía `autocompletion({ override: [...] })` en `NoteEditor.tsx`.
- **Mención de notas (`[[`):** source que hace `ctx.matchBefore(/\[\[[^\]]*$/)`; opciones = títulos de notas desde el store (filtrables con Fuse.js reutilizando `search.ts`); `apply` inserta `[[Título]]` completo. Sinergia directa con §4.2.
- **Slash commands (`/`):** source con `ctx.matchBefore(/^\/\w*$/)` (solo a inicio de línea); opciones estáticas tipo `/todo`, `/table`, `/date`, `/link` usando `snippetCompletion()` (placeholders navegables con Tab, soporte nativo del paquete).
- El popup de autocomplete se estila con los tokens CSS del tema (clases `.cm-tooltip-autocomplete`), consistente con dark mode.
- No depende de Supabase. Esfuerzo: bajo-medio.

### 4.4 Colores de nota (categorización visual)

- `types.ts`: `color?: NoteColor` con unión cerrada `'red' | 'amber' | 'green' | 'blue' | 'purple' | ...` (paleta fija, no color libre: consistencia en dark mode).
- Tokens: reutilizar el sistema existente — `--note-red`, `--note-amber`, … definidos en `:root` y `.dark` en `globals.css` (misma técnica que `--surface-*`).
- UI: swatch en el `DropdownMenu` de `NoteCard` (§2.4) que setea el color; `NoteCard` pinta borde/fondo con la variable. Filtro por color en la home reutilizando el estado del store.
- Persistencia: campo `color` ya previsto en el esquema SQL (§3.2); en IndexedDB no requiere migración (idb es schemaless a nivel de valor).
- Sin dependencias nuevas. No depende de Supabase. Esfuerzo: bajo.

### 4.5 Tags flexibles (`#tag`)

- **Sintaxis:** `#tag` inline en el body (estilo Obsidian), con soporte `#proyecto/subtema` si se quiere jerarquía después.
- **Extracción:** función pura `extractTags(body): string[]` (regex `/(^|\s)#([\p{L}\p{N}_/-]+)/gu`) que corre en `saveNote`/store y materializa `tags: string[]` en la nota. Materializar (vs derivar al vuelo) permite buscar, filtrar y sincronizar (`tags text[]` en SQL, §3.2).
- **Render:** plugin inline de markdown-it (misma infraestructura que wikilinks, §4.2) que envuelve `#tag` en `<a class="tag">` clickeable → filtra por ese tag.
- **Búsqueda:** Fuse.js soporta arrays como key con peso propio:
  ```ts
  keys: [
    { name: 'title', weight: 0.5 },
    { name: 'tags',  weight: 0.35 },
    { name: 'body',  weight: 0.3 },
  ]
  ```
  (ajustar pesos en `search.ts`; hoy title 0.5 / body 0.3).
- **Agrupación:** selector de tags en la home (chips con conteo) derivado del store; combinable con filtro por color.
- Sin dependencias nuevas. No depende de Supabase. Esfuerzo: bajo-medio.

---

## 5. Roadmap propuesto

Criterio: primero lo que no depende de red ni de cuentas; Supabase al final de la cadena porque los demás bloques le definen el esquema.

| Fase | Contenido | Depende de |
|---|---|---|
| 1 | shadcn/ui init + convergencia de tokens + Button/Card/Dialog (§2) | — |
| 2 | SearchModal → Command palette; settings con Select/Switch (§2.4) | 1 |
| 3 | Tags (§4.5) + colores de nota (§4.4) | 1 (DropdownMenu) |
| 4 | Wikilinks + backlinks (§4.2) y magic commands (§4.3) | — (paralelo a 3) |
| 5 | Supabase: auth + tabla `notes` + sync offline-first (§3) | esquema estable tras 3-4 |
| 6 | Adjuntos con Storage (§4.1); Realtime opcional | 5 |

Las fases 1–4 son 100% locales: se pueden completar y shippear sin tocar Supabase.

---

## 6. Resumen de dependencias nuevas

| Fase | Paquetes |
|---|---|
| UI | `radix-ui`/`@radix-ui/react-*` (vía shadcn CLI), `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react` (opc.) |
| Supabase | `@supabase/supabase-js`; Supabase CLI como dev tool |
| Features 4.2–4.5 | Ninguno (markdown-it + CodeMirror + Fuse.js ya instalados) |
