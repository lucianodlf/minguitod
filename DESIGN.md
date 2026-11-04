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

## Isotipo

Bombín negro (tinta) visto de frente, con un papelito blanco metido en la cinta y una marca roja `#` sobre el papelito: el sombrero es Minguito, el papelito es la nota, el `#` es Markdown. Funciona a 16px (silueta del bombín + punto rojo). Archivos: `src/app/icon.svg`, `src/app/apple-icon.png`, `public/icons/*`, `docs/assets/logo.svg` (con wordmark).

## Movimiento

150-200 ms, `cubic-bezier(0.16, 1, 0.3, 1)`. Un solo momento con autor: el papelito se inclina 0.4° al hover, como un papel sostenido con la mano. Con `prefers-reduced-motion` no hay inclinación ni transiciones de transform.

## Voz

Español rioplatense, claro y directo. Los controles nombran su acción ("Archivar", "Mandar a la papelera"). Un único guiño al personaje, en el estado vacío, dentro de un globo de diálogo como los de "Polémica en el bar".

## Componentes

shadcn/ui (Radix) como base, restilizados por tokens. No se reinventan controles: menús, popovers, diálogos y tooltips son los de Radix.
