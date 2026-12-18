// Pruebas en el navegador del sitio compilado. _site/ en el puerto 8180 y _site-ejemplo/ (datos de ejemplo) en 8181.
const { test, expect } = require("@playwright/test");
const { readFileSync } = require("node:fs");

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const EJEMPLO = "http://localhost:8181/";
const PAGINAS = [
  "index.html",
  "programas/",
  "programas/semilla.html",
  "programas/siembra.html",
  "programas/cosecha.html",
  "programas/psicosocial.html",
  "sede-espinal/",
  "donar.html",
  "voluntariado.html",
  "fundacion.html",
  "aliados.html",
  "transparencia.html",
  "privacidad.html",
  "terminos.html",
  "404.html"
];

// Abre la página y espera a que el JS haya arrancado (html[data-listo]).
async function ir(page, url) {
  await page.goto(url, { waitUntil: "load" });
  await page.waitForSelector("html[data-listo]", { state: "attached" });
}

// Sin pantalla de entrada (ya «vista» en la sesión) y sin decoración navideña, para pruebas estables.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("entrada", "1"));
});

async function revisarPagina(page, url) {
  const errores = [];
  const fallos = [];
  page.on("pageerror", (e) => errores.push(e.message));
  page.on("console", (m) => m.type() === "error" && !/404/.test(m.text()) && errores.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("/404.html") && !r.url().includes("404") && fallos.push(`${r.status()} ${r.url()}`));
  await ir(page, url);
  // Espera a fuentes y fotos: si axe mide antes de que se pinte la foto de fondo, ve texto claro sobre fondo claro.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter((i) => !i.complete && i.loading !== "lazy").map((i) => new Promise((r) => (i.onload = i.onerror = r))));
  });
  await page.waitForTimeout(800);
  // La entrada del inicio (GSAP) termina después de 1,2 s; en máquinas lentas axe medía los botones a medio aparecer.
  await page.waitForFunction(() => [...document.querySelectorAll(".hero-actions")].every((e) => getComputedStyle(e).opacity === "1"), null, { timeout: 10000 });
  const desborde = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  // Ningún título parte una palabra en dos líneas (en celular «oportunidades.» quedaba «oportunidade / s.»).
  const partidas = await page.evaluate(() => [...document.querySelectorAll("main h1, main h2")].flatMap((h) => {
    const r = document.createRange();
    return [...h.textContent.matchAll(/\S{5,}/g)].filter((m) => {
      const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      for (let n, i = 0; (n = tw.nextNode()); i += n.data.length) {
        if (m.index >= i && m.index + m[0].length <= i + n.data.length) {
          r.setStart(n, m.index - i); r.setEnd(n, m.index - i + m[0].length);
          return new Set([...r.getClientRects()].filter((x) => x.width).map((x) => Math.round(x.top))).size > 1;
        }
      }
      return false;
    }).map((m) => m[0]);
  }));
  // El contraste se mide sobre el estado final: sin transiciones a medio camino (con varias pruebas en paralelo,
  // WebKit a veces medía un texto todavía semitransparente).
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.addScriptTag({ content: AXE });
  const graves = await page.evaluate(async () => {
    const r = await window.axe.run(document, { resultTypes: ["violations"] });
    return r.violations.filter((v) => ["serious", "critical"].includes(v.impact)).map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
  });
  expect(errores, "errores de consola").toEqual([]);
  expect(fallos, "respuestas 4xx o 5xx").toEqual([]);
  expect(desborde, "desborde horizontal").toBeLessThanOrEqual(0);
  expect(partidas, "palabras partidas en títulos").toEqual([]);
  expect(graves, "axe: errores serios o críticos").toEqual([]);
}

