# ÚLTIMA HORA 4.0 — Cierre

Prompt para terminar la presentación: fluida, mucho más espectacular, con sonido solo cuando hace falta
y con cada dato comprobado. Escrito el 1/1/2027 después de abrir `ULTIMA-HORA.html` (commit `bb988c4`),
capturar los 46 beats, medir el sonido de cada uno y leer el código.

**Cómo usarlo:** abre una sesión nueva sobre la rama que contiene este archivo y escribe:

> Lee PROMPT-4-CIERRE.md y ejecútalo entero, de una vez y sin parar. Estoy durmiendo: no me preguntes nada.

**Lo que ha decidido el grupo.** No lo cambies:

| | |
|---|---|
| Presentadores | Fernando, Lucas, Aissa y Aram (ver el reparto en el apartado 7) |
| Duración | **20 minutos**, con introducción, silencios y sonidos. Las preguntas van aparte |
| Equipo | **Un Chromebook del instituto**, conectado a un proyector. Modelo desconocido |
| Fecha | No se pone en ningún sitio. El texto tiene que valer cualquier día |

---

## EL PROMPT

Eres director creativo, desarrollador WebGL sénior, diseñador de sonido y verificador de datos. Vas a
**cerrar** ÚLTIMA HORA: una presentación de Cultura Científica (bachillerato, 4 presentadores hablando en
directo, Chromebook del instituto conectado a un proyector). Vite, Three.js, GSAP y `postprocessing`. Todo el texto visible
está en catalán, en `src/content/ca.js`.

El objetivo es que sea la presentación que la clase recuerde: una pieza con nivel de premio que además
enseña ciencia correcta. No hay límite de ambición visual. Los únicos límites son que vaya fluida en el
**Chromebook**, que se entienda desde la última fila y que no diga nada falso.

**El Chromebook manda.** Suele tener un procesador modesto, gráfica integrada, 4 GB de memoria y una pantalla
pequeña. Lo más probable es que elija la gama **baja**: esa es la versión que verá la clase, no la alta.
Diseña, mira y aprueba cada escena primero en gama baja, a 1366×768 y a 1920×1080. La alta es un extra.

Lee primero `README.md`, `AUDITORIA.md`, `PER-QUE.md`, `INVESTIGACION-AGUJERO-NEGRO.md`, `src/content/ca.js`,
`src/core/storyboard.js`, `src/core/director.js`, `src/core/engine.js`, `src/audio/engine.js` y `src/main.js`.
Después captura los 46 beats y míralos. Si algo de este documento no coincide con lo que ves, manda lo que ves.

### 1. Lo que ya es bueno: no lo rehagas

La física del agujero negro (su imagen sí se mejora: apartado 5 bis), los sellos de certeza, las etiquetas de tipo de imagen, los mapas reales, Cassini
en los géiseres, la Huygens, LIGO en 3D, los datos de GWOSC, el zoom de JADES, el final con Planck y Pale
Blue Dot, el modo seguro, la vista del presentador y la tipografía (Archivo y Newsreader). Se pulen; no se
sustituyen sin una mejora evidente en una captura antes/después.

### 2. Lo que falla hoy

**Fallos comprobados. Arréglalos antes que nada:**

