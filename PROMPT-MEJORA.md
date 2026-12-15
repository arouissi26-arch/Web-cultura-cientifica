# ÚLTIMA HORA 2.0: investigación + prompt de mejora

Este documento tiene tres partes:

1. **Diagnóstico honesto** de lo que falla ahora en la web.
2. **Investigación**: imágenes reales (NASA, ESA, JPL, EHT, LIGO, JWST), modelos 3D oficiales y datos nuevos verificados.
3. **El prompt**, listo para copiar y pegar en Claude Code.

---

## 1. Diagnóstico (qué falla ahora)

He leído el código (`src/core/director.js`, `src/core/storyboard.js`, `src/main.js`, `src/styles/main.css`, `src/content/ca.js`):

> **Estado (actualizado):**
> - **Hecho:** navegación por pasos; pantalla completa sin franjas; texto sobre naves procedurales (cofia, placa, Cassini, paracaídas de Huygens, tubo de LIGO, antena EHT, CHIME con revelado «dispersado», parasol del JWST, Disco de Oro); 16 fotos reales con crédito e ID, zoom con R; texturas reales de Júpiter y Saturno y del anillo; anillos de M87* y Sgr A* con las imágenes del EHT; beats nuevos (Europa Clipper, GW250114); vista de presentador (P) con notas; build offline de un archivo (~4 MB).
> - **Hecho también:** agujero negro de Schwarzschild por trazado de rayos (geodésicas de fotones, sombra, anillo de fotones, Doppler relativista, corrimiento gravitacional, cielo real lensado desde un cubemap); cámaras por trayectorias (órbitas con slerp y arcos de grúa Bézier, deterministas al rebobinar); intro de lanzamiento (plano general con la llama, acercamiento, apagado del motor y grabado del título).
> - **Pendiente:** modelos GLB oficiales de NASA (las naves son procedurales); LOD. (Las ondas gravitacionales ya eran cuadrupolares, a 2× la frecuencia orbital.)

| Problema | Por qué pasa | Solución |
|---|---|---|
| Si haces scroll, avanzas demasiado | Las flechas ya existen, pero la rueda mueve **libremente** la línea de tiempo con Lenis (`director.lenis`, `#scroll-track`). Con un trackpad, la inercia salta 3 o 4 beats de golpe. | Quitar el scroll libre. Cada gesto de rueda o de trackpad avanza **un solo beat** y se bloquea hasta que acaba la transición. |
| Las franjas negras limitan mucho | El parámetro `P.bars` dibuja franjas 2.39:1 (`.bar--top`, `.bar--bottom`, `--bar`) y el HUD vive dentro de ellas. | Pantalla completa real (100vw × 100dvh), sin franjas. El HUD pasa a ir encima de la escena, con un degradado muy suave. |
| El texto queda feo flotando en el espacio | Todo el texto es HTML encima del canvas (`#stage`), sin ninguna relación con la escena. | **Texto diegético**: el texto forma parte del mundo, sobre naves e instrumentos reales (detalles más abajo). |
| Todo es inventado | El `ROLL_END` lo dice: «Totes les imatges són recreacions». Los anillos del EHT también son recreaciones. | Usar **fotos reales** con su crédito y alternar entre recreación 3D e imagen real. |

---

## 2. Concepto nuevo: «Cada missatge viatja en una nau real»

La idea no es «un cohete con un cartel que va avanzando». Es esta:

> **Cada frase de la presentación está escrita sobre un objeto real que la humanidad ha enviado o construido para mirar el cosmos.** Y no es una ocurrencia: tiene precedentes reales. La placa de las Pioneer, el Disco de Oro de las Voyager y la placa de tantalio de Europa Clipper, que lleva grabado un poema de Ada Limón y la palabra «agua» en más de 100 idiomas, son mensajes escritos en naves.

Cada capítulo tiene un portador distinto, y la forma del texto imita la física del capítulo:

| Momento | Portador real del texto | Cómo aparece el texto | Imagen real que se revela |
|---|---|---|---|
| Título | **Falcon Heavy con Europa Clipper** (lanzamiento: 14 oct. 2024) | «ÚLTIMA HORA» pintado en la cofia como si fuera la decoración de la misión. Las dos mitades de la cofia se separan (pasa en la realidad) y dejan ver la sonda. | — |
| 01 Europa | **Placa de Europa Clipper** (tantalio, ~18 × 28 cm) | Texto **grabado en metal** con un shader de reflejos de grabado láser. La cámara pasa rasante por la placa. | Galileo PIA19048, Juno PIA25330 |
| 01 Encèlad | **Cassini** | Etiquetas de hardware de vuelo: cintas rojas «REMOVE BEFORE FLIGHT» (existen de verdad) con el *kicker* y letras estarcidas en el cuerpo de la nave. | Cassini PIA12733 (chorros a contraluz) |
| 01 Tità | **Sonda Huygens** (aterrizó el 14 ene. 2005) | El texto está **impreso en el paracaídas** mientras la sonda baja entre la niebla naranja. | Huygens PIA07232 (primera foto en color del suelo) |
| 02 Ones | **LIGO Hanford** (brazos de 4 km) | El texto va sobre los túneles de hormigón de los brazos, visto desde arriba como una foto aérea. En la fusión, **la propia onda (el chirp) dibuja la fecha**. | Foto aérea de LIGO Hanford |
| 03 Forats negres | **Las antenas del EHT** (ALMA, APEX y otras) alrededor de un globo terrestre | **Una palabra pintada en la parte de atrás de cada antena.** La cámara salta de antena en antena y la frase se forma recorriendo la Tierra. | — |
| 03 Caiguda | El horizonte de sucesos | El texto está en 3D y **la lente gravitacional lo estira y lo curva** (espaguetificación tipográfica). | — |
| 03 M87* / Sgr A* | Una **placa fotográfica en una mesa de luz** | La imagen real del EHT llega línea a línea, como la telemetría, con su sello de crédito. | EHT eso1907a, eso2208 |
| 04 FRB | **CHIME** (cilindros semitubulares en Canadá) | **Texto dispersado**: las letras llegan con retraso siguiendo la curva de dispersión de un FRB real (las frecuencias bajas llegan más tarde). Es ciencia hecha tipografía. | Foto aérea de CHIME |
| 04 LRDs | **JWST** | El texto se proyecta en las 5 capas del parasol. **Los 18 espejos hexagonales muestran las 6 imágenes reales** de los Little Red Dots. | Webb «Little Red Dots» (ene. 2025) |
| 04 ORCs | **ASKAP / MeerKAT** | Los anillos de radio se dibujan en el cielo y el texto sigue la circunferencia. | ORC1, MeerKAT (con permiso, ver licencias) |
| Final | **Voyager 1 y el Disco de Oro** | «…més preguntes trobem. Preguntes?» grabado en la tapa del disco con el estilo de sus pictogramas. Luego aparece el Pale Blue Dot real. | PIA14113, PIA23645 |

### La mecánica estrella: «Recreació ↔ Imatge real»

En cada beat que tiene foto real, la escena 3D se encuadra **igual que la foto** (corte coincidente) y luego la foto real se «descarga» de arriba abajo, línea a línea, como llegaban de verdad las imágenes de las sondas. Aparece un sello como este:

```
IMATGE REAL · Galileo (NASA/JPL-Caltech/SETI Institute) · 1998 · PIA19048
```

Con la tecla `R` el presentador alterna entre recreación e imagen real. Así se cumple el principio del proyecto, **ninguna cifra inventada**, y se lleva a las imágenes: **ninguna imagen sin etiquetar**.

---

## 3. Investigación: imágenes reales verificadas

> **Aviso honesto:** he comprobado con búsquedas que estas imágenes **existen** y que las páginas oficiales son las que pongo. **No** he podido descargarlas desde este entorno, porque la red no permite nasa.gov, eso.org ni similares. Las URLs son **de página**, no de archivo directo. El agente que implemente debe descargarlas, comprobar la resolución y confirmar la licencia en cada página.

### Capítulo 1: Llunes amb oceans

