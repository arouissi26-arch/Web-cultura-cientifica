# ÚLTIMA HORA — descobriments del cosmos

Presentación web cinematográfica para Cultura Científica (bachillerato). Un único
plano secuencia en Three.js y GSAP: lunas con océanos, ondas gravitacionales,
las primeras imágenes de agujeros negros y misterios actuales (FRB, LRD y ORC).
Todo el texto visible y el guion están en catalán (`src/content/ca.js`).

- **Guion para los 4 presentadores:** `GUIO.md` (20:00; se genera con `npm run guio`).
- **Comprobación de cada frase con su fuente:** `VERIFICACION.md`.
- **Auditoría antes/después:** `AUDITORIA.md`.
- **Lista para el día de la presentación:** `CHECKLIST-DIA-D.md`.

## Abrir la presentación

Doble clic en **`ULTIMA-HORA.html`**. Es un único archivo con todo dentro y funciona sin
internet desde `file://`. **No** abras `index.html`: es el código fuente.

En la pantalla de inicio, **`T` prueba el ordenador** (2 minutos) y dice si se puede presentar en
3D, si conviene la gama baja o si hay que usar el modo seguro.

## Comandos

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

`npm run build` genera `dist/index.html` y lo copia a `ULTIMA-HORA.html`.
`npm run guio` vuelve a generar `GUIO.md` a partir de `ca.js` y cuenta las palabras.
`npm run stills` vuelve a capturar las imágenes fijas del modo seguro (necesita
Playwright con Chromium; después hay que volver a hacer `npm run build`).
Los vídeos del modo seguro se graban con `scripts/videos.cjs` (necesita `ffmpeg`).

## Controles

| Tecla | Acción |
|---|---|
| `→` / `Espacio` / `↓` / `Enter` / `AvPág` | Siguiente beat |
| `←` / `↑` / `Retroceso` / `RePág` | Beat anterior |
| `1` `2` `3` `4` | Saltar al capítulo |
| `0` / `9` (o `Inicio` / `Fin`) | Principio / créditos finales |
| `F` | Pantalla completa |
| `M` | Silenciar / activar el sonido |
| `+` / `−` | Volumen |
| `T` | En la pantalla de inicio: prueba del ordenador |
| `B` | En la pantalla de inicio: empezar en gama baja |
| `S` | Modo seguro (vídeos e imágenes fijas) / volver al 3D |
| `R` | Ampliar / cerrar la foto real del beat (`Esc` también la cierra) |
| `O` | En el agujero negro (beats disc y m87): girarlo con el ratón (arrastrar) y acercarse con la rueda. `→` continúa la presentación |
| `P` | Vista del presentador: quién habla, guion, sellos, tipo de imagen, fuente, siguiente beat y cronómetros (`0`, con esa ventana delante, los reinicia) |
| Clic, rueda, deslizar o flechas en pantalla | Siguiente / anterior |

**Introducción (45 s con la cuenta atrás):** cualquier tecla la salta. Si en la pantalla de inicio
pulsas `P` (o abres con `?presentacio`), se activa el **modo presentación**:
la intro se reproduce entera y las teclas no la saltan.

Cronómetros de la vista del presentador: el del beat se pone ámbar al pasar del
tiempo objetivo y rojo al pasar del 125 %; el total se pone ámbar si vais más de
30 s por detrás y rojo si pasáis del tiempo total del guion (ahora 19:59; ver `GUIO.md`).

## Calidad gráfica y modo seguro

Durante la carga se hace una prueba de unos 250 ms con la tarjeta gráfica
(`src/core/tier.js`):

| Gama | Qué cambia |
|---|---|
| **Alta** | Resolución nativa (hasta ×2), antialiasing por multimuestreo (×4), todos los efectos. |
| **Media** | Antialiasing SMAA, resolución hasta ×1,25 y un nivel menos de bloom. |
| **Baja** | FXAA, un tope de píxeles para el 3D (el texto va siempre nítido), la mitad de partículas, sin profundidad de campo ni grano, y los efectos de lente solo cuando hacen algo. |
| **Modo seguro** | Sin 3D: vídeos grabados de la propia presentación en los momentos grandes y una imagen fija en los demás. Textos, sellos, fotos, gráficos y sonido, iguales. |

- El modo seguro se activa solo si no hay WebGL 2, si se pierde el contexto
  gráfico o si el ordenador va demasiado lento varios segundos seguidos, incluso con la
  resolución al mínimo. Con `S` se entra y se sale.
- Además, en cualquier gama, si no se llega al ritmo objetivo, la resolución
  baja sola por pasos y vuelve a subir cuando puede.
- Las texturas de los capítulos lejanos se sacan de la tarjeta gráfica (`src/core/memoria.js`).
- Los umbrales de la prueba son **estimaciones**: no se han podido calibrar
  con portátiles reales, solo con un Chromium sin GPU (SwiftShader).

## Parámetros de URL

- `?gamma=alta|mitja|baixa`: fuerza la gama. `?low` equivale a `?gamma=baixa`.
- `?safe`: empieza en modo seguro. `?nosafe`: nunca pasa al modo seguro automáticamente.
- `?presentacio`: modo presentación (la intro no se puede saltar).
- `?nofs`: no pide pantalla completa al empezar.
- `?noshake`: sin sacudidas de cámara (también se quitan solas con «reducir movimiento» del sistema).
- `?debug`: expone `window.__ULTIMA` en la consola.

## Estructura