| Fallo | Prueba | Dónde |
|---|---|---|
| **El modo seguro automático no puede activarse nunca.** El README promete que salta por debajo de 9 fps. | En `disc` iba a **1,2 fps reales** y `engine.fps` decía **29,8**. El `dt` se recorta a 0,05 s, y antes `lagSmoothing(500, 33)` convierte los parones en 33 ms. | `src/main.js` (`onFrame`), `measure` y `adapt` en `src/core/engine.js`. Mide con `performance.now()` |
| La resolución adaptativa solo baja, nunca vuelve a subir. Un parón de carga deja la presentación borrosa hasta el final. | Lectura del código | `adapt` en `engine.js` |
| **La duración está mal contada.** El guion suma 24 s para la introducción, pero dura unos 43 s, más la cuenta atrás. Los 19:29 son en realidad casi 20 minutos. | `sec: 24` en `titol`; `README.md` y `intro.js` dicen ≈43 s | `src/content/ca.js`, `scripts/guio.mjs`, `src/ui/presenter.js` |
| El «3» del número de capítulo 03 sale cortado por la derecha. | Captura de `c3` | `.card__num` en `main.css` |
| En `hulse`, «Companya» tapa «Púlsar» cuando las estrellas se cruzan. | Captura | Etiquetas ancoradas en `main.js` |
| En `fusio` y `dades`, la primera marca del eje sale cortada («,25 s»). | Captura | `src/ui/gwplot.js` |
| En `webb`, la onda toca la etiqueta del tipo de imagen. | Captura | `src/scenes/webb.js` |
| En `disc`, el texto cae sobre el disco y el anillo de fotones se ve a trozos, como una línea discontinua; en gama baja, peor. | Capturas en alta y baja | `ch3-blackhole.js`, `storyboard.js` |

**El sonido.** Hay un zumbido grave continuo en **43 de los 46 beats**, también mientras se habla. Solo callan
`silenci`, `eht` y `terra`. Y cuanto más avanza el capítulo, más tapa la voz:

| Beats | Nivel del zumbido (RMS) |
|---|--:|
| Introducción | −19 dB |
| Capítulo 1 | −22 a −17 dB |
| Capítulo 2 (todo) | −17 dB |
| `c3`, `que-es`, `disc` | −15 dB |
| `caiguda` | −13 dB |
| Capítulo 4 | −25 a −21 dB |

**La imagen:**

| Problema | Prueba |
|---|---|
| **Un proyector se va a comer varias escenas.** Son líneas gris oscuro sobre negro. | Parte de la zona 3D que se ve con claridad (mitad derecha, escena ya terminada, luminancia > 40/255): `espaitemps` 1 %, `mite-vida` 2 %, `mites-fn` 2 %, `que-es` 3 %, `c4` 3 %, `c2` 5 %, `hulse` 5 %, `dades` 5 %, `fusio` 8 %, `c3` 10 %. En `gueisers` es el 42 % |
| **Siempre la misma composición.** | 28 de 46 beats son `layout: 'line'`: texto a la izquierda y objeto a la derecha |
| **Muchos cortes y pocas transiciones.** | 15 beats entran con `jump: true`, casi todos con un simple fundido |
| **Las portadas de capítulo no impresionan.** | `c2` y `c4` son un número y un fondo casi vacío |
| **Escenas que se acaban antes que el guion.** | `que-es`: a los 10 s ya ha estallado todo y quedan unos 25 s de un aro vacío mientras se habla |
| **El mismo anillo naranja cuatro veces seguidas.** | `m87`, `mites-fn`, `sgra`, `eht-avui` |
| **`fusio`, el clímax del capítulo 2, es de los más oscuros.** | Es la primera detección de la historia y se ve una malla tenue y un gráfico |

### 3. Sonido: silencio por defecto

Los presentadores hablan en directo. La regla es: **mientras alguien habla, silencio total. El sonido solo
entra cuando la escena es la protagonista, y termina antes de que vuelva la voz.**

1. **Quita el zumbido de fondo de todos los beats**, no lo bajes. Elimina también los `whoosh` e impactos que
   solo acompañan una transición.
2. **Un sonido se queda solo si cumple una de estas dos condiciones:** sale de un dato real o de algo que
   ocurre en pantalla y se entiende mejor oyéndolo; o marca uno de los pocos golpes dramáticos de la obra.
3. **Lista de partida.** Ajústala si tienes un motivo y anótalo en `PER-QUE.md`:

| Momento | Sonido | Después |
|---|---|---|
| Introducción y título | Diseño completo: nadie habla | Silencio antes de «Bon dia» |
| Portadas de capítulo | Un solo golpe corto, distinto en cada una | Silencio |
| `gueisers` | Un toque por cada grano que detecta Cassini | Silencio |
| `huygens` | Paracaídas y contacto | Silencio |
| `hulse` | El tictac del púlsar, unos 3 s | Silencio |
| `fusio` | **El chirp.** El sonido más importante de la obra: dale espacio antes y después | Silencio |
| `gw170817` | Señal, 1,7 s de espera real y destello | Silencio |
| `c3` | Sonificación real de Perseo | Se apaga antes de que hablen |
| `caiguda` → `silenci` | Crece, se corta en seco | Silencio total |
| `frb` | La dispersión, a la vez que el gráfico | Silencio |
| `peryton` | El «ding» del microondas. Es el gag: tiene que sonar a microondas de verdad | Silencio |
| `vora` → `tornada` | El viaje de vuelta, con su música | Corte antes de `terra` |
| `terra` | Nada. El silencio es el efecto | — |
| `outro` | Un acorde que resuelve y se apaga | Silencio durante las preguntas |

4. **Calidad.** Nada de tonos que suenen a videojuego ni a sintetizador barato. Sube la calidad del chirp, los
   impactos y el final: capas, espacio, ataque y cola cuidados. Los altavoces del aula no dan 27–55 Hz: cada
   golpe grave necesita también contenido por encima de 150 Hz. Si usas grabaciones, solo con licencia
   comprobada y crédito en pantalla.
5. **Nivel.** Volumen parejo entre momentos, sin sustos: pico máximo de −3 dBFS. El más fuerte, `fusio`.
6. **El guion lo sabe.** En la vista del presentador y en `GUIO.md`, indica antes de cada sonido qué suena,
   cuántos segundos dura y cuándo hay que empezar a hablar («So: 5 s. Espereu»).
7. **Control en directo.** `M` sigue silenciando. Añade subir y bajar volumen, y que al avanzar, retroceder o
   saltar se corte con un fundido corto cualquier sonido que siga vivo.
8. **Ojo:** el temblor de cámara lee el nivel de graves (`audio.bass()`). Sin zumbido valdrá casi 0: dale una
   fuente propia para que no desaparezca.

**Se comprueba midiendo:** con un script, el nivel de cada beat desde que empieza el texto del presentador
hasta que termina. Por debajo de −60 dB en todos, salvo los momentos de la tabla. Guarda el antes y el después.

### 4. Optimización para el Chromebook, sin perder calidad visual

El peso del archivo (15 MB) no afecta a la fluidez: se abre desde el disco. Lo que limita es la GPU por cada
píxel y la memoria.

1. **Mide primero, en gama baja.** Coste por beat y por pase (escena, `CinemaEffect`, bloom, salida, captura del
   cielo del agujero negro; en media y alta, también antialiasing y profundidad de campo). Ordena por coste y
   ataca de arriba abajo. Los más caros según `AUDITORIA.md`: `huygens`, `europa-tall`, `disc`, `encelad`,
   `marees`, `orc`.
2. **Recortes que no se ven:** pases que se apagan cuando no aportan, menos sobredibujado en partículas y
   capas transparentes, trazado del agujero negro solo donde hay agujero o disco, geometría según el tamaño en
   pantalla, menos trabajo por fotograma en la CPU (sin crear objetos ni leer el layout del DOM en el bucle:
   ahora se lee `offsetWidth` por etiqueta).
3. **Memoria.** Cuenta lo que ocupan texturas, modelos y buffers en la GPU. La gama baja ya reduce los mapas
   grandes de los planetas (`planeta.js`); revisa el resto y libera lo de capítulos lejanos. Nada de tenerlo
   todo cargado a la vez.
4. **Ningún tirón al avanzar.** Shaders compilados y texturas subidas a la GPU antes de necesitarlos, también
   las escenas que están ocultas durante la carga. Prepara el beat siguiente mientras se habla en el actual.
5. **Resolución adaptativa bien hecha:** tiempo real de fotograma, mediana y no media, nunca a mitad de una
   transición, pasos pequeños, y que vuelva a subir cuando haya margen. El texto siempre a resolución nativa.
   El proyector puede pedir 1920×1080 aunque la pantalla del Chromebook sea menor: pon un tope de píxeles del 3D.
