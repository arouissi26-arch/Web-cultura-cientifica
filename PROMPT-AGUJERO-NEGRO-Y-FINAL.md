# PROMPT: el agujero negro como atracción principal y un final brutal

Copia todo lo que hay debajo de la línea y pégalo en Claude Code (o en otra IA con acceso al repositorio).

Se puede usar solo o después de `PROMPT-MEJORA-2.md`. Si se usan los dos, **este manda** en todo lo que tenga que ver con el capítulo 3 (agujeros negros) y con el final.

---

## Contexto

Trabajas en «ÚLTIMA HORA», una web-presentación cinematográfica en Three.js + GSAP para la asignatura de Cultura Científica (bachillerato, Cataluña). Dura como máximo 20 minutos. Todo el texto visible va en **catalán**. Habla conmigo en español y sé totalmente sincero: si algo no sale bien o no se puede hacer, dilo.

El objetivo oficial del trabajo pide, entre otras cosas, **distinguir imágenes reales, reconstrucciones plausibles y pura fantasía**, y **distinguir hechos probados, hipótesis, especulaciones y falsedades**. Todo lo espectacular que hagas tiene que respetarlo: cada plano lleva su etiqueta honesta («Simulació física», «Reconstrucció a partir de dades», «Imatge real», «Fantasia / metàfora»).

Lee primero:
- `src/scenes/ch3-blackhole.js`: disco de partículas, trazado de rayos de Schwarzschild, anillos del EHT.
- `src/core/engine.js`: postprocesado (bloom, grano con `NoiseEffect` al 0,14, viñeta) y el *rig* de cámara con `shake` y `breathe`.
- `src/fx/CinemaEffect.js`: lente, ondas de choque, aberración.
- `src/core/storyboard.js`: beats `c3`, `disc`, `eht`, `caiguda`, `silenci`, `m87`, `sgra`, `allunyament`, `outro` y `roll`.
- `src/audio/engine.js`, `src/ui/overlay.js`, `src/content/ca.js`, `src/content/media.js` y `README.md`.

Lanza la web y haz capturas con Playwright de todos los beats del capítulo 3 y del final, a 1366×768 y a 1920×1080, **antes** de tocar nada.

## Lo que quiero

1. **El agujero negro tiene que ser la atracción principal de la presentación.** El momento que la clase recuerde. Que alguien diga «hala» en voz alta.
2. **Un final que sea una locura**, a la altura del agujero negro.
3. **Nada de ruido feo ni de vibraciones cutres.** Si la cámara tiembla, que sea un temblor de cine, no una cámara que tiembla por error.

## Diagnóstico actual (verifícalo tú)

### Agujero negro

- **Es bueno, pero se puede llevar mucho más lejos.** Ahora mismo:
  - el trazado de rayos de Schwarzschild calcula la sombra, el anillo de fotones, el Doppler y el corrimiento al rojo, y curva el cielo de fondo a partir de un cubemap;
  - pero el disco de acreción mezcla **dos sistemas**: un disco de partículas (22.000 o 44.000 puntos) y el disco del trazado de rayos.
- **Ruido visible en las capturas:**
  - **puntos sueltos de las partículas dibujados dentro de la sombra negra**: físicamente es imposible y se nota mucho de cerca;
  - **bordes pixelados**: el trazado se hace a un 55 % de resolución (45 % en gama baja) y luego se amplía sin un buen reescalado;
  - **grano de película** (`NoiseEffect` al 0,14) encima de todo, que en la sombra negra se convierte en «nieve»;
  - con el disco de partículas a distancia, parpadeo y *aliasing* (puntos que se encienden y apagan).
- **La vibración:**
  - el `shake` suma senos de alta frecuencia (23-61 Hz) a la **posición** de la cámara;
  - además hay una «respiración» y el ratón mueve la cámara, también en los beats con texto.
  
  Revisa cómo queda en movimiento real (graba vídeo con Playwright). Si parece un temblor nervioso o mareante, rehazlo (ver Tarea 3).
- **Le falta espectáculo:**
  - no gira (Schwarzschild, sin espín);
  - no tiene chorro;
  - la caída hacia el horizonte dura 5,4 s y no se aprovecha;
  - el paso de la simulación a la foto real del EHT es un corte, cuando podría ser el momento más didáctico y bonito de toda la presentación.
- **Precisión:** el texto «D'aquí, ni la llum en surt» aparece sobre la sombra. La sombra es unas 2,5 veces mayor que el horizonte (por cómo se curva la luz). Dilo bien.

### Final

