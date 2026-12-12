// Adornos de Navidad (HU29): Papá Noel con sus renos, luces, gorritos, estrellas, esferas y regalos.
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

// Reinicia la animación del vuelo (quitar y volver a poner la clase con un reflujo en medio).
function volarSanta(santa) {
  santa.classList.remove("xmas-santa--vuela");
  void santa.offsetWidth;
  santa.classList.add("xmas-santa--vuela");
}

// Papá Noel cruza la foto del inicio al cargar y, en pantallas grandes, otra vez al llegar a la campaña.
function ponerSanta({ reduceMotion, isSmall }) {
  const fondo = document.querySelector(".hero > .pantalla-fondo");
  const ahorroDeDatos = Boolean(navigator.connection && navigator.connection.saveData);
  if (!fondo || ahorroDeDatos) return;

  const santa = adorno("santa", "xmas-santa");
  santa.addEventListener("animationend", (evento) => {
    if (evento.target === santa) santa.classList.remove("xmas-santa--vuela");
  });
  fondo.append(santa);
  if (reduceMotion.matches) return; // queda quieto en una esquina (CSS)

  window.setTimeout(() => volarSanta(santa), PRIMER_VUELO_MS);

  const campana = document.querySelector("#navidad");
  if (isSmall.matches || !campana || !("IntersectionObserver" in window)) return;
  const observador = new IntersectionObserver((entradas) => {
    if (!entradas.some((entrada) => entrada.isIntersecting)) return;
    volarSanta(santa);
    observador.disconnect();
  }, { threshold: 0.3 });
  observador.observe(campana);
}

export function initAdornosNavidad({ reduceMotion, isSmall }) {
  ponerSanta({ reduceMotion, isSmall });
}