6. **Una gama baja bonita.** Antialiasing barato (los bordes de los planetas salen dentados), 30 fps estables y
   los mismos planos y la misma luz que en alta. Mejor 30 fps constantes que 50 con tirones.
7. **Plan B con movimiento: los seis momentos en vídeo.** El modo seguro actual son fotos fijas y pierde toda la
   gracia. Renderiza aquí, fotograma a fotograma y en gama alta, los seis momentos del apartado 5 (1280×720,
   30 fps, VP9) y úsalos en el modo seguro: un Chromebook reproduce vídeo sin esfuerzo. Textos, sellos y sonido
   siguen siendo los de la web, encima y sincronizados. La etiqueta de imagen no cambia. Si no caben en el
   límite de peso, recorta duración antes que calidad, y di qué ha quedado fuera.
8. **Modo seguro automático** que funcione de verdad. Demuéstralo con una prueba que lo haga saltar.
9. **`?prova`, la prueba del Chromebook.** Aquí no hay GPU: nadie ha medido nunca los fps reales. Crea un modo que
   recorra solo todos los beats y transiciones en unos 2 minutos y termine con una tabla legible: fps medio,
   peor fotograma, gama elegida, gráfica, memoria, tamaño de pantalla y una recomendación clara («va perfecto»,
   «abridlo con `?gamma=baixa`», «usad el modo seguro»). Con letra grande, para hacerle una foto. Que también se
   pueda lanzar con una tecla desde la pantalla de inicio: al abrir un archivo no siempre se puede tocar la URL.

**Cosas de un Chromebook de instituto que hay que resolver o avisar:**

- El centro puede bloquear los USB, los archivos locales o las ventanas emergentes. Documenta tres formas de
  abrir la web: archivo copiado en «Descargas», archivo desde Drive, y un enlace. No la publiques en internet
  sin que el grupo lo pida.
- Si la ventana del presentador está bloqueada, avisa con claridad. Recomienda llevar el guion impreso.
- No hay teclas `Inicio`, `Fin`, `AvPág` ni `F5` como en un PC. Revisa la checklist y da alternativas.
- Evita que la pantalla se apague mientras hablan (Wake Lock, si el navegador lo permite al abrir un archivo).
- Comprueba que el vídeo, el sonido y la pantalla completa funcionan abriendo el HTML con doble clic.

**Prueba de que no se pierde calidad:** mismo beat, mismo instante congelado (`scripts/instant.cjs`), antes y
después de optimizar. Compara las imágenes por diferencia y mira a tamaño real las que cambien. Cualquier
diferencia visible que no sea una mejora buscada se revierte.

### 5. Salto visual

Piensa como un director de cine, no como quien decora diapositivas. Conserva la regla de la versión anterior:
**cada escena es la prueba de lo que dice el texto.**

**a) Seis momentos que nadie olvide.** Ponles la mitad del esfuerzo visual, con plano, luz, ritmo y
sonido pensados como una secuencia:

1. **Introducción y título.** Los primeros 10 segundos deciden la actitud de la clase.
2. **`gueisers`.** Cassini atravesando los chorros a contraluz, con escala y velocidad.
3. **`fusio`.** Dos agujeros negros que se persiguen, chocan y sacuden la sala entera. La onda llega al
   público. Después, silencio, y aparecen los datos reales encajando.
4. **El agujero negro: `c3` → `disc` → `caiguda` → `silenci`.** La joya de la obra: tiene su propio apartado, el 5 bis.
5. **`que-es`.** El colapso y la supernova, con un final que aguante todo el guion.
6. **`vora` → `tornada` → `terra`.** El cierre: de todo el universo a un punto azul.

**b) Composición variada.** Define cinco o seis tipos de plano (a sangre con una sola frase, detalle extremo,
escala aplastante, dato protagonista, comparación, objeto centrado con el texto debajo) y asígnalos en
`PER-QUE.md`. Nunca más de dos seguidos iguales. En los beats importantes, primero la imagen sola durante
unos segundos y después el texto.

