<p align="center"><img src="docs/assets/logo.png" alt="MinguitoD" width="420"></p>

[![CI](https://github.com/lucianodlf/minguitod/actions/workflows/ci.yml/badge.svg)](https://github.com/lucianodlf/minguitod/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/node-v22.13.0-brightgreen?logo=nodedotjs)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

Notas rápidas en Markdown con la agilidad de Google Keep: capturar, fijar, colorear, archivar y tildar checklists, más lo que a Keep le falta: Markdown real, enlaces entre notas compatibles con Obsidian, etiquetas `#inline` y export a archivos `.md`. Local-first (IndexedDB), funciona offline y se instala como app.

El nombre y la identidad homenajean a **Minguito Tinguitella**, el personaje de Juan Carlos Altavista que llevaba papelitos anotados en los bolsillos: cada nota es un papelito. Sistema de diseño en [`DESIGN.md`](./DESIGN.md).

Demo en <https://minguitod-demo.lucianodlf.com.ar>, servida desde AWS (S3 + CloudFront) con la infraestructura de [`infra/`](./infra) y la guía de [`docs/deploy-aws.md`](./docs/deploy-aws.md).

---

## Características

- **Captura rápida** inline ("Anotá un papelito…") que guarda al salir, como Keep; atajo `c`.
- **Papelitos de colores**: servilleta, boleto, manteca, madera, mate, celeste, lila y tiza; filtro por color.
- **Checklists** `- [ ]` que se tildan desde la tarjeta o la vista previa, con progreso `2/3`.
- **Etiquetas** `#tag` y `#proyecto/subtema` en el texto; barra lateral con conteos y filtro.
- **Enlaces entre notas** `[[Título]]`, `[[Título|alias]]`, con **backlinks** ("Enlazada desde") y creación de la nota si no existe.
- **Autocompletado** en el editor: `[[` sugiere notas, `#` etiquetas y `/` comandos (checklist, tabla, código, fecha, plantillas de reunión, diario y compras).
- **Fijar, archivar, papelera** (restaurable, se vacía sola a los 7 días) con **Deshacer** en cada acción.
- **Búsqueda fuzzy** (Fuse.js: título, etiquetas y contenido) con `/` o `Ctrl+K`.
- **Export/Import**: ZIP de Markdown con frontmatter (Obsidian), respaldo JSON; importa `.json`, `.md` y `.zip` con merge por fecha.
- **PWA offline**, tema claro "papel de diario" y oscuro "foto de noche", grilla masonry o lista.

## Stack

| Capa | Tecnología |
|---|---|
| Runtime | Node.js v22.13.0 + **pnpm** |
| Framework | Next.js 16 (export estático) + React 19 + TypeScript 5.9 |
| Estado | Zustand v5 |
| Markdown | markdown-it 14 con plugins propios (checklists, `#tags`, `[[wikilinks]]`) |
| Búsqueda | Fuse.js 7 (title 0.5, tags 0.35, body 0.3) |
| Persistencia | IndexedDB via `idb` |
| Editor | CodeMirror 6 + `@codemirror/autocomplete` |
| UI | Tailwind CSS 4 + shadcn/ui (Radix) + sonner; fuentes Fraunces, Figtree y JetBrains Mono (Fontsource) |
| Tests | Jest 29 + Testing Library |
| Infra | AWS CDK v2 (S3, CloudFront, ACM, Budgets, IAM OIDC) |

## Arquitectura

![Arquitectura de MinguitoD: GitHub Actions despliega por OIDC a S3 + CloudFront; la app corre en el navegador con IndexedDB](docs/arquitectura/arquitectura.png)

Fuente editable: [`docs/arquitectura/index.html`](./docs/arquitectura/index.html).

## Inicio rápido

```bash
git clone https://github.com/lucianodlf/minguitod.git
cd minguitod
pnpm install
pnpm dev
```

La app queda en <http://localhost:3000>. `pnpm build` genera el sitio estático en `out/`.

Para correr y probar la app no hace falta nada más. Solo si vas a hacer commits con tu clon: los IDs de AWS del repo son marcadores (por ejemplo `<AWS_ACCOUNT_ID>`) y un filtro de git opcional (`scripts/anon-filter.sh`) los reemplaza por tus valores al leer los archivos y los vuelve a anonimizar al commitear. Los valores van en `.env.anonymize` (ignorado por git); los pasos de activación están en el encabezado del script. Con el filtro activado y sin ese archivo, `git add` falla a propósito.

## Comandos

```bash
pnpm dev          # Servidor de desarrollo
pnpm build        # Export estático en out/
pnpm typecheck    # Verificar tipos
pnpm lint         # ESLint
pnpm test         # Jest
```

Infra (`cd infra`): `pnpm test`, `pnpm synth`. Deploy: [`docs/deploy-aws.md`](./docs/deploy-aws.md).

## Releases y deploy

Commits convencionales (`feat:`, `fix:`, ...) a `main` hacen que [release-please](https://github.com/googleapis/release-please) mantenga un PR de release; al mergearlo se crea el tag `vX.Y.Z`, la GitHub Release y el `CHANGELOG.md`, y el mismo run publica el sitio en S3 + CloudFront por OIDC. Redeploy o rollback a mano: `gh workflow run deploy.yml -f tag=vX.Y.Z`. Flujo completo, variables y verificación: [`docs/releases.md`](./docs/releases.md); infra y configuración inicial: [`docs/deploy-aws.md`](./docs/deploy-aws.md).

## Atajos

| Atajo | Acción |
|---|---|
| `c` | Nota nueva (captura rápida) |
| `n` | Nota nueva en el editor completo |
| `/` o `Ctrl+K` | Buscar |
| `?` | Ver atajos |
| `Ctrl+P` | Editor: vista previa |
| `Ctrl+Enter` / `Esc` | Editor: guardar y cerrar |
| `[[`, `#`, `/` | Editor: enlazar nota, etiqueta, comandos |

## Estructura

```
src/
├── app/                 # page (notas), settings, layout, manifest, globals.css (tokens "Papelitos")
├── components/          # NoteCard, NoteEditor, QuickCapture, Sidebar, SearchModal, Isotipo…
│   ├── editor/          # autocompletado de CodeMirror
│   └── ui/              # shadcn/ui
└── lib/                 # types, db, store, notes, tags, links, tasks, merge, transfer, search, markdown
infra/                   # AWS CDK (stack MinguitodSite) + scripts de deploy
docs/                    # ROADMAP, releases, deploy-aws, backend-aws, assets
DESIGN.md · PRODUCT.md   # sistema de diseño y producto
```

## Roadmap

Ver [`docs/ROADMAP.md`](./docs/ROADMAP.md). Próximo: Content-Security-Policy de la demo, sync entre dispositivos ([`docs/backend-aws.md`](./docs/backend-aws.md)) e integración con Obsidian.

## Licencia

MIT — ver [LICENSE](./LICENSE).