| Imagen | Qué es | Crédito | Página |
|---|---|---|---|
| **PIA19048**, «Europa's Stunning Surface» | Color aproximado al del ojo humano, reprocesado en 2014 con datos de Galileo de finales de los 90. Es la vista en color de más resolución de la mayor parte de Europa. | NASA/JPL-Caltech/SETI Institute | https://www.jpl.nasa.gov/images/pia19048-europas-stunning-surface/ |
| **PIA25330** | Primera imagen del sobrevuelo cercano de Juno (29 sept. 2022, a ~352 km de la superficie) | NASA/JPL-Caltech/SwRI/MSSS | https://www.jpl.nasa.gov/images/pia25330-first-image-of-europa-from-junos-close-flyby/ |
| **PIA25334** | Europa vista por JunoCam (procesada por Björn Jónsson), ~1 km/píxel | NASA/JPL-Caltech/SwRI/MSSS/Björn Jónsson | https://www.jpl.nasa.gov/images/pia25334-junocam-image-of-europa-from-flyby/ |
| **Placa de Europa Clipper** | Placa de tantalio: el poema «In Praise of Mystery» de Ada Limón por dentro y las ondas de «agua» en 103-104 idiomas por fuera (las fuentes de NASA no coinciden en la cifra) | NASA/JPL-Caltech | https://europa.nasa.gov/spacecraft/vault-plate/ |
| **PIA12733**, «Highlighting Plumes» | Al menos 4 chorros de hielo de agua en el polo sur de Encèlad, fase de 174° | NASA/JPL/Space Science Institute | https://www.jpl.nasa.gov/images/pia12733-highlighting-plumes/ |
| **PIA07758 / PIA07759**, «Fountains of Enceladus» | Primeros chorros a contraluz (nov. 2005) | NASA/JPL/Space Science Institute | https://science.nasa.gov/photojournal/fountains-of-enceladus |
| **PIA07232**, «First Color View of Titan's Surface» | La superficie de Titán desde la Huygens (14 ene. 2005). Los «guijarros» del centro miden ~15 y ~4 cm. | ESA/NASA/JPL/University of Arizona | https://science.nasa.gov/photojournal/first-color-view-of-titans-surface/ |
| **PIA21923**, «Seeing Titan with Infrared Eyes» | Seis vistas globales de Titán en infrarrojo, hechas con 13 años de datos de VIMS | NASA/JPL-Caltech/University of Nantes/University of Arizona | https://science.nasa.gov/photojournal/seeing-titan-with-infrared-eyes |
| **PIA17172**, «The Day the Earth Smiled» | Saturno a contraluz (19 jul. 2013), con la Tierra como un punto entre los anillos. Ideal para la transición a Saturno. | NASA/JPL-Caltech/SSI | https://www.jpl.nasa.gov/images/pia17172-the-day-the-earth-smiled |

### Capítulo 2: Ones gravitacionals

| Imagen | Qué es | Crédito | Página |
|---|---|---|---|
| **ligo20150731f / ligo20150731d** | Fotos aéreas del detector de Hanford (hasta 3456 × 2304 px) | Caltech/MIT/LIGO Lab | https://www.ligo.caltech.edu/WA/image/ligo20150731d |
| **ligo20160211a** | Gráfica de la señal de GW150914, presentada el 11 feb. 2016 | Caltech/MIT/LIGO Lab | https://www.ligo.caltech.edu/images (galería) |

**Dato nuevo verificado (opcional):** **GW250114** (enero de 2025) es la señal de ondas gravitacionales más clara registrada hasta ahora (relación señal/ruido de ~80). El artículo, publicado en *Physical Review Letters* en septiembre de 2025, confirma la ley de áreas de Hawking: el área del horizonte final es mayor que la suma de las iniciales. Masas: ~33,6 + 32,2 masas solares. Fuente: https://arxiv.org/abs/2509.08054

### Capítulo 3: Les primeres fotos de forats negres

| Imagen | Qué es | Crédito | Página |
|---|---|---|---|
| **eso1907a** | Primera imagen de M87* (10 abr. 2019) | EHT Collaboration | https://www.eso.org/public/images/eso1907a/ |
| **eso2208-eht-mwa** | Primera imagen de Sgr A* (12 may. 2022). Es la media de miles de imágenes reconstruidas con métodos distintos. | EHT Collaboration | https://www.eso.org/public/images/eso2208-eht-mwa/ |
| **eso2208-eht-mwh** | Sgr A* con un fondo más amplio de la Vía Láctea | EHT Collaboration | https://www.eso.org/public/images/eso2208-eht-mwh/ |

Con esto el README puede dejar de decir «los anillos son recreaciones» y **enseñar las fotos de verdad**, que es el sentido del capítulo («les primeres fotos»).

### Capítulo 4: Misteris actuals

| Imagen | Qué es | Crédito | Página |
|---|---|---|---|
| **Little Red Dots (NIRCam)** | 6 LRDs en una cuadrícula de 2 × 3 (ene. 2025). Según RUBIES, muchos podrían ser agujeros negros en crecimiento, aunque sigue en debate. | NASA, ESA, CSA, STScI, Dale Kocevski (Colby College) | https://esawebb.org/images/littlereddots/ |
| **Foto aérea de CHIME** | El radiotelescopio que detectó el FRB del magnetar SGR 1935+2154 (28 abr. 2020) | Richard Shaw/UBC/CHIME Collaboration | https://www.nasa.gov/universe/nasa-missions-help-pinpoint-the-source-of-a-unique-x-ray-radio-burst |
| **ORC1 (MeerKAT + DES)** | La mejor imagen de un Odd Radio Circle (2022) | **© Jayanne English (U. Manitoba)**, EMU team | https://www.csiro.au/en/news/All/News/2022/March/Astronomers-reveal-best-image-yet-of-mysterious-ORCs-in-space |