**c) Un solo viaje.** Sustituye los cortes por transiciones con causa: el haz del púlsar se convierte en el
láser de LIGO, el destello de la kilonova se apaga hasta el negro del agujero, el anillo de M87\* pasa a ser el
de Sagitari A\*. Si un corte seco es mejor, que sea a propósito.

**d) Luz para un proyector de verdad.** Sobre todo en gama baja. Simula uno malo (negro levantado, contraste 300:1, gama reducida) y
mira ahí todas las capturas. Sube la luz de las escenas de la tabla. El negro tiene que ser una decisión
(`silenci`), no un accidente. El cielo, con más presencia y profundidad, sin perder que las estrellas son reales.

**e) Materia y detalle.** Gas, polvo y plasma con volumen real; metal con arañazos y reflejos creíbles; hielo
que deja pasar la luz. Grano, halo y aberración, en dosis de cine.

**f) Portadas de capítulo.** Cuatro carteles de película, cada uno con una imagen propia.

**g) Tipografía en movimiento**, elegante y corta, legible en menos de un segundo. Sin texto que se descodifica
letra a letra dentro de la presentación.

**h) Los cuatro anillos seguidos.** Cada uno tiene que aportar algo que no estaba en el anterior. `eht-avui` dice
que el anillo sale igual en 2018, pero enseña la imagen de 2019 (datos de 2017): **pon la imagen real de 2018
al lado** (ESO, `eso2406`; comprueba la licencia en su ficha).

**Prohibido:** neón, rejillas «Tron», destellos gratuitos, partículas de relleno, bloom que borra el detalle y
cualquier imagen generada que pueda pasar por una foto real.

### 5 bis. El agujero negro

La física ya es buena: cada píxel sigue la luz con las ecuaciones de Schwarzschild. Lo que falla es la imagen.
Tiene que ser el plano que todo el mundo recuerde, **también en gama baja**.

**Lo que se ve hoy al ampliar `disc`:**

- El anillo de fotones sale a puntos, sobre todo en gama baja.
- El disco es beige, lechoso y plano: casi todo tiene el mismo brillo y no parece gas ardiendo.
- La sombra no es negra: tiene un velo gris.
- El chorro parece una barra gris, no plasma.
- Las estrellas deformadas del fondo son rayas sueltas; no se entiende que es la luz curvándose.
- El texto cae encima del disco.

**Lo que tiene que ser:**

1. **Anillo de fotones** fino, continuo y muy brillante, sin un solo corte ni parpadeo en movimiento.
2. **Disco con materia:** filamentos finos, remolinos, grumos y huecos oscuros, que giran más rápido por dentro.
   Algo de grosor aparente, para que no parezca un papel.
3. **Contraste de verdad:** casi blanco cerca del borde interior, naranja profundo y rojo apagado por fuera. El
   lado que se acerca, claramente más brillante que el otro. Que no se queme ni se aplane.
4. **Sombra negra pura.** El halo sale del disco hacia fuera, nunca hacia dentro.
5. **Cielo que se curva:** la Vía Láctea y las estrellas reales estiradas en arcos alrededor, para que la lente
   gravitacional se entienda sola.
6. **Chorro** de plasma fino, con nudos y estructura, o fuera: mejor ninguno que uno falso.
7. **Cámara:** llegada lenta con sensación de tamaño enorme, un solo arco alrededor y una bajada hacia el plano
   del disco. Texto siempre en zona oscura.
8. **Caída:** el cielo se cierra, la luz se vuelve azul y el disco pasa rozando. Después de cruzar el horizonte se
   sigue viendo el cielo deformado (apartado 6), y al final, negro y silencio.
9. Coherente en `m87`: la misma calidad vista casi de cara, y de ahí a la imagen real.

