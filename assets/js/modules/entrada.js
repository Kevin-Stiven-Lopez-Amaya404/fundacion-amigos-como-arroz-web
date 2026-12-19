// Entrada: el video del homenaje a los señores Roa, con «Entrar a la página» para pasar cuando se quiera.
// La decide un script en el <head> (clase con-entrada) para que no parpadee la página: en computador y en celular,
// una vez por sesión, nunca con movimiento reducido, ahorro de datos ni enlace a una sección. Se cierra con «Entrar a la
// página», con Escape, con la rueda del ratón, con «Saltar al contenido» o cuando el video termina.
import { atraparFoco } from "./foco.js";

export function initEntrada() {
  const raiz = document.documentElement;
  const entrada = document.getElementById("entrada");
  if (!entrada || !raiz.classList.contains("con-entrada")) {
    entrada?.remove();
    return;
  }
  entrada.dataset.activa = ""; // apaga el retiro de seguridad del CSS (solo para cuando el JS falla)

  const video = entrada.querySelector("video");
  const entrar = entrada.querySelector("[data-entrar]");
  const sonido = entrada.querySelector("[data-sonido]");
  const control = new AbortController();
  const opciones = { signal: control.signal };
  let soltarFoco = () => {};

  const cerrar = () => {
    control.abort();
    soltarFoco();
    video.pause();
    try {
      sessionStorage.setItem("entrada", "1");
    } catch {
      // Sin almacenamiento (modo privado): la entrada vuelve a salir en la próxima visita, nada más.
    }
    // Solo cambia la entrada, no el <html>: quitar una clase del <html> recalculaba los estilos de toda la página.
    entrada.dataset.cerrada = "";
    document.dispatchEvent(new Event("entrada:cerrada"));
    const quitar = () => {
      video.removeAttribute("src");
      video.load(); // corta la descarga del video
      entrada.remove();
    };
    entrada.classList.add("saliendo");
    entrada.addEventListener("transitionend", quitar, { once: true });
    setTimeout(quitar, 1000);
  };

  // Sin sonido arranca solo (los navegadores no dejan reproducir con sonido sin un gesto); el botón lo activa.
  const pintarSonido = () => {
    sonido.setAttribute("aria-pressed", String(!video.muted));
    sonido.textContent = video.muted ? "Activar sonido" : "Silenciar";
  };
  sonido.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted) video.play().catch(() => {});
  }, opciones);
  video.addEventListener("volumechange", pintarSonido, opciones);
  video.addEventListener("ended", cerrar, opciones);
  // Como en el cine: la imagen sale desde negro y una línea fina abajo avanza con el video.
  video.addEventListener("playing", () => entrada.classList.add("en-curso"), { ...opciones, once: true });
  const progreso = entrada.querySelector(".entrada-progreso");
  video.addEventListener("timeupdate", () => video.duration && progreso.style.setProperty("--avance", String(video.currentTime / video.duration)), opciones);
  entrar.addEventListener("click", cerrar, opciones);
  window.addEventListener("wheel", cerrar, { ...opciones, passive: true });
  document.addEventListener("keydown", (evento) => evento.key === "Escape" && cerrar(), opciones);
  // «Saltar al contenido» también la cierra y lleva al contenido.
  document.querySelector(".skip-link")?.addEventListener("click", cerrar, opciones);

  video.poster = video.dataset.poster;
  video.src = video.dataset.src;
  video.play().catch(() => entrada.classList.add("en-curso")); // si el navegador no deja, queda el póster y el botón

  entrar.focus({ preventScroll: true });
  soltarFoco = atraparFoco(entrada, entrar);
}
