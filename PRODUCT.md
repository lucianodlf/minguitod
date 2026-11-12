# Product

<!-- impeccable:product-schema 1 -->

> Escrito el 2026-11-04 a partir del pedido del usuario ("actuá con total autonomía") y de la documentación del repo. Los puntos marcados *(inferido)* no fueron confirmados en una entrevista.

## Platform

web (PWA instalable, mobile y desktop)

## Users
- Principal: el autor (Luciano), desarrollador, que toma notas rápidas varias veces por día en el navegador y quiere escribirlas en Markdown sin fricción.
- Secundario: otras personas que usen la demo pública *(inferido de "uso personal, quizás de otras personas")*.
- Situación: capturar una idea en segundos, encontrarla después con búsqueda fuzzy, ordenar con colores, etiquetas y fijadas. Uso en escritorio con teclado y en el teléfono.

## Product Purpose
MinguitoD toma la agilidad de Google Keep (capturar, fijar, colorear, archivar, checklists) y le suma lo que a Keep le falta: Markdown real, enlaces entre notas compatibles con Obsidian, export a archivos `.md` y atajos de teclado. Es local-first: las notas viven en el navegador (IndexedDB) y la app funciona offline. Éxito: abrir, anotar y cerrar en menos de cinco segundos, y que nada se pierda.

## Positioning
Los papelitos de Minguito: notas cortas que se guardan en el bolsillo, se sacan cuando hacen falta y, a diferencia de Keep, se escriben en Markdown portable que se puede llevar a Obsidian.

## Constraints
- 100 % client-side; sin backend por ahora. El sync futuro (AWS Lambda + DynamoDB + Cognito, todo Always Free) está diferido y es "a confirmar".
- Deploy estático (S3 + CloudFront) planificado en `.agents/working-progress/items/006-*`.
- Sin adjuntos (imágenes, video, voz) por decisión del usuario.
- markdown-it con `html: false`; acceso a IndexedDB solo en `src/lib/db.ts`; mutaciones solo en `src/lib/store.ts`.
- Idioma de la interfaz: español rioplatense.

## Brand commitments
- Nombre: MinguitoD (la "D" final viene de NotesMD / Markdown).
- Inspiración confirmada por el usuario: Minguito Tinguitella (Juan Carlos Altavista) — bombín negro, bufanda y pantuflas a cuadros, papelitos anotados en los bolsillos, fotografía en blanco y negro de los 70/80, cartel fileteado "Santa Milonguita", globos de diálogo de "Polémica en el bar".
- No usar fotos ni el rostro del personaje ni del actor: la referencia es de mundo y materiales, no de imagen.

## Accessibility
- Contraste WCAG AA en claro y oscuro; todo operable con teclado; respeta `prefers-reduced-motion`.