for (const pagina of PAGINAS) {
  test(`carga limpia: ${pagina}`, async ({ page }) => {
    await revisarPagina(page, `${pagina}${pagina.includes("?") ? "&" : "?"}temporada=off`);
  });
  test(`carga limpia con datos de ejemplo: ${pagina}`, async ({ page }) => {
    await revisarPagina(page, `${EJEMPLO}${pagina}?temporada=off`);
  });
  test(`carga limpia con Navidad: ${pagina}`, async ({ page }) => {
    await revisarPagina(page, `${pagina}${pagina.includes("?") ? "&" : "?"}temporada=navidad`);
  });
}

test("menú: abre, guarda el foco y cierra con Escape", async ({ page, isMobile }, info) => {
  test.skip(info.project.use.viewport.width > 1000, "en escritorio los enlaces están en la barra");
  await ir(page, "index.html?temporada=off");
  const boton = page.locator(".menu-toggle");
  await boton.click();
  await expect(boton).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#nav-list")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(boton).toHaveAttribute("aria-expanded", "false");
  await expect(boton).toBeFocused();
});

// iPhone: sin viewport-fit=cover, env(safe-area-inset-*) vale 0 y la barra flotante queda sobre el gesto de inicio.
test("en iPhone la barra respeta la zona segura (viewport-fit=cover)", async ({ page }) => {
  for (const url of PAGINAS) {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await expect(page.locator("meta[name=viewport]"), url).toHaveAttribute("content", /viewport-fit=cover/);
  }
});

test("formulario: errores, autorización y mensaje de WhatsApp", async ({ page }) => {
  await ir(page, "index.html?temporada=off");
  await page.evaluate(() => {
    window.__abierto = null;
    window.open = (url) => {
      window.__abierto = url;
      return null;
    };
  });
  const form = page.locator("#contact-form");
  await form.locator('button[type="submit"]').click();
  await expect(page.locator("#form-resumen")).toBeVisible();
  await expect(page.locator("#form-resumen")).toBeFocused();
  await expect(page.locator("#autorizo-error")).toContainText("autoriza");
  await page.fill("#name", "Ana María Pérez");
  await page.selectOption("#interest", "programas");
  await expect(page.locator("#aviso-menor")).toBeVisible();
  await page.fill("#message", "Quiero inscribir a mi hija en Semilla.");
  await form.locator('button[type="submit"]').click();
  expect(await page.evaluate(() => window.__abierto), "sin autorización no abre WhatsApp").toBeNull();
  await page.check("#autorizo");
  await form.locator('button[type="submit"]').click();
  const url = await page.evaluate(() => window.__abierto);
  expect(url).toContain("https://wa.me/");
  const mensaje = decodeURIComponent(new URL(url).searchParams.get("text"));
  expect(mensaje).toContain("Nombre: Ana María Pérez");
  expect(mensaje).toContain("Interés: Inscripción a un programa");
  expect(mensaje).not.toContain("Teléfono:");
});

test("chat: respuestas fijas sin la API", async ({ page }) => {
  await ir(page, "index.html?temporada=off");
  await page.click("#chatbotToggle");
  await page.click('[data-chat-question="programas"]');
  await expect(page.locator(".chatbot-message--bot").last()).toContainText("Semilla, Siembra, Cosecha");
  await page.click('[data-chat-question="ubicacion"]');
  await expect(page.locator(".chatbot-message--bot").last()).toContainText("Carrera 7A");
  await expect(page.locator(".chatbot-privacidad")).toContainText("servicio de IA");
});

test("cookies: sin aceptar no se carga Google Analytics", async ({ page }) => {
  const google = [];
  page.on("request", (r) => /googletagmanager|google-analytics/.test(r.url()) && google.push(r.url()));
  await page.route(/googletagmanager|google-analytics/, (r) => r.abort());
  await ir(page, `${EJEMPLO}index.html?temporada=off`);
  await expect(page.locator(".aviso-cookies")).toBeVisible();
  await page.waitForTimeout(500);
  expect(google).toEqual([]);
  await page.click('[data-cookies="rechazar"]');
  await expect(page.locator(".aviso-cookies")).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".aviso-cookies")).toHaveCount(0);
  expect(google).toEqual([]);
  // Sin ID de analítica (sitio real hoy) no hay aviso.
  await ir(page, "index.html?temporada=off");
  await expect(page.locator(".aviso-cookies")).toHaveCount(0);
});