```
src/
  content/ca.js        texto, guion (say), segundos (sec), sellos, tipos de imagen, fuentes e intro
  content/media.js     fotos reales: misión, fecha, crédito, licencia y URL de origen
  content/gw150914.js  datos reales de GW150914 (GWOSC, CC BY 4.0)
  core/tier.js         detección de la gama
  core/engine.js       renderer, cámara, postprocesado y calidad adaptativa
  core/director.js     línea de tiempo maestra y navegación por beats
  core/storyboard.js   cámara y parámetros de cada beat
  content/estrelles.js catálogo de estrellas reales (Hipparcos), en binario compacto
  scenes/              cosmos (cielo real), un archivo por capítulo, terra.js, pulsar.js y edge.js (esfera de Planck)
  scenes/planeta.js    base común de los astros: mapas, orientación, luz sin aire y corrección de tono
  scenes/europa.js     Europa · gegants.js: Júpiter y Saturno · llunes.js: Io, Encèlad y Tità
  scenes/huygens.js, ligo.js, kilonova.js, eht.js          las cuatro escenas estrella
  scenes/europa-camp.js, espectre.js, clipper.js           capítulo 1
  scenes/mites-ones.js, cataleg.js, collapse.js            Weber y BICEP2, catálogo de fusiones, nacimiento de un agujero negro
  scenes/frb.js, magnetar.js, microones.js, webb.js, punt-vermell.js, orc.js, voyager.js   capítulo 4
  content/fusions.js   masas reales de 350 fusiones (GWOSC)
  core/models.js       modelos 3D de la NASA, materiales y las dos luces · core/ull.js: cálculo de la imagen del EHT
  core/fils.js, ndc.js, crono.js   líneas de campo, colocar objetos en pantalla y reloj de cada escena
  fx/CinemaEffect.js   lente gravitacional, onda de choque, neblina y aberración
  audio/engine.js      dispara muestras sueltas; no hay ningún sonido de fondo (las fabrica scripts/sons.py)
  ui/intro.js          introducción (teletipo, destellos, colapso, título)
  ui/marks.js          sellos de certeza y etiquetas de tipo de imagen
  ui/moments.js        barridos recreación ↔ imagen real, zoom JADES, EHT, FRB, Pale Blue Dot, PREGUNTES?
  ui/gwplot.js         gráficos de GW150914 (simulación y datos reales)
  ui/safe.js           modo seguro · ui/planb.js: sus vídeos, sincronizados · ui/prova.js: prueba del ordenador
  ui/presenter.js      vista del presentador
  assets/media/        fotos reales
  assets/video/        vídeos del modo seguro (VP9, `scripts/videos.cjs`)
  assets/stills/       imágenes fijas del modo seguro (WebP, `npm run stills`)
scripts/guio.mjs       genera GUIO.md
scripts/stills.cjs     captura las imágenes fijas
scripts/revisa.mjs     cuenta palabras y sellos por beat (`npm run revisa`)
scripts/text-sencer.cjs comprueba que el texto termina de aparecer antes de que el beat se pare
scripts/maquetacio.cjs comprueba que nada se corta, se pisa o se lee mal en 5 tamaños (`npm run maquetacio`)
scripts/tex/           genera las texturas a partir de los mapas originales (registra.py averigua el ángulo de una foto)
scripts/models.mjs     prepara los modelos de la NASA · webb-lleuger.mjs aligera el del Webb
scripts/silenci.cjs    mide el sonido de cada beat mientras el presentador habla
scripts/sequencia.cjs  captura una transición en varios segundos
scripts/instant.cjs    captura un beat congelado en un segundo concreto
scripts/planetes.cjs   dibuja cada astro con el ángulo y la luz de una foto real, para compararlos
PER-QUE.md             qué enseña cada beat, por qué importa y a dónde lleva la mirada
```

## Honestidad científica

- **Sellos de certeza** en cada frase: Fet provat (círculo lleno), Hipòtesi
  (medio círculo), Especulació (círculo discontinuo) y Fals (cruz).
  Se distinguen por la forma, no solo por el color.
- **Etiqueta de tipo de imagen** permanente: imagen real (con su color: real,
  falso o infrarrojo), reconstrucción a partir de datos, simulación o metáfora.
- El agujero negro se calcula con trazado de rayos en la métrica de
  Schwarzschild (`scenes/forat-negre.js`): las trayectorias se calculan en una tabla y la tarjeta gráfica
  solo las lee. El disco lleva Doppler y corrimiento gravitacional; su textura es ilustrativa y lo dice.
  En la caída el observador cae de verdad, también dentro del horizonte. No hay rotación (Kerr): ver
  `INVESTIGACION-AGUJERO-NEGRO.md`.
- La llegada al agujero suena con la sonificación real del cúmulo de Perseo (Chandra), con su crédito.
- El final («Fins a la vora i tornada») envuelve el recorrido en una esfera con el mapa real de
  Planck. Etiquetas: «Dades reals (Planck, ESA)» y «Fantasia: no hi ha un "fora"».
- El emborronado de M87* usa el haz del EHT (~20 µas para un anillo de ~42 µas).
- El interferómetro de LIGO exagera el movimiento y lo dice: el real es de unos
  4·10⁻¹⁸ m, unas 400 veces menos que un protón.
- Los datos de GW150914 son los de GWOSC; el retraso Hanford–Livingston es de 6,9 ms.
- **El cómo y el porqué** (petición del profesor): diapositivas `marees` (por qué el océano de
  Europa no se congela), `que-es` (qué es un agujero negro y cómo nace) y `webb` (para qué sirve el
  James Webb, con foto real del telescopio); y frases nuevas en `europa-co2` (espectroscopia),
  `ligo`/`dades` (300 rebotes, por qué dos detectores), `gw170817` (estroncio), `ones-avui` y `frb`
  (para qué sirven). Detalle y fuentes en `AUDITORIA.md`, sección 6.
- Fuentes: `SOURCES` en `ca.js`, en los créditos finales y con enlaces en `GUIO.md`.
