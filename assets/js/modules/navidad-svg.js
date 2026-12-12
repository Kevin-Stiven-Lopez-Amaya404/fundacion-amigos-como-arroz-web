// Dibujos propios de la temporada de Navidad (SVG en línea, decorativos). Cadenas fijas: nunca llevan datos externos.
// Las partes que se animan llevan clase: .xmas-renos, .xmas-patas, .xmas-trineo, .xmas-tapa y .xmas-badajo.
const abre = (viewBox) => `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">`;

const CAFE = "#8a5a3b";
const CAFE_CLARO = "#c49a6c";
const CUERNO = "#d9b98a";
const ROJO = "#b3203b";
const ORO = "#d4a64a";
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

  // Cabeza de reno que asoma (de frente).
  reno: `${abre("0 0 80 90")}
    <path d="M28 30 L20 10 M24 20 L12 16 M22 14 L24 4 M52 30 L60 10 M56 20 L68 16 M58 14 L56 4" fill="none" stroke="${CUERNO}" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="17" cy="38" rx="9" ry="4.5" fill="${CAFE}" transform="rotate(-25 17 38)"/>
    <ellipse cx="63" cy="38" rx="9" ry="4.5" fill="${CAFE}" transform="rotate(25 63 38)"/>
    <path d="M22 40 Q22 26 40 26 Q58 26 58 40 L58 60 Q58 84 40 84 Q22 84 22 60 Z" fill="${CAFE}"/>
    <ellipse cx="40" cy="68" rx="13" ry="11" fill="${CAFE_CLARO}"/>
    <circle cx="32" cy="46" r="3.4" fill="#1d1d1d"/><circle cx="48" cy="46" r="3.4" fill="#1d1d1d"/>
    <circle cx="33" cy="45" r="1.1" fill="#fff"/><circle cx="49" cy="45" r="1.1" fill="#fff"/>
    <circle cx="40" cy="62" r="6" fill="#e0245e"/><circle cx="38" cy="60" r="1.8" fill="#fff" opacity=".6"/>
    <path d="M35 74 Q40 78 45 74" fill="none" stroke="#3b2a1f" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`,

  // Caja de regalo con tapa y moño (la tapa se puede levantar).
  regalo: `${abre("0 0 40 44")}
    <rect x="5" y="20" width="30" height="22" rx="2" fill="${ROJO}"/>
    <rect x="17.5" y="20" width="5" height="22" fill="${ORO}"/>
    <g class="xmas-tapa">
      <rect x="3" y="13" width="34" height="8" rx="2" fill="#c8324e"/>
      <rect x="17.5" y="13" width="5" height="8" fill="${ORO}"/>
      <path d="M20 13 Q10 2 8 9 Q8 14 20 13 Z M20 13 Q30 2 32 9 Q32 14 20 13 Z" fill="${ORO}"/>
    </g>
  </svg>`,

  // Esfera para colgar: el color de la bola sale de currentColor.
  esfera: `${abre("0 0 40 92")}
    <path d="M20 0 L20 40" stroke="${CUERNO}" stroke-width="1.2"/>
    <rect x="14" y="38" width="12" height="7" rx="1.5" fill="${ORO}"/>
    <circle cx="20" cy="66" r="18" fill="currentColor"/>
    <path d="M4 62 Q20 72 36 62" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>
    <circle cx="13" cy="58" r="4.5" fill="#fff" opacity=".35"/>
  </svg>`,

  // Gorro navideño.
  gorro: `${abre("0 0 32 28")}
    <path d="M4 22 Q8 6 20 4 Q28 4 29 14 L25 13 Q22 9 18 12 Q15 16 26 22 Z" fill="${ROJO}"/>
    <rect x="2" y="20" width="26" height="6" rx="3" fill="#fff"/>
    <circle cx="27" cy="14" r="3.5" fill="#fff"/>
  </svg>`,

  // Campana dorada con moño; el badajo se balancea.
  campana: `${abre("0 0 32 36")}
    <path d="M10 4 Q16 9 22 4 Q20 10 16 8 Q12 10 10 4 Z" fill="${ROJO}"/>
    <g class="xmas-badajo"><circle cx="16" cy="31" r="3.2" fill="#a8791f"/></g>
    <path d="M16 7 Q26 7 26 20 L28 28 L4 28 L6 20 Q6 7 16 7 Z" fill="${ORO}"/>
    <path d="M10 13 Q12 10 15 10" fill="none" stroke="#fff" stroke-width="1.6" opacity=".6"/>
  </svg>`,

  // Estrella de cinco puntas.
  estrella: `${abre("0 0 24 24")}
    <path d="M12 1.5 L14.9 8.6 L22.5 9.2 L16.7 14.1 L18.5 21.6 L12 17.6 L5.5 21.6 L7.3 14.1 L1.5 9.2 L9.1 8.6 Z" fill="${ORO}"/>
  </svg>`
};

// Sin espacios entre etiquetas: así los dibujos no suman texto (ni espacios) a las etiquetas donde se insertan.
export const SVG = Object.fromEntries(Object.entries(DIBUJOS).map(([nombre, svg]) => [nombre, svg.replace(/>\s+</g, "><").trim()]));
