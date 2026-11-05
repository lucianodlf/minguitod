# DESIGN — Sistema "Papelitos"

Design system de MinguitoD. Fuente de verdad de las decisiones visuales; los tokens viven en `src/app/globals.css` y este documento explica por qué existen. Producto y restricciones en `PRODUCT.md`.

## Mundo

Minguito Tinguitella llevaba papelitos anotados en los bolsillos. La app es ese bolsillo: notas cortas sobre papel de diario, escritas con tinta, con la marca roja de los carteles de "Polémica en el bar" y la bufanda a cuadros como firma. La referencia es fotografía en blanco y negro de los 70/80: casi todo es papel y tinta; el color aparece solo donde significa algo (el color de un papelito, una etiqueta, un enlace, el foco).

- Modo: **Operate** (herramienta de uso diario). La marca vive en detalles precisos, no en decoración.
- Claro = "papel de diario" (uso diurno, la mayoría de las capturas). Oscuro = "foto de noche": carbón cálido, nunca negro azulado.

## Color

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--background` | `#f2ece0` papel de diario | `#15130f` carbón | Fondo de la app |
| `--card` | `#fffdf8` servilleta | `#1f1c17` | Papelito sin color, diálogos |
| `--foreground` | `#1f1b16` tinta | `#ece4d4` | Texto principal |
| `--muted-foreground` | `#665a4e` sepia | `#ab9f8d` | Texto secundario (≥4.5:1 sobre todos los papelitos) |
| `--primary` | tinta | papel | Acción principal (botones "Nueva nota", "Guardar") |
| `--brand` | `#b02a20` rojo cartel | `#f08376` | Marca, foco, enlaces, wikilinks, etiquetas, ítem activo |
| `--border` | `#dccfb9` | `#36302a` | Bordes de 1px |
| `--destructive` | `#a3221a` | `#f0705f` | Borrar para siempre (siempre con confirmación) |

**Papelitos** (colores de nota, `--note-*`). Son papeles, no colores de UI: tonos apagados con nombre propio.

| Nombre | Claro | Oscuro | Referencia |
|---|---|---|---|
| `servilleta` (default) | `#fffdf8` | `#1f1c17` | Servilleta de bar |
| `boleto` | `#f7d9d0` | `#3a2420` | Boleto de colectivo |
| `manteca` | `#f6e8b6` | `#38301d` | Papel manteca |
| `madera` | `#ecdab9` | `#3a2d1f` | Papel madera / kraft |
| `mate` | `#dde5c3` | `#262f1e` | Yerba |
| `celeste` | `#d4e4ef` | `#1d2a34` | Cielo porteño |
| `lila` | `#e5d9ec` | `#2c2434` | Jacarandá |
| `tiza` | `#e3e0da` | `#2a2926` | Pizarrón del bar |

Reglas: el texto sobre un papelito siempre es `--foreground` / `--muted-foreground` (verificado ≥4.5:1 en los 16 casos). El rojo de marca nunca rellena superficies grandes; es tinta, no fondo.

## Tipografía

Self-hosted con Fontsource (sin red en el build).

- **Fraunces Variable** (display, `--font-display`): títulos de nota, wordmark, encabezados de sección. Serif con contraste suave que evoca títulos de diario y carteles de época. Peso 600-700, `opsz` automático.
- **Figtree Variable** (UI y cuerpo, `--font-sans`): todo lo operativo: botones, labels, menús, cuerpo de nota en tarjeta.
- **JetBrains Mono Variable** (`--font-mono`): solo editor Markdown y código. Nunca como disfraz "técnico".

Escala fija en rem, ratio ~1.2: 0.75 / 0.875 / 1 / 1.125 / 1.35 / 1.6. Tracking de display: -0.02em.

## Forma y profundidad

- Radio: `--radius: 0.75rem` (tarjetas 12px, controles 8px). Pills solo para chips de etiqueta.
- Elevación declarada una vez: las tarjetas usan borde de 1px en reposo y sombra suave con offset al hover (`0 6px 18px -8px`), nunca las dos a la vez.
- Papelito fijado: un trozo de **cinta** translúcida en el borde superior (pseudo-elemento), en lugar de un ícono suelto.

