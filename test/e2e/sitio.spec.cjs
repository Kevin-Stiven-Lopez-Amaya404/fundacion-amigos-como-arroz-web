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
  await ir(page, "index.html?temporada=off");
  const carrusel = page.locator(".extracurricular-carousel");
  await carrusel.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".extracurricular-carousel + .carrusel-controles [role=status]")).toContainText("2 de");
  await expect(carrusel).toHaveAttribute("aria-roledescription", "carrusel");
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

  test("Papá Noel está en el inicio, decorativo y sin recibir clics", async ({ page }) => {
    await ir(page, NAVIDAD);
    const santa = page.locator(".hero .xmas-santa");
    await expect(santa).toHaveCount(1);
    await expect(santa).toHaveAttribute("aria-hidden", "true");
    expect(await santa.evaluate((e) => getComputedStyle(e).pointerEvents)).toBe("none");
  });

  test("Donar del inicio sigue recibiendo el clic mientras pasa Papá Noel", async ({ page }) => {
    await ir(page, NAVIDAD);
    const llega = () => {
      const boton = document.querySelector(".hero-actions .btn-pink");
      const r = boton.getBoundingClientRect();
      return boton.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    };
    // Durante la entrada del inicio (GSAP, ~3,5 s) el botón aún no recibe clics, con o sin Navidad: se espera a que
    // los reciba y después se vigila mientras dura el vuelo (de 1,2 a 8,2 s).
    await page.waitForFunction(llega, null, { timeout: 10000 });
    for (const espera of [0, 1000, 1000]) {
      await page.waitForTimeout(espera);
      expect(await page.evaluate(llega)).toBe(true);
    }
  });

  test("Papá Noel no crea desborde horizontal en 320 px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await ir(page, NAVIDAD);
    for (const espera of [0, 2000]) {
      await page.waitForTimeout(espera);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    }
  });

  test("con movimiento reducido Papá Noel se ve, quieto", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await ir(page, NAVIDAD);
    const santa = page.locator(".hero .xmas-santa");
    await expect(santa).toBeVisible();
    const animaciones = await santa.evaluate((e) => [e, ...e.querySelectorAll("*")].map((n) => getComputedStyle(n).animationName).filter((a) => a !== "none"));
    expect(animaciones).toEqual([]);
  });

  test("sin temporada no hay ningún adorno", async ({ page }) => {
    await ir(page, "index.html?temporada=off");
    expect(await page.locator(".xmas-adorno").count()).toBe(0);
  });

  test("luces, gorritos, esferas y lazos en la portada sin cambiar los textos", async ({ page }, info) => {
    await ir(page, "index.html?temporada=off");
    // textContent: la temporada misma muestra u oculta bloques; los adornos no deben sumar texto.
    const textos = await page.locator(".eyebrow").allTextContents();
    await ir(page, NAVIDAD);
    await expect(page.locator(".hero .xmas-luces")).toHaveCount(1);
    expect(await page.locator(".xmas-gorro").count()).toBe(await page.locator(".eyebrow:not(.hero-badge)").count());
    await expect(page.locator("#impacto .xmas-esferas .xmas-ornament")).toHaveCount(info.project.name.endsWith("1440") ? 3 : 1);
    const tarjetas = page.locator("#impacto .metric-card");
    expect(await tarjetas.count()).toBeGreaterThan(0);
    expect(await page.locator("#impacto .metric-card .xmas-lazo").count()).toBe(await tarjetas.count());
    expect(await page.locator(".eyebrow").allTextContents()).toEqual(textos);
  });

  test("cada sección de la portada tiene su adorno, decorativo y sin cambiar los textos", async ({ page }) => {
    await ir(page, "index.html?temporada=off");
    const titulos = await page.locator("h2").allTextContents();
    await ir(page, NAVIDAD);
    for (const selector of [
      "#fundacion .xmas-arbolito .xmas-pino",
      "#historia .xmas-acebo",
      "#testimonios .xmas-velas .xmas-vela",
      "#actividades .xmas-copos .xmas-copo",
      "#sede-espinal .xmas-belen",
      "#sede-espinal .xmas-luces",
      "#momentos .xmas-feston",
      "#momentos .xmas-campanas .xmas-campanita",
      "#equipo .xmas-regalos .xmas-regalito",
      "#equipo .team-card-modern .xmas-gorro-foto",
      "#contacto .xmas-muneco",
      ".site-footer .xmas-pinos"
    ]) {
      expect(await page.locator(selector).count(), selector).toBeGreaterThan(0);
    }
    expect(await page.locator("#equipo .xmas-gorro-foto").count()).toBe(await page.locator("#equipo .team-card-modern").count());
    const interactivos = await page.locator(".xmas-adorno").evaluateAll((nodos) =>
      nodos.filter((n) => n.getAttribute("aria-hidden") !== "true" || getComputedStyle(n).pointerEvents !== "none").length);
    expect(interactivos).toBe(0);
    expect(await page.locator("h2").allTextContents()).toEqual(titulos);
  });

  test("el muñeco de nieve no tapa el formulario de contacto", async ({ page }) => {
    await ir(page, NAVIDAD);
    const muneco = await page.locator("#contacto .xmas-muneco").boundingBox();
    const campos = await page.locator("#contacto input, #contacto textarea, #contacto select, #contacto button").evaluateAll((nodos) =>
      nodos.filter((n) => n.offsetParent).map((n) => n.getBoundingClientRect().toJSON()));
    const cruza = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    expect(campos.filter((c) => cruza(muneco, c))).toEqual([]);
  });

  test("gorrito y luces en las páginas internas", async ({ page }) => {
    await ir(page, "programas/semilla.html?temporada=navidad");
    await expect(page.locator(".program-detail-kicker .xmas-gorro")).toHaveCount(await page.locator(".program-detail-kicker").count());
    await expect(page.locator(".pagina-portada .xmas-luces")).toHaveCount(1);
  });

  test("la campaña tiene reno que asoma, tres regalos y campana", async ({ page }) => {
    await ir(page, NAVIDAD);
    await expect(page.locator("#navidad .xmas-reno-asoma")).toHaveCount(1);
    await expect(page.locator("#navidad .xmas-regalo-abre")).toHaveCount(3);
    await expect(page.locator("#navidad .xmas-campana")).toHaveCount(1);
    await page.locator("#navidad").scrollIntoViewIfNeeded();
    await expect(page.locator("#navidad .xmas-reno-asoma")).toHaveClass(/xmas-visto/);
  });

  test("cada Donar lleva su regalito sin cambiar su nombre", async ({ page }) => {
    await ir(page, "index.html?temporada=off");
    const nombres = await page.locator("a[data-analytics-event=\"clic_donar\"]").evaluateAll((enlaces) => enlaces.map((a) => a.textContent.trim()));
    await ir(page, NAVIDAD);
    const donar = page.locator("a[data-analytics-event=\"clic_donar\"]");
    const conTemporada = await donar.evaluateAll((enlaces) => enlaces.map((a) => a.textContent.trim()));
    expect(conTemporada).toEqual(nombres);
    expect(await page.locator("a[data-analytics-event=\"clic_donar\"] .xmas-regalo-boton").count()).toBe(await donar.count());
  });

  test("Papá Noel vuelve a pasar en la campaña, a la vista (solo en pantallas grandes)", async ({ page }, info) => {
    await ir(page, NAVIDAD);
    const santa = page.locator("#navidad .xmas-santa");
    if (!info.project.name.endsWith("1440")) return expect(santa).toHaveCount(0);
    await page.locator("#navidad").scrollIntoViewIfNeeded();
    await expect(santa).toHaveClass(/xmas-santa--vuela/);
    await expect(santa).toBeInViewport();
    // Vuela detrás del texto de la campaña (no lo tapa): por debajo del contenido en el apilado.
    expect(Number(await santa.evaluate((e) => getComputedStyle(e).zIndex))).toBeLessThan(0);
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
      [...document.querySelectorAll(".xmas-adorno, .xmas-adorno *, .xmas-garland span")].flatMap((n) => [getComputedStyle(n), getComputedStyle(n, "::before"), getComputedStyle(n, "::after")])
        .filter((s) => s.animationName !== "none" && s.animationPlayState !== "paused").length);
    expect(enMovimiento).toBe(0);
  });

  test("en celular los adornos no llevan desenfoques", async ({ page }, info) => {
    test.skip(!info.project.name.endsWith("390"), "solo celular");
    await ir(page, NAVIDAD);
    const desenfoques = await page.evaluate(() =>
      [...document.querySelectorAll(".xmas-adorno, .xmas-adorno *, .xmas-garland span")].flatMap((n) => [getComputedStyle(n), getComputedStyle(n, "::after")])
        .filter((s) => s.filter !== "none" || s.boxShadow !== "none").length);
    expect(desenfoques).toBe(0);
  });
});