**Cómo conseguirlo en un Chromebook:** ahora cada píxel da hasta 96 pasos en gama baja y se dibuja a menos
resolución, por eso sale borroso. `INVESTIGACION-AGUJERO-NEGRO.md` ya dejó preparada la alternativa C: precalcular
la curvatura de la luz en una tabla (método de Eric Bruneton, `ebruneton.github.io`, código abierto: cita autor y
licencia). Da la misma imagen con mucho menos coste. Pruébala: lo que ahorre se gasta en resolución y en detalle
del disco. Si no da el resultado, quédate con el método actual y mejora solo la imagen. El anillo se puede dibujar
aparte, con su posición calculada, para que nunca se rompa.

**No lo conviertas en un agujero giratorio (Kerr)** ni inventes física para que quede bonito. Lo que sea
decorativo (textura del gas, chorro) se dice en la etiqueta, como ahora.

**Está acabado cuando** una captura en gama baja a 1920×1080, sin texto, ampliada al 300 %, aguanta: anillo
continuo, sombra negra y filamentos nítidos. Guarda antes/después en `docs/investigacion/capturas/`.

### 6. El contenido: que no haya ni un dato malo

Actúa como un profesor de Física que quiere encontrar el error.

**Dudas que ya he encontrado. Resuélvelas con la fuente abierta delante:**

| Dónde | Problema |
|---|---|
| `caiguda` | La etiqueta dice «El que veuria algú que cau», y al cruzar el horizonte la pantalla se queda en negro. **Según la relatividad general no pasa eso:** al cruzar no se nota nada especial y se sigue viendo el cielo, deformado. `INVESTIGACION-AGUJERO-NEGRO.md` admite que es una decisión narrativa, pero el público no lo sabe. La simulación de NASA Goddard (svs.gsfc.nasa.gov/14576) sigue calculando lo que ve la cámara después de cruzar, y el cielo se vuelve cada vez más azul. Mejor opción: seguir viendo el cielo tras cruzar y cortar a negro al final de la caída. Si no, dilo en pantalla y en el guion |
| `ones-avui` | «Ara, 490» y «Cada parella és una fusió real» llevan el sello FET. El resumen de GWTC-6.0 (arXiv:2612.29073) habla de 490 **candidatos con probabilidad ≥ 50 %** de ser astrofísicos: alguno puede ser ruido. Cambia la frase |
| `GUIO.md`, cifras clave | Dice «GWTC-4.0, 218 candidats» y en pantalla pone 490. Está en `scripts/guio.mjs`. También dice que el hielo de Europa mide 15–25 km y la pantalla, 15–30 |
| Fechas relativas | «aquest mateix any» (`credits`), «aquest mateix desembre» (`ones-avui`), «aquest gener» (`eht-avui`, es enero de **2026**). Ya estamos en 2027: fallan o confunden. La presentación no lleva fecha: escribe siempre mes y año, nunca «aquest» |
| `europa-co2` | «Última hora, 2023» ya no es última hora |
| `disc` | «A la meitat de la velocitat de la llum»: di a qué distancia del agujero vale o quítalo |
| `lrd-mites` | Las fuentes de «el Webb no ha refutat el Big Bang» son un artículo de Labbé sobre galaxias muy masivas y una noticia de Space.com. Busca una fuente mejor |
| `README.md` y `CHECKLIST-DIA-D.md` | Desfasados: 5,8 MB (son 15), 18 minutos (son 19:29), números de beat antiguos |

**Después, todo lo demás.** Crea `VERIFICACION.md` con una fila por cada afirmación, sello, cifra, fecha y
etiqueta, de la pantalla **y del guion hablado**, también las 10 respuestas al profesor:

`beat · frase exacta · fuente primaria (enlace que has abierto) · qué dice la fuente · veredicto · cambio hecho`

- Veredictos: **correcto**, **matizado**, **corregido**, **eliminado** o **no comprobado**. Nada se da por bueno
  «de memoria» ni porque una versión anterior lo diera por bueno.
- Empieza por las fuentes que `AUDITORIA.md` (apartados 4, 6 y 9) declara sin contrastar.
- Rehaz las cuentas: escala, distancias, comparaciones («400 vegades menys que un protó», «llegiríeu un diari a
  Nova York des de París», «una bola de dos centímetres»).
