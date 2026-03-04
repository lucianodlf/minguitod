# Tests — NotesMD

## Stack

- **Jest** — test runner
- **jest-environment-jsdom** — DOM simulation
- **@testing-library/react** — React component testing
- **@testing-library/user-event** — user interaction simulation
- **@testing-library/jest-dom** — custom matchers (`toBeInTheDocument`, etc.)
- **next/jest** — Next.js transform + path aliases automáticos

## Comandos

```bash
pnpm test              # Ejecutar todos los tests
pnpm test:watch        # Watch mode
pnpm test:coverage     # Con reporte de cobertura
```

## Estructura

```
__tests__/
├── lib/
│   ├── search.test.ts     # Tests de searchNotes() con Fuse.js
│   ├── markdown.test.ts   # Tests de renderMarkdown() y generateNotePreview()
│   └── types.test.ts      # Tests de tipos y DEFAULT_SETTINGS
└── README.md
```

## Convenciones

- Usar `describe` para agrupar por módulo/función
- Nombres de tests en inglés, descriptivos
- Un `expect` por concepto (evitar tests que verifican múltiples comportamientos)
- Mockear dependencias externas (IndexedDB, CodeMirror) en tests de componentes
