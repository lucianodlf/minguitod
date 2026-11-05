// Isotipo de MinguitoD: bombín con un papelito anotado en la cinta (ver DESIGN.md › Isotipo).
// De noche (--iso-tile / --iso-stroke en globals.css) el azulejo es carbón y el bombín se contornea en papel.
interface IsotipoProps {
  className?: string;
  /** Sin el fondo de papel (para usar sobre superficies propias). */
  bare?: boolean;
}

export function Isotipo({ className, bare = false }: IsotipoProps) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true" focusable="false">
      {!bare && <rect width="512" height="512" rx="112" fill="var(--iso-tile, #f2ece0)" />}
      <g
        transform="translate(256 290) scale(1.1) rotate(-6) translate(-256 -290)"
        style={{ stroke: 'var(--iso-stroke, none)', strokeWidth: 9, strokeLinejoin: 'round' }}
      >
        <path d="M134 334 C134 186 184 128 256 128 C328 128 378 186 378 334 Z" fill="#1f1b16" />
        <path d="M178 214 C186 180 208 158 236 150" fill="none" stroke="#fffdf8" strokeOpacity=".3" strokeWidth="12" strokeLinecap="round" />
        <g transform="rotate(13 338 262)">
          <rect x="292" y="186" width="100" height="128" rx="6" fill="#fffdf8" stroke="#1f1b16" strokeWidth="8" />
          <g stroke="#b02a20" strokeWidth="14" strokeLinecap="round">
            <path d="M325 208 L318 264" />
            <path d="M358 208 L351 264" />
            <path d="M309 226 L368 226" />
            <path d="M306 250 L365 250" />
          </g>
        </g>
        <path d="M136 290 L376 290 L378 336 L134 336 Z" fill="#3b332b" />
        <path d="M136 290 L376 290" stroke="#f2ece0" strokeWidth="5" />
        <path d="M62 348 C62 314 116 330 256 330 C396 330 450 314 450 348 C450 382 374 404 256 404 C138 404 62 382 62 348 Z" fill="#1f1b16" />
      </g>
    </svg>
  );
}