- **Alejamiento:** la foto real de la Voyager (el punto azul pálido) se ve tan pequeña que **no se ve la Tierra**.
- **Outro «Preguntes?»:** el Disco de Oro queda pequeño en la **esquina inferior izquierda**, con el 80 % de la pantalla en negro. Es el plano más flojo de la web.
- **Créditos (`roll`):** en mi prueba, al saltar con `Fin`, la pantalla se quedaba **en negro** y no se veían ni los nombres ni las fuentes. Compruébalo y arréglalo, porque las fuentes visibles cuentan para la nota.

## Investigación obligatoria (antes de programar)

Investiga y resume en `INVESTIGACION-AGUJERO-NEGRO.md` (con enlaces) qué han hecho los mejores y qué se puede traer a WebGL en un portátil normal. Como mínimo, mira estas referencias y **verifica que existen y qué dicen**:

- **Jean-Pierre Luminet (1979):** la primera imagen simulada de un agujero negro con su disco, hecha a mano.
- **Interstellar / DNEG:** el paper «Gravitational lensing by spinning black holes in astrophysics, and in the movie *Interstellar*» (James, von Tunzelmann, Franklin y Thorne, *Classical and Quantum Gravity*, 2015). Qué simplificaron para que quedara bonito (quitaron el Doppler y el corrimiento) y qué pasa si los pones. Para la clase es un buen ejemplo de «fantasia vs. física».
- **NASA Goddard:** las visualizaciones de Jeremy Schnittman (2019) y la de **caer dentro de un agujero negro** (NASA, 2024). Son la referencia para la caída.
- **Las simulaciones GRMHD del EHT** comparadas con la imagen real de M87*, y cómo se ve una simulación «emborronada» a la resolución del EHT (unos 20 microsegundos de arco).
- **Las sonificaciones de la NASA (Chandra):**
  - del agujero negro del cúmulo de Perseo, que son ondas de presión reales pasadas a frecuencias audibles;
  - y de M87*.
  
  Verifica la licencia (la NASA suele permitir el uso educativo). Si se pueden usar, son **sonido de datos reales** de un agujero negro, con su etiqueta «Sonificació de dades reals».
- **Trazadores de rayos abiertos** de Schwarzschild y de Kerr en GLSL o WebGL (shadertoys conocidos, repos de GitHub). Mira cómo integran la geodésica, cómo hacen el disco volumétrico y cómo eliminan el ruido. **No copies código sin licencia compatible**: cita y adapta.
- **Técnicas para eliminar el ruido en tiempo real:**
  - acumulación temporal (TAA) con un pequeño *jitter* de ruido azul;
  - reescalado con conciencia de bordes;
  - *dithering* para evitar las bandas de color en los degradados oscuros.

Con eso, propón **2 o 3 maneras** de rehacer el agujero negro, con un fotograma de maqueta de cada una, y sigue con la de más impacto que llegue a **30 fps en gama baja**.

## Tarea 1: un agujero negro de otro nivel

Requisitos (elige el cómo; justifica lo que descartes):

1. **Un solo disco, trazado de verdad.**
   - Elimina el disco de partículas, o como mínimo que **nunca** se dibuje dentro de la sombra ni por delante de donde no toca.
   - El disco va todo dentro del trazado de rayos: volumétrico o de lámina fina con turbulencia animada (filamentos y grumos que giran más rápido cerca del centro, con velocidad de Kepler).
   - Temperatura que cambia con el radio (perfil tipo Novikov-Thorne, aproximado, y dilo), con color de cuerpo negro.
   - Brillo relativista correcto: intensidad ∝ g⁴, con g = el factor Doppler × el gravitacional. Así un lado brilla mucho más que el otro.
2. **Anillo de fotones nítido**, con los subanillos (n = 1 y n = 2) que se vean en el plano cercano.
3. **Espín (Kerr), si es viable.**
   - Un modo con rotación que deforme la sombra (aplanada de un lado) y arrastre el disco.
   - Si no lo puedes hacer físicamente correcto y fluido, **no lo pongas**. Dime por qué.
4. **Chorro relativista** (M87* tiene uno de verdad, de miles de años luz): sutil, volumétrico, que salga de los polos. Etiqueta: «Simulació. El raig és real; aquesta imatge, no».
5. **Cero ruido feo:**
   - acumulación temporal o reescalado de calidad, para que no haya bordes pixelados;
   - grano **desactivado o casi** sobre el agujero negro (el negro de la sombra tiene que ser negro de sala de cine);
   - *dithering* para que no aparezcan bandas en los degradados.
   
   Compara capturas ampliadas al 300 % antes y después.
6. **Gama baja:** conserva la esencia (sombra, anillo, lente del fondo de estrellas, Doppler) bajando la resolución interna, el número de pasos o con una tabla de lente precalculada. Nunca a tirones. Mide los fps en cada beat.

