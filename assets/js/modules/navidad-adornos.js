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

// Tira de luces que parpadean en la parte de arriba de la foto del inicio y de las portadas internas.
const COLORES_LUCES = ["#e0245e", "#d4a64a", "#2f7a52", "#f6c21c"];
function colgarLuces() {
  document.querySelectorAll(".hero > .pantalla-fondo, .pagina-portada > .pantalla-fondo").forEach((fondo) => {
    const luces = document.createElement("span");
    luces.className = "xmas-adorno xmas-luces";
    luces.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 18; i += 1) {
      const bombillo = document.createElement("i");
      bombillo.style.setProperty("--i", String(i));
      bombillo.style.setProperty("--color", COLORES_LUCES[i % COLORES_LUCES.length]);
      luces.append(bombillo);
    }
    fondo.append(luces);
  });
}

// Gorrito en cada etiqueta «■ Nombre» y, en la portada, dos estrellas que brillan a su lado (no dentro del h2:
// SplitText parte los títulos en letras).
function ponerGorrosYEstrellas() {
  document.querySelectorAll(".eyebrow:not(.hero-badge), .program-detail-kicker").forEach((etiqueta) => {
    etiqueta.append(adorno("gorro", "xmas-gorro"));
    if (etiqueta.matches(".eyebrow")) {
      etiqueta.append(adorno("estrella", "xmas-estrella"), adorno("estrella", "xmas-estrella"));
    }
  });
}

// Esferas que cuelgan y se mecen arriba a la derecha de Programas, Impacto e Informes (una en celular).
const COLORES_ESFERAS = ["#b3203b", "#d4a64a", "#2f7a52"];
function colgarEsferas(isSmall) {
  const cuantas = isSmall.matches ? 1 : 3;
  document.querySelectorAll(".programas-intro, #impacto, #informes").forEach((seccion) => {
    const grupo = document.createElement("span");
    grupo.className = "xmas-adorno xmas-esferas";
    grupo.setAttribute("aria-hidden", "true");
    for (let i = 0; i < cuantas; i += 1) {
      const esfera = adorno("esfera", "xmas-ornament");
      esfera.style.color = COLORES_ESFERAS[i];
      grupo.append(esfera);
    }
    seccion.append(grupo);
  });
}

// Lazo de regalo en la esquina de cada cifra de Impacto.
function ponerLazos() {
  document.querySelectorAll("#impacto .metric-card").forEach((tarjeta) => tarjeta.append(adorno("regalo", "xmas-lazo")));
}

export function initAdornosNavidad({ reduceMotion, isSmall }) {
  ponerSanta({ reduceMotion, isSmall });
  colgarLuces();
  ponerGorrosYEstrellas();
  colgarEsferas(isSmall);
  ponerLazos();
}