test("donar: copiar el medio de pago lo anuncia", async ({ page, context, browserName }) => {
  if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await ir(page, `${EJEMPLO}donar.html?temporada=off`);
  await page.locator("[data-copiar]").first().click();
  await expect(page.locator("[data-copiar-estado]")).toContainText("000-000000-00");
});

test("carruseles: se mueven con las flechas y anuncian la posición", async ({ page }) => {
  await ir(page, "programas/index.html?temporada=off");
  const carrusel = page.locator(".extracurricular-carousel");
  await carrusel.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".extracurricular-carousel + .carrusel-controles [role=status]")).toContainText("2 de");
  await expect(carrusel).toHaveAttribute("aria-roledescription", "carrusel");
});

test("portada: la historia se ve sin pasar páginas y lleva a Quiénes somos", async ({ page }) => {
  await ir(page, "index.html?temporada=off");
  const historia = page.locator("#historia");
  for (const titulo of ["Un origen con propósito", "El legado que inspira", "Acompañar para transformar"]) {
    await expect(historia.getByRole("heading", { name: titulo })).toBeAttached();
  }
  await expect(historia.getByRole("link", { name: "Conocer nuestra historia" })).toHaveAttribute("href", "fundacion.html");
  // Cada tema en su página: el equipo y los informes ya no están en la portada.
  await expect(page.locator("#equipo, #informes, #actividades")).toHaveCount(0);
});

test("portada: lo importante del año muestra la noticia más reciente y los momentos", async ({ page }) => {
  await ir(page, "index.html?temporada=off");
  const ano = page.locator("#este-ano");
  await expect(ano.locator(".timeline-item--noticia h3 a").first()).toHaveAttribute("href", /^noticias\/.+\.html$/);
  await expect(ano.locator(".timeline-item")).toHaveCount(await ano.locator(".timeline-item--noticia").count() + 4);
});

test("Quiénes somos: la historia completa y el equipo", async ({ page }) => {
  await ir(page, "fundacion.html?temporada=off");
  await expect(page.locator(".historia-completa h2")).toHaveCount(6);
  await expect(page.locator("#teamSlider .team-card-modern").first()).toBeVisible();
  await expect(page.locator(".nav-link.active")).toHaveText("Quiénes somos");
});

