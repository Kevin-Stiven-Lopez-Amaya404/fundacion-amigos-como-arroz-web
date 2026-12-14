// Dibujos propios de la temporada de Navidad (SVG en línea, decorativos). Cadenas fijas: nunca llevan datos externos.
// Las partes que se animan llevan clase: .xmas-renos, .xmas-patas, .xmas-trineo, .xmas-tapa, .xmas-badajo, .xmas-luz,
// .xmas-punta, .xmas-llama, .xmas-cristal, .xmas-destello y .xmas-saludo.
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
  </svg>`,

  // Árbol de Navidad con esferas y estrella; las luces (.xmas-luz) titilan.
  pino: `${abre("0 0 120 160")}
    <rect x="52" y="134" width="16" height="20" rx="2" fill="${CAFE}"/>
    <path d="M60 22 L100 74 L82 74 L112 116 L88 116 L116 142 L4 142 L32 116 L8 116 L38 74 L20 74 Z" fill="${VERDE}"/>
    <path d="M60 22 L100 74 L82 74 L112 116 L88 116 L116 142 L60 142 Z" fill="#256544"/>
    <path d="M30 82 Q60 96 92 78 M22 122 Q60 138 100 118" fill="none" stroke="${ORO}" stroke-width="2.4" stroke-linecap="round"/>
    <g class="xmas-luz"><circle cx="44" cy="66" r="4.5" fill="${ROJO}"/><circle cx="76" cy="98" r="4.5" fill="${ROJO}"/><circle cx="40" cy="132" r="4.5" fill="${ROJO}"/></g>
    <g class="xmas-luz"><circle cx="70" cy="58" r="4" fill="#f6c21c"/><circle cx="34" cy="104" r="4" fill="#f6c21c"/><circle cx="96" cy="134" r="4" fill="#f6c21c"/></g>
    <g class="xmas-luz"><circle cx="56" cy="86" r="4" fill="#e0245e"/><circle cx="62" cy="124" r="4" fill="#4aa3df"/><circle cx="86" cy="76" r="3.5" fill="#4aa3df"/></g>
    <g class="xmas-punta"><path d="M60 4 L64.6 15 L76 16 L67.4 23.4 L70 34.6 L60 28.6 L50 34.6 L52.6 23.4 L44 16 L55.4 15 Z" fill="#f6c21c"/></g>
  </svg>`,

  // Ramita de acebo: dos hojas y tres bayas.
  acebo: `${abre("0 0 60 40")}
    <path d="M30 22 Q22 10 6 12 Q10 16 8 20 Q14 20 14 25 Q20 22 22 28 Q26 22 30 22 Z" fill="${VERDE}"/>
    <path d="M30 22 Q38 10 54 12 Q50 16 52 20 Q46 20 46 25 Q40 22 38 28 Q34 22 30 22 Z" fill="#256544"/>
    <circle cx="26" cy="24" r="4" fill="${ROJO}"/><circle cx="34" cy="24" r="4" fill="${ROJO}"/><circle cx="30" cy="30" r="4" fill="#c8324e"/>
    <circle cx="25" cy="22.6" r="1.2" fill="#fff" opacity=".6"/>
  </svg>`,

  // Velita encendida (Día de las Velitas, 7 de diciembre): el color de la vela sale de currentColor; la llama (.xmas-llama) parpadea.
  vela: `${abre("0 0 24 64")}
    <g class="xmas-llama"><path d="M12 4 Q18 14 15 20 Q12 24 9 20 Q6 14 12 4 Z" fill="#f6c21c"/><path d="M12 11 Q15 16 13.5 19 Q12 21 10.5 19 Q9 16 12 11 Z" fill="#fff4c7"/></g>
    <path d="M12 21 L12 25" stroke="#3b2a1f" stroke-width="1.4"/>
    <rect x="6" y="25" width="12" height="36" rx="2" fill="currentColor"/>
    <path d="M8.5 29 L8.5 55" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>
    <rect x="3" y="59" width="18" height="4" rx="2" fill="${ORO}"/>
  </svg>`,

  // Copo de nieve de cristal, colgado de un hilo.
  copo: `${abre("0 0 40 90")}
    <path d="M20 0 L20 40" stroke="${CUERNO}" stroke-width="1.2"/>
    <g class="xmas-cristal" stroke="#7fa7cf" stroke-width="2.4" stroke-linecap="round" fill="none">
      <path d="M20 44 L20 84 M2.7 54 L37.3 74 M37.3 54 L2.7 74"/>
      <path d="M15 48 L20 52 L25 48 M15 80 L20 76 L25 80 M5 61 L11 60 L8 54 M35 67 L29 68 L32 74 M35 61 L29 60 L32 54 M5 67 L11 68 L8 74"/>
    </g>
  </svg>`,

  // Estrella de Belén: cuatro puntas largas y un brillo (.xmas-destello).
  belen: `${abre("0 0 60 60")}
    <g class="xmas-destello"><circle cx="30" cy="30" r="12" fill="#fff4c7" opacity=".35"/></g>
    <path d="M30 0 L34 26 L60 30 L34 34 L30 60 L26 34 L0 30 L26 26 Z" fill="#f6c21c"/>
    <path d="M30 14 L32 28 L46 30 L32 32 L30 46 L28 32 L14 30 L28 28 Z" fill="#fff4c7"/>
  </svg>`,

  // Muñeco de nieve con gorro y bufanda; el brazo derecho (.xmas-saludo) saluda.
  muneco: `${abre("0 0 100 130")}
    <path d="M28 70 L8 56 M14 60 L6 62" fill="none" stroke="${CAFE}" stroke-width="3" stroke-linecap="round"/>
    <g class="xmas-saludo"><path d="M72 70 L92 52 M86 57 L94 58" fill="none" stroke="${CAFE}" stroke-width="3" stroke-linecap="round"/></g>
    <ellipse cx="50" cy="104" rx="32" ry="24" fill="#fbfdff" stroke="#b9cde0" stroke-width="1.5"/>
    <circle cx="50" cy="66" r="23" fill="#f4f8fc" stroke="#b9cde0" stroke-width="1.5"/>
    <circle cx="50" cy="34" r="17" fill="#fbfdff" stroke="#b9cde0" stroke-width="1.5"/>
    <circle cx="50" cy="62" r="2.6" fill="#1d1d1d"/><circle cx="50" cy="74" r="2.6" fill="#1d1d1d"/><circle cx="50" cy="100" r="3" fill="#1d1d1d"/>
    <path d="M32 48 Q50 56 68 48 L68 54 Q50 62 32 54 Z" fill="${ROJO}"/>
    <path d="M60 52 L66 70 L58 70 L55 54 Z" fill="${ROJO}"/>
    <rect x="32" y="16" width="36" height="6" rx="2" fill="#1d1d1d"/><rect x="38" y="0" width="24" height="18" rx="2" fill="#1d1d1d"/>
    <rect x="38" y="12" width="24" height="4" fill="${ROJO}"/>
    <circle cx="44" cy="32" r="2.2" fill="#1d1d1d"/><circle cx="56" cy="32" r="2.2" fill="#1d1d1d"/>
    <path d="M50 37 L64 40 L50 41 Z" fill="#f08a24"/>
    <path d="M43 43 Q50 47 57 43" fill="none" stroke="#1d1d1d" stroke-width="1.6" stroke-linecap="round"/>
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