### Final

| Imagen | Qué es | Crédito | Página |
|---|---|---|---|
| **PIA14113** | La tapa del Disco de Oro de las Voyager | NASA/JPL-Caltech | https://www.jpl.nasa.gov/images/pia14113-voyagers-special-cargo-the-golden-record/ |
| **PIA21740** | Ingenieros colocando la tapa del disco en la Voyager 1 (1977) | NASA/JPL-Caltech | https://science.nasa.gov/photojournal/voyager-installing-the-golden-record/ |
| **PIA23645**, «Pale Blue Dot Revisited» | La Tierra como un punto azul pálido (reprocesada en 2020). No la he verificado con una búsqueda específica: hay que confirmarla. | NASA/JPL-Caltech | https://photojournal.jpl.nasa.gov/catalog/PIA23645 |

### Modelos 3D oficiales (gratis, NASA)

| Modelo | Formato | Página |
|---|---|---|
| Juno | GLB (~8,8 MB) y USDZ | https://science.nasa.gov/resource/juno-3d-model |
| Cassini (Assembly) | GLB (~2,4 MB). Es fiel, pero no lleva las mantas térmicas doradas: hay que añadirlas con material. | https://nasa3d.arc.nasa.gov/detail/cassini-assy |
| Europa Clipper | Varios GLB por subsistema | https://science.nasa.gov/missions/europa-clipper/europa-clipper-resources/ |
| Repositorio completo | Réplica en GitHub | https://github.com/nasa/NASA-3D-Resources |
| Centro de recursos 3D | Voyager, Hubble, Webb y otros (hay que comprobar cada modelo) | https://science.nasa.gov/3d-resources/ |

Texturas de planetas basadas en datos de NASA: **Solar System Scope** (licencia CC BY 4.0, citar «Solar System Scope»). Júpiter está a 4096 × 2048 como máximo; no te fíes de la etiqueta «8k». https://www.solarsystemscope.com/textures/

### Licencias (resumen honesto)

- **NASA / JPL:** en general sin copyright en EE. UU. y de uso libre en educación, citando «NASA/JPL-Caltech». **Los logotipos de NASA no se pueden usar** (el «meatball», el «worm» ni el sello) sin permiso. Ojo: no hay que pintar el logo en el cohete. Fuentes: https://www.nasa.gov/nasa-brand-center/images-and-media/ y https://www.jpl.nasa.gov/jpl-image-use-policy
- **ESO / EHT:** las imágenes de ESO suelen ser CC BY 4.0, pero hay que comprobarlo en cada página y citar «EHT Collaboration».
- **LIGO:** citar «Caltech/MIT/LIGO Lab». No he verificado la política exacta: hay que mirarla en la galería.
- **CHIME:** crédito «Richard Shaw/UBC/CHIME Collaboration». No he verificado la licencia.
- **ORC1:** **tiene copyright** (© Jayanne English). Para una presentación de clase con crédito suele ser aceptable, pero **no es de uso libre**. Si se publica la web, hay que pedir permiso o sustituirla por una recreación etiquetada.

### Otros datos verificados que se pueden añadir

- **Europa Clipper** se lanzó el 14 oct. 2024 en un Falcon Heavy y empezará a orbitar Júpiter el **11 abr. 2030**. Más de 2,6 millones de nombres viajan en un microchip junto al poema.
- **JUICE** (ESA) se lanzó el 14 abr. 2023 y llegará a Júpiter en **julio de 2031**.
- **Dragonfly**, un dron de rotores con energía nuclear, tiene ventana de lanzamiento del 5 al 25 jul. **2028** y llegará a Titán en **2034**.
- **Encèlad:** los artículos de 2006 en *Science* ya interpretaban los chorros como géiseres alimentados por agua bajo presión.

---

## 4. EL PROMPT (copiar y pegar en Claude Code)

````
Eres un director creativo y desarrollador senior de experiencias WebGL. Vas a
rehacer a fondo la web "ÚLTIMA HORA" de este repositorio (Vite + Three.js +
GSAP + postprocessing; todo el texto visible está en catalán en
src/content/ca.js). Es una presentación de clase de Cultura Científica que se
proyecta en un aula con un portátil normal. Antes de tocar nada, lee
CONCEPT.md, README.md, PROMPT-MEJORA.md, src/core/director.js,
src/core/storyboard.js, src/main.js, src/ui/overlay.js y src/styles/main.css.

OBJETIVO: que sea espectacular, que el público flipe, pero sin inventar nada.
Todo lo que parezca real debe ser real o estar etiquetado como recreación.