## Tarea 2: la secuencia «atracción principal» (unos 75-90 segundos en total)

Rehaz los beats del capítulo 3 como una **secuencia de cine** en la que el agujero negro es el protagonista. Mi propuesta (mejórala):

1. **Llegada.** Desde lejos solo se ve una estrella que se deforma: el fondo se curva antes de que veas nada. Luego aparece el disco. Sonido: un rumor grave que crece.
2. **Vuelta alrededor.** La cámara orbita y pasa de verlo **de canto** (el disco «doblado» por encima y por debajo de la sombra, como en *Interstellar*) a verlo **de cara** (un anillo, como M87*). Así se explica sin palabras por qué M87* se ve como un donut.
3. **Momento interactivo (opcional, con tecla).** Con una tecla (por ejemplo, `O`), el presentador puede **girar el agujero negro con el ratón** en directo durante unos segundos. Efecto «wow» para la clase. Al pulsar `→` sigue la presentación. En gama baja, que funcione igual.
4. **La caída** (inspirada en la visualización de la NASA de 2024):
   - el cielo se comprime en un círculo cada vez más pequeño detrás de ti y se desplaza al azul;
   - el disco envuelve toda la pantalla;
   - cruzas el horizonte → **silencio total y negro**.
   
   Etiqueta: «Simulació física». Respeta `prefers-reduced-motion` (versión sin destellos ni sacudidas).
5. **De la simulación a la foto real.** El momento más importante para la nota:
   - la simulación nítida, vista de cara, **se emborrona en directo hasta la resolución real del EHT** y se transforma en el anillo naranja borroso de M87*;
   - etiquetas: «Simulació» → «Resolució de l'EHT» → «Reconstrucció a partir de dades»;
   - la clase entiende por qué la foto real es borrosa y por qué aun así es un hito.
6. **M87\* y Sgr A\*.** Las dos reconstrucciones reales, grandes. Añade la última hora verificada del EHT (polarización de Sgr A* en 2024, observaciones de M87* de años distintos que muestran el mismo anillo): verifica qué se ha publicado.
7. **Sonido.** Si la licencia lo permite, la sonificación real de la NASA (Perseo o M87*) en algún momento, con su etiqueta. Si no, el sintetizador actual, mejorado: un rumor que sube y un corte seco en el horizonte.

Comprueba que el texto se lee en todo momento: contraste alto, nunca encima del disco brillante sin un degradado detrás y nunca desenfocado.

## Tarea 3: la vibración, bien hecha

Si la cámara tiembla, tiene que ser un temblor **de cine**, no una cámara que tiembla por error:

- **Modelo de «trauma»**: la intensidad sube de golpe en el impacto y baja suave; el temblor es ∝ trauma².
- **Ruido suave de baja frecuencia** (Perlin o *simplex*, unos 2-12 Hz), no senos rápidos.
- **Sobre todo rotación** (pequeños giros y alabeo), poca traslación.
- **Sincronizado con el subgrave del audio:** el temblor sigue al sonido, no va por su cuenta.
- **Nunca** mientras haya texto que leer, ni en los beats tranquilos. La «respiración» y el movimiento con el ratón, mínimos o nulos en los beats con texto.
- **Usos justificados:**
  - la fusión del capítulo 2;
  - la caída hacia el horizonte (temblor creciente que se corta en seco en el silencio);
  - el clímax del final.
- **Alternativa más elegante al temblor:** pulsos de distorsión de lente gravitacional en pantalla (ya existe `CinemaEffect`). Úsala donde quede mejor que el temblor.
- Se desactiva con `prefers-reduced-motion` y con un parámetro de URL (`?noshake`).

Graba con Playwright un vídeo corto (o una secuencia de fotogramas) de la caída antes y después, y dime si marea.

## Tarea 4: un final que sea una locura (máximo 60-75 s, sin contar los créditos)

El final tiene que estar a la altura del agujero negro y cerrar la presentación con un «uau» antes del «Preguntes?».

**Investiga antes cómo cierran** las mejores piezas de divulgación y diseño. Por ejemplo:
- *Powers of Ten* (Eames, 1977);
- *Cosmos* de Carl Sagan y el discurso del punto azul pálido;
- las visualizaciones del universo observable del AMNH (*Digital Universe*);
- el mapa del fondo cósmico de microondas de Planck (ESA): **datos reales** del borde del universo observable.

Propón **3 finales**, con 2-3 fotogramas de maqueta cada uno, y quédate con el más potente que funcione en gama baja. Te dejo la idea que más me gusta (mejórala):

