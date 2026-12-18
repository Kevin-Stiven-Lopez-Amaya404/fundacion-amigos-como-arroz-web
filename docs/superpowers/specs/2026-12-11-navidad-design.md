# Navidad en toda la landing · diseño (HU29)

Aprobado por el usuario el 2026-12-11.

## Intención

Que en temporada la landing se sienta Navidad de punta a punta: Papá Noel, renos, luces, regalos y adornos, con
animaciones. El usuario lo pidió así: «santaclos renos todo lo que sea navidad… con animaciones».

## Metas

- Papá Noel con trineo y renos que cruza la foto del inicio al entrar y otra vez al bajar, con estela de estrellas.
- Tira de luces de colores que parpadean en la parte de arriba del inicio.
- Gorrito navideño en las etiquetas «■ Nombre» y estrellas que brillan en los títulos.
- Esferas que cuelgan y se balancean en Programas, Impacto e Informes; las cifras con lazo de regalo.
- Campaña `#navidad`: un reno que asoma, regalos que se abren y campanas en la cuenta regresiva.
- Botones de Donar y del contacto: un regalo que se agita al pasar el mouse.
- La nieve sigue como hoy, solo sobre las fotos.

## Lo que no se hace

- No se cambia ni se borra ningún texto.
- No hay música.
- No se rediseña el sitio en rojo y verde: el rosa y el amarillo del logo siguen siendo la base.
- No se usan personajes ni imágenes de marcas (nada de Coca-Cola ni de películas). Los dibujos son SVG propios.

## Lo que lo haría fallar

- Que tape texto, botones o formularios.
- Que el sitio se ponga lento en un celular de gama media: la portada no debe bajar de su medición actual en
  Lighthouse móvil.
- Que algo navideño quede a la vista fuera de temporada.

## Restricciones

- Todo va en la capa de temporada: `assets/js/seasonal.js`, `assets/js/modules/temporada.js`,
  `assets/css/seasonal/navidad.css` y elementos con `data-season-only="navidad"`. Se enciende sola del 15 de
  noviembre al 6 de enero; `?temporada=navidad` y `?temporada=off` siguen funcionando.
- Las animaciones usan GSAP, que ya carga diferido en la portada, o CSS; no se agrega ninguna dependencia.
- Con `prefers-reduced-motion: reduce` los dibujos se ven quietos. En celular, menos elementos y sin
  desenfoques.
- Los adornos son decorativos (`aria-hidden="true"`, sin foco) y respetan la CSP (sin scripts en línea).
- Pruebas actuales en verde (`npm test`, `check`, `lint`, `test:e2e`), con y sin temporada.

## Enfoques considerados

| Enfoque | Qué cuesta | Decisión |
|---|---|---|
| **A. Ampliar la capa de temporada** con SVG propios y GSAP/CSS | Hay que dibujar los SVG | **Elegido**: se apaga sola, no toca la marca y no suma peso |
| B. Rediseñar todo el sitio en rojo y verde | Hay que deshacerlo a mano en enero; tapa la marca | Descartado |
| C. Animaciones 3D o Lottie compradas | Pesadas en celular, nueva dependencia, licencias | Descartado |

## Lo que queda al criterio de quien lo construye

- El trazo exacto de los SVG y en qué secciones van las esferas.
- Los tiempos de cada animación, dentro del estilo de `DESIGN.md` (salida `expo.out`).
- Si un adorno complica el rendimiento o tapa contenido en algún ancho, se quita de ese ancho.
