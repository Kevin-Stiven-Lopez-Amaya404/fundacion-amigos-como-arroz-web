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

function crearSanta(contenedor) {
  const santa = adorno("santa", "xmas-santa");
  santa.addEventListener("animationend", (evento) => {
    if (evento.target === santa) santa.classList.remove("xmas-santa--vuela");
  });
  contenedor.append(santa);
  return santa;
}

// Papá Noel cruza la foto del inicio al cargar y, en pantallas grandes, cruza también la campaña cuando aparece
// en pantalla (ahí sí lo ve quien bajó; el inicio ya quedó arriba).
function ponerSanta({ reduceMotion, isSmall }) {
  const fondo = document.querySelector(".hero > .pantalla-fondo");
  const ahorroDeDatos = Boolean(navigator.connection && navigator.connection.saveData);
  if (!fondo || ahorroDeDatos) return;

  const santa = crearSanta(fondo);
  if (reduceMotion.matches) return; // queda quieto en una esquina (CSS)
  window.setTimeout(() => volarSanta(santa), PRIMER_VUELO_MS);

  const campana = document.querySelector("#navidad");
  if (isSmall.matches || !campana || !("IntersectionObserver" in window)) return;
  const santaCampana = crearSanta(campana);
  const observador = new IntersectionObserver((entradas) => {
    if (!entradas.some((entrada) => entrada.isIntersecting)) return;
    volarSanta(santaCampana);
    observador.disconnect();
  }, { threshold: 0.3 });
  observador.observe(campana);
}

// Tira de luces que parpadean en la parte de arriba de la foto del inicio y de las portadas internas.
const COLORES_LUCES = ["#e0245e", "#d4a64a", "#2f7a52", "#f6c21c"];
function colgarLuces() {
  document.querySelectorAll(".hero > .pantalla-fondo, .pagina-portada > .pantalla-fondo, #sede-espinal > .pantalla-fondo").forEach((fondo) => {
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

// Campaña: un reno que asoma cuando la sección entra en pantalla, tres regalos que se abren y una campana junto a
// la cuenta regresiva.
function decorarCampana() {
  const campana = document.querySelector("#navidad");
  if (!campana) return;

  const reno = adorno("reno", "xmas-reno-asoma");
  const regalos = document.createElement("span");
  regalos.className = "xmas-adorno xmas-regalos";
  regalos.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 3; i += 1) regalos.append(adorno("regalo", "xmas-regalo-abre"));
  campana.append(reno, regalos);
  campana.querySelector("[data-xmas-countdown]")?.before(adorno("campana", "xmas-campana"));

  const marcar = () => [reno, regalos].forEach((elemento) => elemento.classList.add("xmas-visto"));
  if (!("IntersectionObserver" in window)) return marcar();
  const observador = new IntersectionObserver((entradas) => {
    if (!entradas.some((entrada) => entrada.isIntersecting)) return;
    marcar();
    observador.disconnect();
  }, { threshold: 0.25 });
  observador.observe(campana);
}

// Regalito al final de cada botón Donar: se agita al pasar el mouse o con el foco del teclado.
function regalosEnBotones() {
  document.querySelectorAll('a[data-analytics-event="clic_donar"]').forEach((enlace) => {
    enlace.append(adorno("regalo", "xmas-regalo-boton"));
  });
}

// Varios adornos iguales dentro de un span decorativo (filas y colgantes).
function grupo(clase, nombre, claseHijo, cuantos) {
  const contenedor = document.createElement("span");
  contenedor.className = `xmas-adorno ${clase}`;
  contenedor.setAttribute("aria-hidden", "true");
  for (let i = 0; i < cuantos; i += 1) contenedor.append(adorno(nombre, claseHijo));
  return contenedor;
}

// Un adorno para cada sección que no tenía: árbol con regalos, acebo, velitas, copos, estrella de Belén, guirnalda y
// campanas, regalos y gorritos, muñeco de nieve y pinos en el pie. El CSS los pone en el espacio libre junto a cada
// título (no detrás de tarjetas, fotos ni la barra de abajo) y fuera de los formularios.
function decorarSecciones(isSmall) {
  // Arbolito con dos regalos al pie, junto al botón «Conocer programas».
  const arbolito = grupo("xmas-arbolito", "regalo", "xmas-regalito", 2);
  arbolito.prepend(adorno("pino", "xmas-pino"));
  (document.querySelector("#fundacion .about-content") ?? document.querySelector("#fundacion"))?.append(arbolito);

  document.querySelector("#historia .historia-tarjeta")
    ?.append(adorno("acebo", "xmas-acebo"), adorno("acebo", "xmas-acebo xmas-acebo--abajo"));

  // Día de las Velitas (7 de diciembre): una fila de velas encendidas al pie de Testimonios.
  document.querySelector("#testimonios")?.append(grupo("xmas-velas", "vela", "xmas-vela", isSmall.matches ? 5 : 7));

  document.querySelector("#actividades")?.append(grupo("xmas-copos", "copo", "xmas-copo", isSmall.matches ? 3 : 5));

  document.querySelector("#sede-espinal")?.append(adorno("belen", "xmas-belen"));

  // Guirnalda de pino con esferas (dibujo de fondo en CSS) a lo ancho de Momentos.
  const feston = document.createElement("span");
  feston.className = "xmas-adorno xmas-feston";
  feston.setAttribute("aria-hidden", "true");
  document.querySelector("#momentos")?.append(feston, grupo("xmas-campanas", "campana", "xmas-campanita", 2));

  document.querySelector("#equipo")?.append(grupo("xmas-regalos", "regalo", "xmas-regalito", 3));
  document.querySelectorAll("#equipo .team-card-modern").forEach((tarjeta) => tarjeta.append(adorno("gorro", "xmas-gorro-foto")));

  document.querySelector("#contacto")?.append(adorno("muneco", "xmas-muneco"));

  document.querySelector(".site-footer")?.append(adorno("pinos", "xmas-pinos"));
}

export function initAdornosNavidad({ reduceMotion, isSmall }) {
  decorarCampana();
  regalosEnBotones();
  ponerSanta({ reduceMotion, isSmall });
  colgarLuces();
  ponerGorrosYEstrellas();
  colgarEsferas(isSmall);
  ponerLazos();
  decorarSecciones(isSmall);
}