**«Fins a la vora i tornada»**
1. **Al borde.** El alejamiento actual sigue hasta que el universo observable es una esfera y aparece el **mapa real de Planck** como su piel.
   - Etiqueta: «Dades reals (Planck, ESA)».
   - La vista «desde fuera» es fantasía, porque no hay un fuera: etiqueta «Fantasia: no hi ha un "fora"». Así se enseña el criterio 4 hasta el último segundo.
2. **Vuelta a casa a toda velocidad.** La cámara da media vuelta y vuelve a cruzar, en unos 8-10 segundos, los momentos estrella de la presentación en orden inverso:
   - los puntos rojos del Webb;
   - el destello de un FRB;
   - el agujero negro (pasando rozando el anillo de fotones, con la lente curvando la pantalla);
   - la onda de LIGO que hace temblar la imagen;
   - los géiseres de Encèlad;
   - Júpiter.
   
   Todo con sonido sincronizado, cada vez más rápido.
3. **Frenazo.** Silencio. Un único píxel azul en negro: **la Tierra en la foto real de la Voyager**, ampliada y señalada con una marca fina. Texto: «Som aquí.» Etiqueta: «Imatge real (Voyager 1, 1990)».
4. **Cierre.**
   - «Com més lluny mirem… més preguntes trobem.»;
   - después, **«PREGUNTES?»** enorme y centrado, a pantalla completa, con el campo de estrellas latiendo muy suave;
   - el sonido resuelve el acorde que empezó en la intro, para que la presentación se cierre como un círculo.
5. **Créditos** que se vean bien (arregla el negro), con las fuentes legibles y la leyenda de etiquetas.

Requisitos del final:
- Máximo 60-75 s antes de «Preguntes?», porque cuenta dentro de los 20 minutos.
- El «Preguntes?» se queda quieto todo lo que haga falta, sin bucles que distraigan durante el turno de preguntas.
- Se puede saltar o avanzar con las teclas en cualquier momento.
- 30 fps en gama baja; si no, simplifica.
- Ninguna imagen sin su etiqueta y ninguna cifra sin fuente.

## Reglas

- **Física honesta.** Todo lo que se presente como «Simulació física» tiene que estar calculado de verdad o con una aproximación que expliques en un comentario del código y en el guion. Lo que sea decorativo se etiqueta como fantasía.
- **Ninguna cifra inventada.** Fuente primaria para cada dato nuevo (paper, NASA, ESA, EHT) y con fecha. Si la red bloquea una fuente, pídeme que la permita; no rellenes con la memoria.
- **Mantén:**
  - el build de un solo archivo `ULTIMA-HORA.html` que funciona sin internet con doble clic;
  - la navegación (`→`, `←`, `1-4`, `P`, `R`, `F`, `M`, `Inici`, `Fin`);
  - `prefers-reduced-motion`;
  - el texto HTML oculto para lectores de pantalla.
- **Rendimiento.**
  - Antes y después de cada cambio, mide los fps del capítulo 3 y del final en gama alta y en gama baja. Para la gama baja, usa Playwright con la limitación de CPU de Chrome DevTools y, como peor caso extremo, SwiftShader. Hoy, en SwiftShader a 1366×768, el agujero negro va a unos 5 fps.
  - Si hay detección automática de gama, úsala; si no, créala.
- Usa las skills instaladas en `.agents/skills/`: `threejs-shaders`, `threejs-postprocessing`, `threejs-performance`, `gsap-timeline`, `frontend-design`. Puedes instalar alguna skill más de GitHub **solo** si ayuda de verdad, de repos oficiales, leyendo antes el `SKILL.md` y registrándola en `skills-lock.json`.
- Después de cada tarea: `npm run build`, capturas a 1366×768. Míralas tú y corrige lo que esté feo antes de seguir. Commits pequeños con mensaje claro, en la rama de trabajo.
- Actualiza `README.md` (teclas nuevas como `O` y parámetros como `?noshake`), el guion o las `notes` de `ca.js` de los beats nuevos (en catalán) y los créditos y fuentes.

## Lo que quiero recibir

1. `INVESTIGACION-AGUJERO-NEGRO.md` con las referencias verificadas y las opciones que has valorado.
2. Capturas antes / después del agujero negro (también ampliadas, para ver el ruido) y de cada paso del final.
3. Un vídeo o una secuencia de fotogramas de la caída y del final.
4. Los fps antes / después en gama alta y en gama baja.
5. Los segundos que duran la secuencia del agujero negro y el final, para encajarlos en los 20 minutos.
6. Una lista **honesta** de lo que no has podido hacer, lo que has simplificado y lo que no has podido verificar.