test("entrada: el video del homenaje arranca y «Entrar a la página» lleva al inicio", async ({ browser }, info) => {
  test.skip(info.project.use.viewport.width < 900, "la entrada solo sale en computador");
  // Contexto propio: sin la marca de entrada «vista» que ponen las demás pruebas.
  const contexto = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: info.project.use.viewport, reducedMotion: "no-preference" });
  const page = await contexto.newPage();
  await ir(page, "index.html?temporada=off");
  const entrada = page.locator("#entrada");
  await expect(entrada).toHaveAttribute("role", "dialog");
  await expect(entrada.locator("video")).toHaveAttribute("src", /evento-homenaje-roa\.mp4$/);
  await expect(page.getByRole("button", { name: "Entrar a la página" })).toBeFocused();
  await page.getByRole("button", { name: "Activar sonido" }).click();
  await expect(page.getByRole("button", { name: "Silenciar" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Entrar a la página" }).click();
  await expect(entrada).toHaveCount(0);
  await contexto.close();
});

test("videos: se cargan al pulsar el póster", async ({ page }) => {
  await ir(page, "index.html?temporada=off");
  const boton = page.locator(".local-video-loader").first();
  await boton.scrollIntoViewIfNeeded();
  await boton.dispatchEvent("click"); // en celular la barra fija puede tapar el póster en la posición de la prueba
  const video = page.locator(".testimonial-video-carousel video").first();
  await expect(video).toHaveAttribute("controls", "");
  await expect(video.locator("source")).toHaveAttribute("src", /\.mp4$/);
});

test("datos vacíos no dejan secciones vacías; con ejemplo aparecen", async ({ page }) => {
  await ir(page, "index.html?temporada=off");
  await expect(page.locator(".faq, .convocatorias, #quienes-somos, .franja-aliados, .metrics-fuente")).toHaveCount(0);
  await ir(page, `${EJEMPLO}index.html?temporada=off`);
  for (const selector of [".faq", ".convocatorias", "#quienes-somos", ".franja-aliados", ".metrics-fuente"]) {
    await expect(page.locator(selector).first(), selector).toBeAttached();
  }
});

// Navidad (HU29): adornos de temporada. Con movimiento (la configuración general usa «reduce»).
test.describe("Navidad", () => {
  test.use({ reducedMotion: "no-preference" });
  const NAVIDAD = "index.html?temporada=navidad";

  test("la Navidad no crea desborde horizontal en 320 px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await ir(page, NAVIDAD);
    for (const espera of [0, 2000]) {
      await page.waitForTimeout(espera);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    }
  });

  test("con movimiento reducido nada se anima", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await ir(page, NAVIDAD);
    await expect(page.locator(".hero .xmas-luces")).toHaveCount(1);
    const animados = await page.evaluate(() =>
      [...document.querySelectorAll(".xmas-adorno, .xmas-adorno *, .eyebrow")].flatMap((n) => [getComputedStyle(n), getComputedStyle(n, "::before")])
        .filter((s) => s.animationName !== "none").length);
    expect(animados).toBe(0);
  });

  test("sin temporada no hay ningún adorno", async ({ page }) => {
    await ir(page, "index.html?temporada=off");
    expect(await page.locator(".xmas-adorno").count()).toBe(0);
  });

  test("un sistema corto: estrella en las etiquetas, luces, regalos de la campaña y pinos, sin cambiar textos", async ({ page }) => {
    await ir(page, "index.html?temporada=off");
    // textContent: la temporada misma muestra u oculta bloques; los adornos no deben sumar texto.
    const etiquetas = await page.locator(".eyebrow").allTextContents();
    const titulos = await page.locator("h2").allTextContents();
    await ir(page, NAVIDAD);
    await expect(page.locator(".hero .xmas-luces")).toHaveCount(1);
    await expect(page.locator("#sede-espinal .xmas-luces")).toHaveCount(1);
    await expect(page.locator(".site-footer .xmas-pinos")).toHaveCount(1);
    // La estrella es el ::before de cada etiqueta (no un adorno aparte).
    const sinEstrella = await page.locator(".eyebrow:not(.hero-badge)").evaluateAll((nodos) =>
      nodos.filter((n) => getComputedStyle(n, "::before").clipPath === "none").length);
    expect(sinEstrella).toBe(0);
    // Solo estos adornos: nada de calcomanías sueltas por sección.
    const clases = await page.locator(".xmas-adorno").evaluateAll((nodos) => [...new Set(nodos.map((n) => [...n.classList].find((c) => c !== "xmas-adorno")))].sort());
    for (const clase of clases) expect(["xmas-luces", "xmas-pinos", "xmas-regalo-abre", "xmas-regalos"], clase).toContain(clase);
    const interactivos = await page.locator(".xmas-adorno").evaluateAll((nodos) =>
      nodos.filter((n) => n.getAttribute("aria-hidden") !== "true" || getComputedStyle(n).pointerEvents !== "none").length);
    expect(interactivos).toBe(0);
    expect(await page.locator(".eyebrow").allTextContents()).toEqual(etiquetas);
    expect(await page.locator("h2").allTextContents()).toEqual(titulos);
  });

  test("estrella y luces en las páginas internas", async ({ page }) => {
    await ir(page, "programas/semilla.html?temporada=navidad");
    expect(await page.locator(".program-detail-kicker").first().evaluate((n) => getComputedStyle(n, "::before").clipPath)).not.toBe("none");
    await expect(page.locator(".pagina-portada .xmas-luces")).toHaveCount(1);
  });

  test("la campaña tiene tres regalos que se abren al verla", async ({ page }) => {
    await ir(page, NAVIDAD);
    await expect(page.locator("#navidad .xmas-regalo-abre")).toHaveCount(3);
    await page.locator("#navidad").scrollIntoViewIfNeeded();
    await expect(page.locator("#navidad .xmas-regalos")).toHaveClass(/xmas-visto/);
  });

  test("los botones Donar quedan limpios y con su nombre", async ({ page }) => {
    await ir(page, "index.html?temporada=off");
    const nombres = await page.locator("a[data-analytics-event=\"clic_donar\"]").evaluateAll((enlaces) => enlaces.map((a) => a.textContent.trim()));
    await ir(page, NAVIDAD);
    const donar = page.locator("a[data-analytics-event=\"clic_donar\"]");
    expect(await donar.evaluateAll((enlaces) => enlaces.map((a) => a.textContent.trim()))).toEqual(nombres);
    await expect(donar.locator(".xmas-adorno")).toHaveCount(0);
  });

  test("el botón Animaciones detiene toda la decoración navideña", async ({ page }) => {
    await ir(page, NAVIDAD);
    const boton = page.locator(".xmas-snow-toggle");
    // En celular vive en el menú cerrado (oculto): se comprueba su texto, que es su nombre.
    await expect(boton).toHaveText("Animaciones");
    await expect(boton).toHaveAttribute("aria-pressed", "true");
    await boton.evaluate((b) => b.click());
    await expect(boton).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".xmas-snow")).toHaveCount(0);
    const enMovimiento = await page.evaluate(() =>
      [...document.querySelectorAll(".xmas-adorno, .xmas-adorno *, .xmas-ornament, .eyebrow, .program-detail-kicker")].flatMap((n) => [getComputedStyle(n), getComputedStyle(n, "::before"), getComputedStyle(n, "::after")])
        .filter((s) => s.animationName !== "none" && s.animationPlayState !== "paused").length);
    expect(enMovimiento).toBe(0);
  });

  test("los copitos salen al entrar, sin pulsar nada, aunque antes se hayan apagado", async ({ page, browser }, info) => {
    await page.goto(NAVIDAD, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".xmas-snow--pagina")).toHaveCount(1, { timeout: 3000 });
    await page.locator(".xmas-snow-toggle").evaluate((b) => b.click());
    await expect(page.locator(".xmas-snow")).toHaveCount(0);
    // Una visita nueva (otra pestaña) vuelve a traer la nieve.
    const otra = await browser.newContext({ baseURL: info.project.use.baseURL, viewport: info.project.use.viewport, reducedMotion: "no-preference" });
    const nueva = await otra.newPage();
    await nueva.addInitScript(() => sessionStorage.setItem("entrada", "1"));
    await nueva.goto(NAVIDAD, { waitUntil: "domcontentloaded" });
    await expect(nueva.locator(".xmas-snow--pagina")).toHaveCount(1, { timeout: 3000 });
    await otra.close();
  });

  test("en celular los adornos no llevan desenfoques", async ({ page }, info) => {
    test.skip(!info.project.name.endsWith("390"), "solo celular");
    await ir(page, NAVIDAD);
    const desenfoques = await page.evaluate(() =>
      [...document.querySelectorAll(".xmas-adorno, .xmas-adorno *")].flatMap((n) => [getComputedStyle(n), getComputedStyle(n, "::after")])
        .filter((s) => s.filter !== "none" || s.boxShadow !== "none").length);
    expect(desenfoques).toBe(0);
  });
});