## Firma: la bufanda

Franja a cuadros de 6px bajo el header (`.bufanda`), construida con dos gradientes en la paleta tinta / rojo / ocre / papel. Es la única textura del sistema y aparece solo ahí y en el isotipo grande. No se usa como fondo de superficies.

## Neón (solo de noche)

Regla: **el papel no brilla, los carteles sí.** En oscuro ("foto de noche") el bar tiene un cartel de neón tipo "Santa Milonguita"; en claro la luz está apagada y los tokens de brillo valen `none`.

- Tokens: `--neon` (`#ff7a66`), `--neon-glow` (tubo: 1px + 7px + 20px) y `--neon-glow-soft` (reflejo). Definidos en `.dark`; en `:root` son `none`.
- Dónde: la "D" del wordmark (`.wordmark-d`), el globo del estado vacío (`.globo-cartel`), el ítem activo de la navegación (`.nav-active-tube`, un tubo de 2,5px a la izquierda), el reflejo en el buscador al pasar y el anillo de foco de teclado.
- Nunca: papelitos, cuerpo de texto, etiquetas, enlaces, la bufanda (es lana: de noche baja a `--wool: #8f2a22`), ni loops o pulsos.
- Encendido: la "D" parpadea como un tubo que arranca una sola vez por sesión (`sessionStorage`), 900ms con `steps`; sin animación con `prefers-reduced-motion`.
- De día, la "D" es tinta impresa con un corrimiento de registro ocre de 0,7px.

## Isotipo

Bombín negro (tinta) visto de frente, con un papelito blanco metido en la cinta y una marca roja `#` sobre el papelito: el sombrero es Minguito, el papelito es la nota, el `#` es Markdown. Funciona a 16px (silueta del bombín + punto rojo). De noche el azulejo pasa a carbón (`--iso-tile`) y el bombín se contornea en papel (`--iso-stroke`) para no dejar un cuadrado claro en el header. Archivos: `src/app/icon.svg`, `src/app/apple-icon.png`, `public/icons/*`, `docs/assets/logo.svg` (con wordmark).

## Movimiento

150-200 ms, `cubic-bezier(0.16, 1, 0.3, 1)`. El papelito se inclina 0.4° al hover, como un papel sostenido con la mano.

Momento con autor: un papelito recién anotado **cae sobre la mesa** (`data-fresh`, 460ms: baja 14px, gira -2,2° y se acomoda). Solo al crear o duplicar, nunca al cargar la lista. Con `prefers-reduced-motion` no hay inclinación ni caída: solo un fundido de 200ms.

Recompensas puntuales (no se repiten al recargar si no cambió el estado):
- **Sello "¡Listo!"**: cuando una checklist queda completa, la tarjeta recibe un sello de goma rojo (Fraunces 800, borde doble, -8°, `multiply`) que cae con un golpe de 220ms. De noche es un cartel de neón tenue.
- **Tinta fresca** (solo de día): el título de un papelito recién anotado tiene la tinta corrida y se seca en 1,1s. Es el par diurno del encendido del neón: de día se imprime, de noche se enciende.

## Voz

Español rioplatense, claro y directo. Los controles nombran su acción ("Archivar", "Mandar a la papelera"). Un único guiño al personaje, en el estado vacío, dentro de un globo de diálogo como los de "Polémica en el bar".

## Superficies del editor y controles

- El editor escribe sobre el papelito: CodeMirror es transparente y hereda `--note-*`; las `#etiquetas` se resaltan en rojo igual que en la vista previa.
- Checkboxes propios (borde de tinta, relleno de tinta con tilde de papel), sin el control nativo blanco.
- Toasts: globo de diálogo en tinta con cola abajo a la izquierda (solo el toast del frente).
- Táctil (`pointer: coarse`): destinos de 44px; las tarjetas muestran solo color y un menú (fijar, archivar, duplicar, copiar, papelera).

## Componentes

shadcn/ui (Radix) como base, restilizados por tokens. No se reinventan controles: menús, popovers, diálogos y tooltips son los de Radix.
