// Adornos de Navidad (HU29), pocos y en los colores del logo: luces en las fotos de portada, Papá Noel que cruza el
// inicio una vez, regalos en la campaña y pinos en el pie. La estrella de las etiquetas «■ Nombre» es solo CSS.
// Solo los crea temporada.js con <html data-season="navidad">. Todos son decorativos (aria-hidden, sin clics) y
// se animan con CSS (assets/css/seasonal/navidad.css): con «reducir movimiento» se ven quietos.
import { SVG } from "./navidad-svg.js";

const PRIMER_VUELO_MS = 1200; // después de que el inicio termina de aparecer

export function adorno(nombre, clase) {
  const span = document.createElement("span");
  span.className = `xmas-adorno ${clase}`;
  span.setAttribute("aria-hidden", "true");
  span.innerHTML = SVG[nombre]; // cadena fija de navidad-svg.js, nunca datos externos
  return span;
}

// Papá Noel cruza una sola vez la parte de arriba de la foto del inicio, por encima de las caras. Solo en pantallas
// grandes: en el celular la foto es angosta y el trineo pasaría sobre las personas. Al terminar el vuelo se retira.
function ponerSanta({ reduceMotion, isSmall }) {
  const fondo = document.querySelector(".hero > .pantalla-fondo");
  const ahorroDeDatos = Boolean(navigator.connection && navigator.connection.saveData);
  if (!fondo || ahorroDeDatos || isSmall.matches || reduceMotion.matches) return;

  const santa = adorno("santa", "xmas-santa");
  santa.addEventListener("animationend", (evento) => {
    if (evento.target === santa) santa.remove();
  });
  fondo.append(santa);
  window.setTimeout(() => santa.classList.add("xmas-santa--vuela"), PRIMER_VUELO_MS);
}

// Tira de luces en la parte de arriba de la foto del inicio y de las portadas internas.
const COLORES_LUCES = ["#e0245e", "#f6c21c", "#2f7a52", "#fff1c9"]; // rosa y sol del logo, pino y luz cálida
function colgarLuces(isSmall) {
  const cuantos = isSmall.matches ? 12 : 20;
  document.querySelectorAll(".hero > .pantalla-fondo, .pagina-portada > .pantalla-fondo, #sede-espinal > .pantalla-fondo").forEach((fondo) => {
    const luces = document.createElement("span");
    luces.className = "xmas-adorno xmas-luces";
    luces.setAttribute("aria-hidden", "true");
    for (let i = 0; i < cuantos; i += 1) {
      const bombillo = document.createElement("i");
      bombillo.style.setProperty("--i", String(i));
      bombillo.style.setProperty("--color", COLORES_LUCES[i % COLORES_LUCES.length]);
      luces.append(bombillo);
    }
    fondo.append(luces);
  });
}

// Campaña: tres regalos que se abren cuando la sección entra en pantalla, al pie de las esferas del dibujo de la
// campaña (una sola escena, lejos del texto y de los botones).
function decorarCampana() {
  const campana = document.querySelector("#navidad");
  if (!campana) return;

  const regalos = document.createElement("span");
  regalos.className = "xmas-adorno xmas-regalos";
  regalos.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 3; i += 1) regalos.append(adorno("regalo", "xmas-regalo-abre"));
  (campana.querySelector(".xmas-campaign-visual") ?? campana).append(regalos);

  const marcar = () => regalos.classList.add("xmas-visto");
  if (!("IntersectionObserver" in window)) return marcar();
  const observador = new IntersectionObserver((entradas) => {
    if (!entradas.some((entrada) => entrada.isIntersecting)) return;
    marcar();
    observador.disconnect();
  }, { threshold: 0.25 });
  observador.observe(campana);
}

export function initAdornosNavidad({ reduceMotion, isSmall }) {
  ponerSanta({ reduceMotion, isSmall });
  colgarLuces(isSmall);
  decorarCampana();
  // Pinos nevados sobre el borde del pie: el cierre de la página.
  document.querySelector(".site-footer")?.append(adorno("pinos", "xmas-pinos"));
}
