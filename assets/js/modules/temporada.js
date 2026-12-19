// Decoración de la temporada (nieve y cuenta regresiva). La temporada la decide
// seasonal.js en el <head> (atributo data-season); este módulo llega diferido con main.js e interna.js.
import { initAdornosNavidad } from "./navidad-adornos.js";

const SEASON_CONFIG = {
  // Copos simultáneos. En móvil se usa la versión reducida. «fotos»: sobre las fotos de portada; «pagina»: en toda
  // la página, detrás del contenido (se ven en los espacios claros y nunca tapan texto ni formularios).
  snowflakes: { fotos: { desktop: 22, mobile: 10 }, pagina: { desktop: 26, mobile: 12 } }
};

export function initTemporada() {
  const season = document.documentElement.dataset.season;
  if (!season) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isSmall = window.matchMedia("(max-width: 760px)");

  // Muestra los bloques marcados con data-season-only="navidad" (vienen con hidden en el HTML).
  const revealSeasonBlocks = () => {
    document.querySelectorAll(`[data-season-only="${season}"]`).forEach((element) => {
      element.hidden = false;
    });
  };

  // Nieve y destellos: solo transform/opacity (GPU), sin eventos de scroll. Solo cae en el inicio, en la
  // campaña de Navidad y en la portada de las páginas internas, detrás del texto; nunca sobre formularios.
  // Con «ahorro de datos» no se crea.
  const SNOW_AREAS = ".hero > .pantalla-fondo, .pagina-portada > .pantalla-fondo, #sede-espinal > .pantalla-fondo, #navidad:not([hidden])";
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  let snowLayers = [];

  const buildSnowLayer = (area, enPagina = false) => {
    const snowLayer = document.createElement("div");
    snowLayer.className = enPagina ? "xmas-snow xmas-snow--pagina" : "xmas-snow";
    snowLayer.setAttribute("aria-hidden", "true");

    const cantidad = SEASON_CONFIG.snowflakes[enPagina ? "pagina" : "fotos"];
    const total = isSmall.matches ? cantidad.mobile : cantidad.desktop;
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < total; index += 1) {
      const flake = document.createElement("span");
      // Copos de seis brazos; uno de cada cinco, punto suave (sobre las fotos, destello dorado)
      const forma = index % 5 === 0 ? (enPagina ? "" : " xmas-flake--sparkle") : " xmas-flake--copo";
      flake.className = "xmas-flake" + forma;
      flake.style.setProperty("--x", `${Math.round(Math.random() * 100)}vw`);
      flake.style.setProperty("--size", `${(forma ? 10 : 5) + Math.random() * (forma ? 10 : 4)}px`);
      flake.style.setProperty("--duration", `${11 + Math.random() * 12}s`);
      flake.style.setProperty("--delay", `${-Math.random() * 20}s`);
      flake.style.setProperty("--drift", `${Math.round(Math.random() * 80 - 40)}px`);
      flake.style.setProperty("--alpha", (0.35 + Math.random() * 0.3).toFixed(2));
      fragment.appendChild(flake);
    }

    snowLayer.appendChild(fragment);
    area.prepend(snowLayer);
    return snowLayer;
  };

  const buildSnow = () => {
    if (snowLayers.length || reduceMotion.matches || saveData) return;
    snowLayers = Array.from(document.querySelectorAll(SNOW_AREAS), (area) => buildSnowLayer(area));
    snowLayers.push(buildSnowLayer(document.body, true));
  };

  const removeSnow = () => {
    snowLayers.forEach((layer) => layer.remove());
    snowLayers = [];
  };

  // Detiene o reanuda los adornos animados (luces, regalos…); el CSS los pausa con este atributo.
  const setAdornosQuietos = (quietos) => {
    if (quietos) document.documentElement.dataset.xmasQuieto = "";
    else delete document.documentElement.dataset.xmasQuieto;
  };

  // Cuenta regresiva con la tradición colombiana: Novena (16-24 dic), Navidad y Año Nuevo.
  const updateCountdown = () => {
    const targets = document.querySelectorAll("[data-xmas-countdown]");
    if (!targets.length) return;

    const now = new Date();
    const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const novena = new Date(year, 11, 16);
    const christmas = new Date(year, 11, 25);
    const daysTo = (date) => Math.round((date - startOfDay) / 86400000);

    let text;
    if (now.getMonth() === 0) {
      text = "¡Feliz Año Nuevo! Gracias por sembrar oportunidades con nosotros.";
    } else if (startOfDay < novena) {
      const days = daysTo(novena);
      text = `Faltan ${days} ${days === 1 ? "día" : "días"} para la Novena de Aguinaldos.`;
    } else if (startOfDay < christmas) {
      const day = daysTo(novena) * -1 + 1;
      text = day <= 9 ? `Estamos en la Novena de Aguinaldos: día ${day} de 9.` : "¡Es Nochebuena!";
    } else if (daysTo(christmas) === 0) {
      text = "¡Feliz Navidad de parte de toda la familia Amigos Como Arroz!";
    } else {
      text = "Gracias por una Navidad llena de oportunidades. ¡Feliz Año Nuevo!";
    }

    targets.forEach((target) => {
      target.textContent = text;
    });
  };

  // Las animaciones de una sección que no está en pantalla se pausan (el CSS lee data-xmas-fuera): las de los
  // dibujos SVG corren en el hilo principal y, sumadas, trababan el desplazamiento en celular.
  const pausarFueraDePantalla = () => {
    if (!("IntersectionObserver" in window)) return;
    const observador = new IntersectionObserver((entradas) => entradas.forEach((entrada) => {
      entrada.target.toggleAttribute("data-xmas-fuera", !entrada.isIntersecting);
    }), { rootMargin: "100px 0px" });
    document.querySelectorAll("main > .pantalla, main > section, .site-footer").forEach((zona) => observador.observe(zona));
  };

  const init = () => {
    revealSeasonBlocks();
    // Los adornos se crean cuando la página ya cargó y el navegador está libre: en celulares modestos crearlos
    // durante la carga la dejaba trabada 3-4 s (Lighthouse, TBT).
    const decorar = () => {
      if (season === "navidad") initAdornosNavidad({ reduceMotion, isSmall });
      pausarFueraDePantalla();
    };
    const cuandoEsteLibre = () => (window.requestIdleCallback ? requestIdleCallback(decorar, { timeout: 1500 }) : setTimeout(decorar, 300));
    // La nieve (unas decenas de puntos con CSS) sale siempre apenas abre la página, sin esperar videos ni fotos
    // y sin botón para quitarla (lo pidió la fundación). Solo no sale con «reducir movimiento» o ahorro de datos.
    buildSnow();
    if (document.readyState === "complete") cuandoEsteLibre();
    else window.addEventListener("load", cuandoEsteLibre, { once: true });
    // Con ahorro de datos los adornos van quietos.
    if (saveData) setAdornosQuietos(true);
    updateCountdown();

    // Si el usuario activa "reducir movimiento" con la página abierta, se retira la nieve.
    reduceMotion.addEventListener?.("change", (event) => {
      if (event.matches) removeSnow();
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

}
