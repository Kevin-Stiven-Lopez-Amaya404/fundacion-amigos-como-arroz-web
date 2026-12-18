// Dibujos propios de la temporada de Navidad (SVG en línea, decorativos). Cadenas fijas: nunca llevan datos externos.
// La tapa del regalo lleva la clase .xmas-tapa para poder levantarla.
const abre = (viewBox) => `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">`;

const ROJO = "#c81d52"; // rosa del botón Donar
const ORO = "#e9b01a"; // sol del logo, un tono más hondo para que se lea sobre claro
const VERDE = "#2f7a52";

const DIBUJOS = {
  // Caja de regalo con tapa y moño (la tapa se puede levantar).
  regalo: `${abre("0 0 40 44")}
    <rect x="5" y="20" width="30" height="22" rx="2" fill="${ROJO}"/>
    <rect x="17.5" y="20" width="5" height="22" fill="${ORO}"/>
    <g class="xmas-tapa">
      <rect x="3" y="13" width="34" height="8" rx="2" fill="#e0245e"/>
      <rect x="17.5" y="13" width="5" height="8" fill="${ORO}"/>
      <path d="M20 13 Q10 2 8 9 Q8 14 20 13 Z M20 13 Q30 2 32 9 Q32 14 20 13 Z" fill="${ORO}"/>
    </g>
  </svg>`,

  // Pinos nevados sobre una loma, para el borde del pie de página.
  pinos: `${abre("0 -6 240 76")}
    <path d="M0 70 Q24 56 70 58 Q130 50 180 58 Q222 60 240 70 Z" fill="#e7f1fb" stroke="#b9cde0" stroke-width="1.2"/>
    <path d="M40 8 L58 36 L50 36 L64 56 L16 56 L30 36 L22 36 Z" fill="${VERDE}"/>
    <path d="M40 8 L48 20 L44 22 L40 18 L36 22 L32 20 Z M28 38 L34 36 L40 40 L46 36 L52 38 L50 36 L30 36 Z" fill="#fff"/>
    <path d="M96 22 L110 44 L104 44 L114 60 L78 60 L88 44 L82 44 Z" fill="#256544"/>
    <path d="M96 22 L102 32 L96 30 L90 32 Z" fill="#fff"/>
    <path d="M190 0 L212 32 L202 32 L220 58 L160 58 L178 32 L168 32 Z" fill="${VERDE}"/>
    <path d="M190 0 L200 14 L194 16 L190 12 L186 16 L180 14 Z M176 34 L184 32 L190 36 L196 32 L204 34 L202 32 L178 32 Z" fill="#fff"/>
    <path d="M190 -4 L192 1 L197 1.5 L193 4.5 L194.5 9.5 L190 6.8 L185.5 9.5 L187 4.5 L183 1.5 L188 1 Z" fill="#f6c21c"/>
  </svg>`
};

// Sin espacios entre etiquetas: así los dibujos no suman texto (ni espacios) a las etiquetas donde se insertan.
export const SVG = Object.fromEntries(Object.entries(DIBUJOS).map(([nombre, svg]) => [nombre, svg.replace(/>\s+</g, "><").trim()]));
