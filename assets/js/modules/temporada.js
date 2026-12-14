// Decoración de la temporada (guirnalda, nieve, botón para pausarla y cuenta regresiva). La temporada la decide
// seasonal.js en el <head> (atributo data-season); este módulo llega diferido con main.js e interna.js.
import { initAdornosNavidad } from "./navidad-adornos.js";

const SEASON_CONFIG = {
  // Copos simultáneos. En móvil se usa la versión reducida.
  snowflakes: { desktop: 14, mobile: 6 }, // pocos y tenues: decoran sin tapar el texto
  storageKey: "fac-nieve"
};

export function initTemporada() {
  const season = document.documentElement.dataset.season;
  if (!season) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isSmall = window.matchMedia("(max-width: 760px)");

  const readSnowPreference = () => {
    try {
      return window.localStorage.getItem(SEASON_CONFIG.storageKey) !== "off";
    } catch (error) {
      return true;
    }
  };

  const saveSnowPreference = (isOn) => {
    try {
      window.localStorage.setItem(SEASON_CONFIG.storageKey, isOn ? "on" : "off");
    } catch (error) {
      /* Almacenamiento no disponible: la preferencia dura solo esta visita. */
    }
  };

  // Muestra los bloques marcados con data-season-only="navidad" (vienen con hidden en el HTML).
  const revealSeasonBlocks = () => {
    document.querySelectorAll(`[data-season-only="${season}"]`).forEach((element) => {
      element.hidden = false;
    });
  };

  // Guirnalda de luces bajo la barra superior. Decorativa: aria-hidden.
  const buildGarland = () => {
    const header = document.querySelector(".site-header");
    if (!header || header.querySelector(".xmas-garland")) return;

    const garland = document.createElement("div");
    garland.className = "xmas-garland";
    garland.setAttribute("aria-hidden", "true");

    const bulbs = Math.min(70, Math.ceil(window.screen.width / 46) + 1);
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < bulbs; index += 1) {
      const bulb = document.createElement("span");
      bulb.style.setProperty("--i", String(index));
      fragment.appendChild(bulb);
    }
    garland.appendChild(fragment);
    header.appendChild(garland);
  };

  // Nieve y destellos: solo transform/opacity (GPU), sin eventos de scroll. Solo cae en el inicio, en la
  // campaña de Navidad y en la portada de las páginas internas, detrás del texto; nunca sobre formularios.
  // Con «ahorro de datos» no se crea.
  const SNOW_AREAS = ".hero > .pantalla-fondo, .pagina-portada > .pantalla-fondo, #sede-espinal > .pantalla-fondo, #navidad:not([hidden])";
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  let snowLayers = [];

  const buildSnowLayer = (area) => {
    const snowLayer = document.createElement("div");
    snowLayer.className = "xmas-snow";
    snowLayer.setAttribute("aria-hidden", "true");

    const total = isSmall.matches ? SEASON_CONFIG.snowflakes.mobile : SEASON_CONFIG.snowflakes.desktop;
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < total; index += 1) {
      const flake = document.createElement("span");
      const isSparkle = index % 4 === 0;
      flake.className = isSparkle ? "xmas-flake xmas-flake--sparkle" : "xmas-flake";
      flake.style.setProperty("--x", `${Math.round(Math.random() * 100)}vw`);
      flake.style.setProperty("--size", `${(isSparkle ? 8 : 4) + Math.random() * 5}px`);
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
    snowLayers = Array.from(document.querySelectorAll(SNOW_AREAS), buildSnowLayer);
  };

  const removeSnow = () => {
    snowLayers.forEach((layer) => layer.remove());
    snowLayers = [];
  };

  // Detiene o reanuda los adornos animados (Papá Noel, luces, esferas…); el CSS los pausa con este atributo.
  const setAdornosQuietos = (quietos) => {
    if (quietos) document.documentElement.dataset.xmasQuieto = "";
    else delete document.documentElement.dataset.xmasQuieto;
  };

  // Botón «Animaciones»: detiene la nieve y todos los adornos (WCAG 2.2.2: todo movimiento de más de 5 s debe
  // poder detenerse). La preferencia se guarda con la clave de siempre.
  const buildSnowToggle = () => {
    const menu = document.querySelector(".site-header .nav-list");
    if (!menu || reduceMotion.matches || saveData || menu.querySelector(".xmas-snow-toggle")) return;

    const button = document.createElement("button");
    button.type = "button";
    // Va dentro del menú con el estilo de Compartir: la píldora no crece ni se desborda.
    button.className = "nav-compartir xmas-snow-toggle";
    button.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' +
      '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9.2 3.6 12 5.8l2.8-2.2M9.2 20.4 12 18.2l2.8 2.2M3.6 10.4l2.9 1.6-2.9 1.6M20.4 10.4 17.5 12l2.9 1.6"/></svg>' +
      '<span class="xmas-snow-toggle-text"></span>';

    // Botón de alternar: su nombre es «Animaciones» y aria-pressed dice si están activas (el texto visible es el nombre).
    button.querySelector(".xmas-snow-toggle-text").textContent = "Animaciones";
    const render = (isOn) => button.setAttribute("aria-pressed", String(isOn));

    // Estado propio (no la nieve): en páginas sin fotos donde cae nieve, el botón igual debe poder pausar.
    let isOn = !("xmasQuieto" in document.documentElement.dataset);
    button.addEventListener("click", () => {
      isOn = !isOn;
      if (isOn) {
        buildSnow();
      } else {
        removeSnow();
      }
      setAdornosQuietos(!isOn);
      saveSnowPreference(isOn);
      render(isOn);
    });

    render(isOn);
    const item = document.createElement("li");
    item.className = "nav-item--nieve";
    item.append(button);
    menu.append(item);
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
    // La nieve solo aparece si hay dónde poner su botón de pausa.
    const canPause = Boolean(document.querySelector(".site-header .nav-list"));
    // Los adornos se crean cuando la página ya cargó y el navegador está libre: en celulares modestos crearlos
    // durante la carga la dejaba trabada 3-4 s (Lighthouse, TBT).
    const decorar = () => {
      buildGarland();
      if (season === "navidad") initAdornosNavidad({ reduceMotion, isSmall });
      if (canPause && readSnowPreference() && !snowLayers.length) buildSnow();
      pausarFueraDePantalla();
    };
    const cuandoEsteLibre = () => (window.requestIdleCallback ? requestIdleCallback(decorar, { timeout: 1500 }) : setTimeout(decorar, 300));
    if (document.readyState === "complete") cuandoEsteLibre();
    else window.addEventListener("load", cuandoEsteLibre, { once: true });
    // Sin botón que los detenga (ahorro de datos o sin barra) o con la preferencia apagada, los adornos van quietos.
    if (saveData || !canPause || !readSnowPreference()) setAdornosQuietos(true);
    buildSnowToggle();
    updateCountdown();

    // Si el usuario activa "reducir movimiento" con la página abierta, se retira la nieve.
    reduceMotion.addEventListener?.("change", (event) => {
      if (event.matches) {
        removeSnow();
        document.querySelector(".xmas-snow-toggle")?.remove();
      }
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

}
