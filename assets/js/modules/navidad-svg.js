// Dibujos propios de la temporada de Navidad (SVG en línea, decorativos). Cadenas fijas: nunca llevan datos externos.
// Las partes que se animan llevan clase: .xmas-renos, .xmas-patas, .xmas-trineo y .xmas-tapa.
const abre = (viewBox) => `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">`;

const CAFE = "#8a5a3b";
const CAFE_CLARO = "#c49a6c";
const CUERNO = "#d9b98a";
const ROJO = "#c81d52"; // rosa del botón Donar
const ORO = "#e9b01a"; // sol del logo, un tono más hondo para que se lea sobre claro
const VERDE = "#2f7a52";

// Un reno de perfil, mirando a la derecha, en una caja de 64 × 70. La nariz roja solo en el que va adelante.
const renoDePerfil = (x, nariz) => `
  <g transform="translate(${x} 0)">
    <g class="xmas-patas" stroke="${CAFE}" stroke-width="3.2" stroke-linecap="round">
      <path d="M20 55 L12 66"/><path d="M25 56 L23 68"/><path d="M39 55 L47 64"/><path d="M43 55 L52 65"/>
    </g>
    <ellipse cx="31" cy="49" rx="18" ry="9" fill="${CAFE}"/>
    <circle cx="13" cy="45" r="3.5" fill="${CAFE_CLARO}"/>
    <path d="M42 45 L49 31 L55 33 L50 49 Z" fill="${CAFE}"/>
    <ellipse cx="55" cy="30" rx="8" ry="5.5" fill="${CAFE}" transform="rotate(12 55 30)"/>
    <ellipse cx="49" cy="25" rx="3" ry="1.6" fill="${CAFE_CLARO}" transform="rotate(-30 49 25)"/>
    <path d="M52 25 L48 14 M50 19 L44 17 M49 16 L51 9 M56 25 L57 13 M56.5 18 L61 14 M57 14 L55 8" fill="none" stroke="${CUERNO}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="56" cy="28" r="1.2" fill="#1d1d1d"/>
    <circle cx="63" cy="32" r="${nariz ? 3 : 2}" fill="${nariz ? "#e0245e" : "#3b2a1f"}"/>
    <path d="M24 44 Q31 40 40 44" fill="none" stroke="${ORO}" stroke-width="2"/>
  </g>`;

const DIBUJOS = {
  // Papá Noel en su trineo, con tres renos adelante. Vuela hacia la derecha.
  santa: `${abre("0 0 400 100")}
    <path d="M100 52 C150 50 190 48 340 46" fill="none" stroke="${ORO}" stroke-width="1.4" opacity=".85"/>
    <g class="xmas-renos">
      ${renoDePerfil(140, false)}
      ${renoDePerfil(215, false)}
      ${renoDePerfil(290, true)}
    </g>
    <g class="xmas-trineo">
      <path d="M22 40 Q10 30 24 22 Q40 16 46 34 Z" fill="${CAFE}"/>
      <circle cx="34" cy="20" r="6" fill="${VERDE}"/><rect x="28" y="24" width="12" height="10" rx="2" fill="${ORO}"/>
      <circle cx="64" cy="34" r="13" fill="${ROJO}"/>
      <circle cx="70" cy="22" r="7" fill="#f2c9a5"/>
      <path d="M63 24 Q70 38 78 24 Q75 33 70 34 Q65 33 63 24 Z" fill="#fff"/>
      <path d="M62 19 Q66 6 82 10 L76 18 Z" fill="${ROJO}"/>
      <rect x="61" y="16" width="17" height="4" rx="2" fill="#fff"/>
      <circle cx="83" cy="10" r="3" fill="#fff"/>
      <circle cx="72" cy="21" r=".9" fill="#1d1d1d"/>
      <path d="M18 40 L98 40 Q104 40 102 48 L96 62 Q94 66 88 66 L34 66 Q22 66 18 54 Z" fill="${ROJO}"/>
      <path d="M18 44 L100 44" stroke="${ORO}" stroke-width="2.5"/>
      <path d="M40 52 q6 -5 12 0 q6 5 12 0 q6 -5 12 0" fill="none" stroke="${ORO}" stroke-width="1.6"/>
      <path d="M10 74 L96 74 Q110 74 112 62" fill="none" stroke="${ORO}" stroke-width="3" stroke-linecap="round"/>
      <path d="M36 66 L32 74 M80 66 L84 74" stroke="${ORO}" stroke-width="2.4"/>
    </g>
  </svg>`,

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