YA HECHO (no lo rehagas, solo revísalo; ver también «Estado» arriba: naves, fotos, presentador): navegación por pasos sin
Lenis (un gesto de rueda = un beat, "siguiente" durante una transición la
termina, swipe táctil, flechas y contador en pantalla), pantalla completa sin
franjas (HUD superpuesto que se oculta a los 3 s, title cards con escombrada
de luz y fundido breve en lugar de franjas, FOV que se adapta a 16:10 y 4:3)
y petición de pantalla completa al pulsar "Prem per començar" (?nofs la
desactiva). Código: src/core/director.js, src/core/engine.js (fitFov),
src/main.js, index.html, src/styles/main.css.

═══ 1. NAVEGACIÓN TIPO DIAPOSITIVAS (prioridad máxima) ═══
- Elimina el scroll libre por la línea de tiempo (Lenis y #scroll-track). La
  rueda ya no mueve el cabezal de forma continua.
- Un gesto de rueda o trackpad = UN beat. Acumula deltaY hasta un umbral
  (~60 px), dispara un solo paso e ignora la rueda hasta que termine la
  transición y pasen ~250 ms sin eventos (para absorber la inercia del
  trackpad de Mac).
- Si se pulsa "siguiente" durante una transición, salta al final de esa
  transición. No encoles varios beats.
- Teclas: → ↓ Espacio AvPág Enter = siguiente; ← ↑ RePág = anterior; 1–4 =
  capítulo; Inicio/Fin; F = pantalla completa; M = sonido; R = alternar
  recreación / imagen real; P = vista del presentador (ver punto 7).
- Mando de presentación: muchos envían AvPág/RePág o flechas. Que funcione.
- Táctil: swipe horizontal o vertical con umbral.
- Flechas en pantalla abajo a la derecha, finas, semitransparentes, con
  cursor magnético. Contador "07 / 29" y una barra de progreso por capítulo.
- Precarga los recursos del beat siguiente para que nunca dé tirones.

═══ 2. PANTALLA COMPLETA REAL, SIN FRANJAS ═══
- Elimina las franjas 2.39:1 (P.bars, .bar--top, .bar--bottom, --bar) y su
  animación en las title cards. Para la transición entre capítulos, usa otra
  cosa (un barrido de luz, el destello de un motor, un fundido a negro).
- El canvas ocupa 100vw × 100dvh. Ajusta la cámara y el FOV según el aspect
  ratio (16:9, 16:10 y 4:3 de proyector) para que nada importante se corte.
- El HUD (marca, presentador, capítulo, progreso, botones) va superpuesto,
  con un degradado muy sutil arriba y abajo, y se oculta solo tras 3 s sin
  mover el ratón. El cursor también se oculta.
- Al pulsar "Prem per començar", pide pantalla completa (requestFullscreen
  dentro del mismo gesto del usuario) y gestiona el error si el navegador
  la deniega.

═══ 3. TEXTO DIEGÉTICO: "CADA MISSATGE VIATJA EN UNA NAU REAL" ═══
El texto ya NO flota en HTML encima del espacio. Vive sobre objetos reales de
la escena. Usa troika-three-text (texto SDF nítido en 3D; se empaqueta sin
internet) o CanvasTexture sobre mallas. Mantén una copia del texto en el DOM,
visualmente oculta, para accesibilidad (aria-live).
Portadores (los detalles y precedentes reales están en PROMPT-MEJORA.md):
- Título: un Falcon Heavy con "ÚLTIMA HORA" pintado en la cofia como decoración
  de misión. La cofia se abre en dos mitades y aparece Europa Clipper.
  NO uses logotipos de NASA ni de SpaceX (necesitan permiso).
- Europa: texto GRABADO en la placa de tantalio de Europa Clipper (es real:
  la sonda lleva un poema grabado). Material metálico con un normal map de
  grabado, reflejos anisotrópicos y la cámara pasando rasante.
- Encèlad: Cassini (modelo GLB oficial de NASA). El kicker va en una cinta
  roja "REMOVE BEFORE FLIGHT" que ondea; la frase, estarcida en el cuerpo.
  Añade mantas térmicas doradas, que el modelo no trae.
- Tità: la sonda Huygens bajando entre la niebla naranja, con el texto
  impreso en el paracaídas.
- Ondas: el texto va sobre los túneles de hormigón de los brazos de 4 km de
  LIGO, vistos desde arriba. En la fusión, el chirp dibuja la fecha
  "14·09·2015" con su propio trazo.
- EHT: un globo terrestre con antenas en sus emplazamientos reales (ALMA y
  APEX en Chile, JCMT/SMA en Hawái, IRAM en Pico Veleta, LMT en México, SPT
  en el Polo Sur, SMT en Arizona). Una palabra en la parte de atrás de cada
  antena; la cámara vuela de antena en antena formando la frase.
- Caída al horizonte: el texto en 3D se deforma con la lente gravitacional
  que ya existe en CinemaEffect (las letras se estiran y se curvan).
- FRB: los cilindros de CHIME. El texto llega con DISPERSIÓN: cada letra con
  un retraso según la curva ν⁻² de un FRB real, como un barrido en
  frecuencia. Añade en pantalla la nota "Així arriba un FRB: les freqüències
  baixes, més tard."
- LRDs: el JWST. El texto se proyecta en las 5 capas del parasol, y los 18
  espejos hexagonales muestran las imágenes reales de los Little Red Dots.
- Final: Voyager 1. "…més preguntes trobem. Preguntes?" grabado en la tapa
  del Disco de Oro, con el estilo de sus pictogramas.
Reglas tipográficas: mantén Archivo y Newsreader. Contraste mínimo de 4.5:1
contra el objeto (añade un fondo, una sombra o una placa si hace falta).
Tamaño mínimo equivalente a ~4vw en pantalla, porque se tiene que leer desde
la última fila. Máximo dos líneas por frase.

═══ 4. IMÁGENES REALES: "RECREACIÓ ↔ IMATGE REAL" ═══
- Descarga las imágenes de la tabla de PROMPT-MEJORA.md desde sus páginas
  oficiales (NASA/JPL Photojournal, ESO, esawebb.org, ligo.caltech.edu).
  Usa solo esas fuentes. NUNCA generes ni inventes imágenes que parezcan
  fotos. Si una no se puede descargar, dímelo en vez de sustituirla.
- Guárdalas en public/media/ (WebP o AVIF, como mucho 2560 px de lado) y crea
  src/content/media.js con id, archivo, título, misión, fecha, crédito
  exacto, licencia y URL de la página de origen.
- En cada beat con foto, la escena 3D se encuadra igual que la foto y la
  imagen real se revela línea a línea, de arriba abajo, como una descarga de
  telemetría, con un ruido de escaneo suave en el audio. Sello en esquina:
  "IMATGE REAL · Galileo · NASA/JPL-Caltech/SETI Institute · 1998".
- Las recreaciones llevan siempre la etiqueta "Recreació".
- Capítulo 3: ahora sí, enseña las fotos reales del EHT (M87* 2019 y Sgr A*
  2022). Actualiza README.md y ROLL_END: ya no "totes les imatges són
  recreacions". Separa la lista en "Imatges reals" (con créditos) y
  "Recreacions".
- La imagen de ORC1 tiene copyright (© Jayanne English). Úsala solo con su
  crédito y avísame, o sustitúyela por una recreación etiquetada.

═══ 5. MODELOS 3D OFICIALES ═══
- Usa los GLB gratuitos de NASA (Cassini, Juno, Europa Clipper y, si existen,
  Voyager y JWST en science.nasa.gov/3d-resources o en
  github.com/nasa/NASA-3D-Resources). Optimízalos con gltf-transform (Draco
  o meshopt, texturas KTX2 o WebP) y que ninguno pese más de 3 MB.
- Texturas de planetas basadas en datos de NASA: Solar System Scope (CC BY
  4.0, con crédito en los créditos finales).
- Lo que no exista como modelo (Huygens, Falcon Heavy, antenas, CHIME),
  modélalo con geometría procedural fiel a las fotos reales.

═══ 6. MODELOS 3D: SUBIR EL NIVEL A "DOCUMENTAL DE NATIONAL GEOGRAPHIC" ═══
Ahora los planetas parecen procedurales (las bandas de Júpiter son ruido,
Europa tiene grietas dibujadas a mano). Hay que llevarlos a fotorrealismo
con datos reales:
- Texturas reales: Júpiter (mapa basado en Cassini/Juno, Solar System Scope
  CC BY 4.0, 4K como máximo), Europa (mosaico global de Galileo/Voyager del
  USGS), Saturno + anillos con canal alfa real (los huecos como la división
  de Cassini se tienen que ver), Encèlad (mosaico global de Cassini), Tierra
  para el globo del EHT (Blue Marble y Black Marble de NASA, de dominio
  público). Verifica la fuente y la licencia de cada mapa y anótalas en
  media.js.
- Iluminación física: una sola luz dura del Sol, casi sin luz ambiente (en el
  espacio las sombras son negras), tone mapping AgX o ACES, terminador
  nítido, Fresnel en los bordes.
- Atmósferas con shader de dispersión (borde Rayleigh): Júpiter suave, Titán
  con una neblina naranja gruesa que tapa la superficie (es real: por eso la
  Huygens tuvo que bajar a verla).
- Sombras reales: los anillos proyectan sombra sobre Saturno y Saturno sobre
  los anillos.
- Relieve: normal maps derivados de altimetría o de las propias fotos, y
  grietas de Europa con algo de profundidad, no pintadas.
- Naves (GLB de NASA): material de mantas térmicas MLI doradas y plateadas
  con arrugas (normal map + anisotropía), paneles solares con la rejilla de
  células y un leve iridiscente, antenas con el blanco mate real. Cassini
  lleva 3 RTG: brillo térmico sutil, nada de "llamas".
- Agujero negro: sustituye la aproximación por un shader de ray marching con
  métrica de Schwarzschild (o un raytracer de geodésicas precalculado en una
  LUT): sombra, anillo de fotones, disco visto por arriba y por abajo por la
  curvatura de la luz y beaming Doppler (un lado más brillante, como en la
  imagen del EHT). Etiquétalo como "Simulació".
- Fusión de LIGO: la malla de espacio-tiempo es un campo de alturas con las
  dos masas, y las ondas salen a DOS VECES la frecuencia orbital (radiación
  cuadrupolar, es física real). La frecuencia del chirp sonoro tiene que
  salir de la misma variable que la órbita.
- LIGO: la L con proporciones reales, los tubos de vacío y el terreno
  desértico de Hanford.
- LOD por distancia, instancing para las partículas y un presupuesto de
  3 MB por modelo y 4K por textura.

═══ 7. CINEMÁTICAS DE VERDAD ═══
Ahora la cámara va casi siempre en línea recta con una curva de aceleración.
Tiene que parecer rodado por un director de fotografía:
- Cada transición es un PLANO diseñado: encuadre inicial, encuadre final,
  movimiento (dolly, grúa, órbita, push-in, travelling lateral, barrido
  rápido), duración y sincronía con el audio. Escríbelo primero como tabla
  en CONCEPT.md y después impleméntalo.
- Trayectorias con splines (CatmullRomCurve3) y velocidad con ease propio
  (CustomEase): anticipación al arrancar y un pequeño asentamiento al llegar.
  El objetivo (lookAt) va por su propia curva, ligeramente retrasado.
- Lenguaje de óptica: distancias focales equivalentes (24/35/85 mm),
  enfoques que pasan del texto grabado al planeta del fondo (rack focus),
  profundidad de campo solo en los planos cortos.
- Vibración con ruido (Perlin o simplex), no Math.random: fuerte en el
  despegue y en la fusión, nula en el espacio profundo.
- Desenfoque de movimiento por velocidad, destello anamórfico del Sol, rayos
  volumétricos a través de la niebla de Titán y polvo de lente muy sutil.
- Cinemática de apertura (unos 12 s, se puede saltar con →): la cuenta atrás
  del preloader enlaza con la ignición del Falcon Heavy. Después, separación
  de los dos propulsores laterales, separación de la cofia y la sonda
  desplegando los paneles solares. Antes de poner cifras (motores, tamaño de
  los paneles), verifícalas en fuentes de NASA o SpaceX.
- Transiciones entre capítulos con motivo físico: Saturno eclipsando al Sol
  (encuadre de "The Day the Earth Smiled") → bajada de la Huygens por la
  niebla → la niebla se vuelve la malla violeta del espacio-tiempo → el
  destello de la fusión → viaje hasta M87 → la sombra que se traga la
  pantalla → el campo profundo del JWST → el alejamiento final hasta la
  Voyager.
- Cortes coincidentes entre 3D y foto real: el último fotograma 3D tiene la
  misma composición que la foto que se revela.
- Ritmo: los momentos estrella duran el doble y el resto es ágil. Ninguna
  transición normal dura más de 6 s.
- Accesibilidad y mareo: horizonte estable, roll como mucho de 3°, y con
  prefers-reduced-motion todo se convierte en fundidos.
- Todo sigue siendo saltable y reversible con las flechas, y volver atrás
  nunca reproduce sonidos de golpe.

═══ 8. QUE SEA UNA LOCURA (sin perder rigor) ═══
- Un único momento estrella por capítulo. Lo demás, sobrio.
- Escala real: en el viaje a Saturno, muestra un contador de distancia y de
  tiempo de luz ("La llum triga 1 h 20 min a arribar aquí").
- Transiciones entre capítulos con motivo físico: la estela del Falcon
  Heavy, la niebla de Titán disolviéndose en la malla de espacio-tiempo, el
  destello de la fusión, la sombra del agujero negro tragándose la pantalla.
- Parallax sutil con el ratón (cámara ±1°), polvo en primer plano y
  aberración cromática ligada a la velocidad de la cámara.
- El audio existente se mantiene. Añade el escaneo de la imagen real y un
  "clac" metálico al aparecer cada texto grabado.
- Datos nuevos, verificados, para un beat opcional "Última hora de veritat":
  GW250114 (la señal más clara hasta ahora, confirma la ley de áreas de
  Hawking, PRL 2025); Europa Clipper llegará el 11 abr. 2030; JUICE, en julio
  de 2031; Dragonfly se lanzará en julio de 2028 y llegará a Titán en 2034.
  Redáctalos en catalán y añade sus fuentes a SOURCES.

═══ 9. VISTA DEL PRESENTADOR ═══
- Tecla P: abre una segunda ventana (window.open + BroadcastChannel) con el
  beat actual, el siguiente, notas del orador (nuevo campo "notes" en cada
  beat de ca.js) y un cronómetro. Así se proyecta una pantalla y la otra
  queda en el portátil.

═══ 10. RENDIMIENTO Y DÍA DE LA PRESENTACIÓN ═══
- Mantén ?low y la calidad adaptativa. Debe ir a 60 fps en un portátil con
  gráfica integrada en 1080p.
- Carga diferida de modelos e imágenes por capítulo y libera la memoria de
  los capítulos lejanos.
- El build ya no puede ser un solo HTML de 1,3 MB por las imágenes. Genera
  dist/ (index.html + media/) que funcione con doble clic desde file://
  (bundle IIFE, sin fetch de archivos locales: carga las imágenes como <img>
  o con TextureLoader desde rutas relativas y compruébalo en Chrome) y con
  `npx serve dist`. Presupuesto total: menos de 60 MB.
- prefers-reduced-motion: sin parallax ni sacudidas, con fundidos simples.

═══ 11. PROCESO ═══
1. Primero dame un plan corto: los archivos que vas a tocar y las
   dependencias nuevas (troika-three-text, @gltf-transform/cli).
2. Implementa por fases y verifica cada una con Playwright: haz capturas de
   cada beat a 1920×1080 y 1280×800 y revisa la consola sin errores.
   Fase A: navegación + pantalla completa (YA HECHA, solo revísala).
   Fase B: texto diegético. Fase C: imágenes reales y créditos.
   Fase D: modelos 3D fotorrealistas. Fase E: cinemáticas (primero la
   tabla de planos y después el código). Fase F: vista del presentador y
   build offline.
3. Sé honesto: si algo no se puede hacer o una imagen no se puede
   descargar, dilo. No pongas datos, fechas ni imágenes que no estén en las
   fuentes.
4. Haz commits pequeños por fase con mensajes claros.
````

---

## Fuentes consultadas

- Placa de Europa Clipper: https://europa.nasa.gov/spacecraft/vault-plate/ · https://science.nasa.gov/blogs/europa-clipper/2024/10/14/in-praise-of-mystery-a-poem-for-europa/
- Llegada de Europa Clipper: https://www.jpl.nasa.gov/press-kits/europa-clipper/mission/
- JUICE: https://www.cosmos.esa.int/web/juice/mission-calendar · https://astrobiology.nasa.gov/missions/juice/
- Dragonfly: https://science.nasa.gov/missions/dragonfly/nasas-dragonfly-rotorcraft-mission-to-saturns-moon-titan-confirmed/
- GW250114: https://arxiv.org/abs/2509.08054
- EHT: https://www.eso.org/public/news/eso1907/ · https://www.eso.org/public/news/eso2208/
- LRDs: https://science.nasa.gov/centers-and-facilities/goddard/newfound-galaxy-class-may-indicate-early-black-hole-growth-webb-finds
- ORC1: https://www.csiro.au/en/news/All/News/2022/March/Astronomers-reveal-best-image-yet-of-mysterious-ORCs-in-space
- FRB del magnetar: https://www.nasa.gov/universe/nasa-missions-help-pinpoint-the-source-of-a-unique-x-ray-radio-burst
- Disco de Oro: https://www.jpl.nasa.gov/images/pia14113-voyagers-special-cargo-the-golden-record/
- Modelos 3D: https://science.nasa.gov/3d-resources/ · https://github.com/nasa/NASA-3D-Resources
- Uso de imágenes de NASA: https://www.nasa.gov/nasa-brand-center/images-and-media/ · https://www.jpl.nasa.gov/jpl-image-use-policy
- Texturas de Solar System Scope (licencia): https://doc.qt.io/qt-6/qt3d-attribution-solar-system-scope.html