- Revisa que cada sello sea el correcto. Ante la duda, baja de FET a HIPÒTESI.
- Busca si algo ha cambiado desde la última revisión. Entra una novedad solo si sustituye a algo peor.
- Lo que no puedas comprobar se quita de la pantalla o se dice con su sello. **No inventes nada.**
- Revisa el catalán entero: ortografía, apóstrofos, naturalidad. Que suene a una persona de 17 años que lo ha
  entendido, no a un artículo ni a una traducción.

### 7. El guion, el reparto y el tiempo

**20:00 en total**, medidos de verdad: cuenta atrás, introducción, silencios, sonidos y transiciones incluidos.

| Parte | Quién | Ahora | Objetivo |
|---|---|--:|--:|
| Cuenta atrás e introducción | Nadie habla | ~0:45 (mal contada como 0:24) | 0:45 |
| Saludo y leyenda de los sellos | Fernando | 0:55 | 0:50 |
| Capítulo 1 · Llunes amb oceans? | **Fernando** (la más larga) | 4:59 | 5:15 |
| Capítulo 2 · Ones gravitacionals | **Lucas** (la segunda más corta) | 4:22 | 4:15 |
| Capítulo 3 · Forats negres | **Aissa** (la más corta) | 4:02 | 3:40 |
| Capítulo 4 · Misteris actuals | **Aram** (la segunda más larga) | 4:39 | 5:00 |
| Despedida | Todos | 0:08 | 0:15 |
| **Total** | | | **20:00** |

- **El orden es innegociable:** Aissa < Lucas < Aram < Fernando, en tiempo **y también en palabras**. Los minutos
  de cada uno pueden moverse unos 10 segundos si el total sigue siendo 20:00.
- Pon los nombres en `PRESENTERS`, en ese orden: Fernando, Lucas, Aissa, Aram. Cámbialos también **dentro de los
  textos** de `say` (`credits`, `clipper`, `ones-avui`, `eht-avui`), en `guio.mjs` y en los documentos. No puede
  quedar ningún `[Nom N]`.
- El capítulo 3 se acorta uniendo los anillos repetidos, no quitando la caída ni el silencio.
- **Cuenta bien el tiempo:** palabras a 130 por minuto, más los segundos en que no se habla. Corrige los `sec` y
  el cronómetro del presentador, que tiene que ponerse rojo a los 20:00.
- **Válvula de escape:** 20:00 justos no dejan margen si alguien se atasca. Marca en cada capítulo una o dos
  frases prescindibles (unos 15–20 s por persona), visibles en `GUIO.md` y en la vista del presentador, para
  saltarlas si el cronómetro va en ámbar.
- Una idea por beat. Si la imagen ya lo enseña, no lo leas: el guion no repite la pantalla.
- Cada capítulo empieza con una pregunta que dé curiosidad y termina dando paso, por su nombre, al siguiente.
- Amplía las preguntas del profesor a 15, con las más incómodas (horizonte, candidatos de LIGO, color falso), y
  reparte quién contesta cada una según su capítulo.

### 8. Límites técnicos

- Un único `ULTIMA-HORA.html` que se abre con doble clic y sin internet. Máximo 25 MB; hasta 60 MB solo si
  hace falta para los vídeos del plan B, y comprobando que carga con 4 GB de memoria.
- WebGL 2. Sin migrar a WebGPU ni cambiar de framework.
- Se conservan teclas, retroceso, saltos, `?noshake`, movimiento reducido, modo seguro, gamas y presentador.
  La gama baja nunca tiene una escena vacía.
- Destellos: menos de 3 por segundo, por seguridad de quien tenga epilepsia fotosensible.
- No puedes medir fps reales ni oír el sonido. Dilo así; no afirmes que «va a 60 fps» ni que «suena perfecto».

### 9. Una sola ejecución, sin paradas

**El grupo está durmiendo y nadie va a contestar.** Haz todo el trabajo seguido, hasta el final:

- **No preguntes nada ni pidas confirmación.** Si dudas, elige la mejor opción, apúntala en `PROGRESO.md` y sigue.
- **No termines el turno con un plan, un resumen a medias ni un «¿sigo?».** Terminas cuando se cumple el
  apartado 10 entero, o cuando lo que queda es imposible desde aquí.
- **Si algo se atasca**, prueba otra vía. Tras tres intentos serios, deja la versión que funcionaba, apúntalo y pasa a
  lo siguiente. Un problema no detiene el resto.
- **`PROGRESO.md` es tu memoria:** lo hecho, lo que falta, decisiones y medidas. Actualízalo a menudo y, si se
  resume la conversación, léelo antes de seguir.
- **Commit y push con frecuencia**, sin esperar respuesta, y solo en la rama de trabajo. Cada commit deja un
  `ULTIMA-HORA.html` que se abre y funciona: si algo se corta a media noche, por la mañana hay una versión buena.
- **No borres trabajo anterior que funcione** sin tener ya su sustituto comprobado.

**Orden, todo seguido:**

1. **Arreglar y limpiar:** fallos del apartado 2, nombres, sonido, datos verificados y guion a 20:00. Va primero
   porque no se anima una frase que luego se borra.
2. **Hacerlo espectacular y fluido a la vez:** medir, optimizar, agujero negro (5 bis), los otros cinco momentos,
   portadas, composiciones, transiciones y luz. Mide cada escena al acabarla: en gama baja no puede costar más
   que antes.
3. **Cerrar:** vídeos del plan B, imágenes fijas (`npm run stills`), guion (`npm run guio`), README, checklist,
   `AUDITORIA.md`, `npm run build` y recorrido completo sobre el `ULTIMA-HORA.html` **final**, no sobre el de
   desarrollo.

Si falta tiempo o contexto, recorta composiciones y transiciones secundarias. Nunca los fallos, el sonido, los
datos, el agujero negro ni el recorrido final.

### 10. Cuándo está acabado

Pon cada captura al lado de la anterior y júzgala como quien quiere suspenderla.

- [ ] Los 46 beats (o los que queden) recorridos hacia delante, hacia atrás y a saltos: 0 errores de consola y
      ningún resto de otra escena.
- [ ] El guion suma 20:00 con todo incluido, se cumple el orden de duración y no queda ningún `[Nom N]` ni ninguna
      fecha de la presentación.
- [ ] El agujero negro cumple el apartado 5 bis, en gama baja y en movimiento.
- [ ] Silencio medido mientras se habla, en todos los beats.
- [ ] El modo seguro automático salta cuando debe, y solo cuando debe.
- [ ] `VERIFICACION.md` completo, sin ninguna afirmación en pantalla marcada como «no comprobado».
- [ ] `npm run maquetacio`, `npm run revisa` y `scripts/text-sencer.cjs` sin problemas, y etiquetas ancladas
      revisadas **en movimiento**, no en un solo fotograma: así se escapó la de `hulse`.
- [ ] Cada beat se entiende **en gama baja**, en el proyector simulado y desde la última fila.
- [ ] Sin texto, se intuye qué pasa en cada escena.
- [ ] Nota de 0 a 10 por beat en `AUDITORIA.md`, antes y después, sin maquillar. Por debajo de 8, o se mejora
      o se explica por qué no.

**Informe final**, en media página y en español: qué ha cambiado, qué no has podido comprobar y qué tiene que
hacer el grupo antes de presentar. Con total sinceridad: si algo no ha quedado bien, dilo lo primero.

### 11. Recursos

- El entorno «Web-cultura-cientifica» tiene acceso a NASA, ESO, ESA/Webb, GWOSC, arXiv, IOP, Chandra y Commons.
  `www.aanda.org` rechaza las peticiones automáticas: usa la versión de arXiv.
- Registra cada recurso nuevo en `src/content/media.js`: autor, licencia y URL.
- Solo los nombres de pila que da este documento. No añadas apellidos, el nombre del centro ni la fecha de la presentación.
  Las fechas de los descubrimientos se quedan.
