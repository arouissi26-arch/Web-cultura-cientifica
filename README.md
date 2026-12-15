# ÚLTIMA HORA — descobriments del cosmos

Experiencia web cinematográfica para la presentación de Cultura Científica.
Un único plano secuencia en Three.js: la cámara viaja desde las lunas heladas
hasta el borde del universo observable. Todo el texto visible está en catalán
(`src/content/ca.js`). Concepto, paleta y storyboard completos en `CONCEPT.md`.

## Ejecutar en desarrollo

```bash
npm install
```

```bash
npm run dev
```

Abre la URL que muestra Vite (normalmente http://localhost:5173).

## Build offline (para el día de la presentación)

```bash
npm run build
```

Genera **un único archivo** `dist/index.html` (~1,3 MB) con todo dentro:
JavaScript, CSS y tipografías. No necesita internet ni servidor:

- **Opción A:** doble clic en `dist/index.html` (probado en Chrome/Chromium con `file://`).
- **Opción B:** servirlo en local:

```bash
npx serve dist
```

Recomendación: copia `dist/index.html` a un USB y pruébalo en el portátil del
proyector la víspera, con el sonido del aula conectado.

## Controles (modo presentación)

| Tecla | Acción |
|---|---|
| `→` / `Espacio` / `↓` / `Enter` / `AvPág` | Siguiente beat |
| `←` / `↑` / `Retroceso` / `RePág` | Beat anterior |
| `1` `2` `3` `4` | Saltar al capítulo |
| `Inicio` / `Fin` | Principio / créditos finales |
| `F` | Pantalla completa |
| `M` | Silenciar / activar sonido |
| Rueda / trackpad / deslizar | Un gesto = un beat (la inercia del trackpad no salta beats) |
| Flechas en pantalla | Anterior / siguiente (abajo a la derecha, con contador) |
| Clic en la escena | Siguiente beat |

Pulsar «siguiente» durante una transición la termina al momento (no encola beats).
Al pulsar «Prem per començar» se pide pantalla completa. La interfaz y el cursor
se ocultan tras 3 s sin mover el ratón.

El audio (Web Audio, sintetizado, sin archivos) empieza con la primera pulsación
en «Prem per començar».

## Editar nombres y textos

Todo el texto está en `src/content/ca.js`. Cambia `[Nom 1]`…`[Nom 4]` en
`PRESENTERS` y vuelve a hacer `npm run build`.

## Parámetros de URL

- `?low`: calidad reducida (menos partículas, pixel ratio 1). Úsalo si el
  portátil del aula va a tirones.
- `?nofs`: no pide pantalla completa al empezar.
- `?debug`: expone `window.__ULTIMA` en la consola (director, parámetros, motor, audio).

La calidad también se adapta sola: si la media de frame supera ~19 ms, baja el
pixel ratio por pasos (mínimo 0,75).

## Estructura

```
src/
  content/ca.js        todo el texto (catalán) y las fuentes científicas
  core/engine.js       renderer, cámara, postprocesado, calidad adaptativa
  core/director.js     línea de tiempo maestra, navegación por beats (teclas, rueda, táctil)
  core/storyboard.js   cámara y parámetros de cada beat
  core/world.js        posiciones de cada escena en el espacio
  scenes/              cosmos (cielo, estrellas) + un archivo por capítulo
  fx/CinemaEffect.js   lente gravitacional, ondas de choque, neblina, aberración
  audio/engine.js      drones, whooshes, impactos y chirp de LIGO sintetizados
  ui/                  overlay de textos, HUD, cursor magnético, preloader
```

## Honestidad científica

- Los anillos de M87* y Sgr A* son **recreaciones** inspiradas en las imágenes del
  EHT, no las fotografías reales.
- El corte de Europa no está a escala.
- El chirp de LIGO suena **ralentizado**: la señal real subió de 35 a 250 Hz en 0,2 s
  (el propio texto lo indica).
- Cifras y referencias: `SOURCES` en `src/content/ca.js`.
