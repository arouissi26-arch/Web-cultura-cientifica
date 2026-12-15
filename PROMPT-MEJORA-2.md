# PROMPT FINAL: auditoría contra el objetivo, revisión completa, intro espectacular, ondas nuevas, guion de 20 min y rendimiento

Este es **el último prompt** de esta web. Después de ejecutarlo, la presentación tiene que quedar terminada y lista para presentar.

Copia todo lo que hay debajo de la línea y pégalo en Claude Code (o en otra IA con acceso al repositorio).

---

## Contexto

Eres el responsable de dejar **terminada, espectacular de principio a fin y de nota máxima** la web-presentación «ÚLTIMA HORA» de este repositorio. Es una presentación cinematográfica en Three.js + GSAP para la asignatura de Cultura Científica (bachillerato, Cataluña). Todo el texto visible está en **catalán** y así debe seguir. Habla conmigo en español.

**Esta es la última ronda de trabajo.** No dejes nada a medias para «una próxima versión»: lo que empieces, lo acabas, lo pruebas y lo dejas en el build final. Si no te da para todo, sigue el orden de prioridades del final y dime con sinceridad qué ha quedado fuera.

Antes de tocar nada, lee: `README.md`, `CONCEPT.md`, `PROMPT-MEJORA.md` (el prompt anterior: casi todo ya está hecho, no lo repitas), `src/content/ca.js`, `src/content/media.js`, `src/core/storyboard.js`, `src/core/director.js`, `src/main.js` (la intro está hacia la línea 285), `src/scenes/ch2-waves.js`, `src/scenes/carriers.js`, `src/ui/overlay.js` y `src/core/engine.js`.

Después lanza la web (`npm install` y luego `npm run dev`, o abre `ULTIMA-HORA.html`) y haz capturas con Playwright de la intro y de **los 31 beats** a 1366×768 y a 1920×1080. No me digas que algo está bien sin haberlo visto.

Sé totalmente sincero: si algo está mal o no se puede hacer, dilo claro.

## El objetivo oficial del trabajo (esto es lo que puntúa)

> Elaborar una presentación de **máximo 20 minutos** que explore las preguntas siguientes con:
> 1. **Lenguaje entendedor y comprensible.**
> 2. Distinguiendo claramente **hechos probados, hipótesis plausibles, teorías especulativas y falsedades.**
> 3. Usando **fuentes contrastadas y creíbles.**
> 4. Distinguiendo claramente **imágenes reales, reconstrucciones plausibles o pura fantasía.**

Temario «Última Hora»:
- a. ¿Lunas con océanos? Europa, Encélado… Un mundo con océanos de hidrocarburos: Titán.
- b. El descubrimiento de las ondas gravitacionales: el observatorio LIGO.
- c. Las primeras fotografías de agujeros negros (EHT, Event Horizon Telescope).
- d. FRBs (Fast Radio Bursts); los misterios que el JWST está desvelando: LRDs (Little Red Dots), ORCs (Odd Radio Circles)…

Ojo con el punto d: los ORCs **no** los descubrió el JWST, sino ASKAP (radio). La web ya lo dice bien. Mantenlo y explícalo en el guion para que nadie piense que es un error nuestro.

## Diagnóstico de partida contra el objetivo (compruébalo)

| Criterio | Estado actual | Nota honesta |
|---|---|---|
| 1. Lenguaje claro | Frases cortas y buenas. Pero hay jerga sin explicar: «magnetar», «llei d'àrees de Hawking», «disc d'acreció», «dispersió». | Bien, mejorable. |
| 2. Fet / hipòtesi / especulació / fals | **No existe.** Ningún beat dice qué nivel de certeza tiene lo que afirma. No hay **ninguna falsedad** desmontada en toda la presentación. | **Es el criterio que más falla y el que más puntos quita.** |
| 3. Fuentes | Hay `SOURCES` con papers reales, pero faltan las de Titán, Encélado (fosfatos), Europa (océano) y los LRDs recientes. Además, en pantalla no se ve qué fuente respalda cada afirmación. | Correcto pero incompleto. |
| 4. Real / reconstrucción / fantasía | Solo existe la etiqueta «Imatge real» y un «Il·lustració. No a escala». Las escenas 3D (naves, malla, agujeros negros brillantes, el agujero negro trazado por rayos, los ORCs) no llevan etiqueta en pantalla: solo lo dicen los créditos finales. Además, la foto del EHT está marcada «Imatge real» cuando en realidad es una **reconstrucción a partir de datos** de interferometría, y ese matiz es justo lo que pide el criterio. | A medias, y con un error conceptual. |
| Duración 20 min | Hay 31 beats con poquísimo texto y notas de una línea. **No hay guion.** | Sin guion, no sabemos si dura 8 o 30 minutos. |

## Revisión completa beat a beat (hecha con capturas a 1366×768; verifícala y corrige todo)

### Problemas generales (afectan a toda la web)

1. **Texto poco legible en proyector.** El texto pintado sobre las naves es gris oscuro sobre gris claro o gris sobre gris (placas, tubo, paracaídas, cabinas de antena). En un proyector de aula, que lava el contraste, no se va a leer. La línea pequeña (`small`) es ilegible en casi todos los beats con portador 3D.
   - Regla nueva: **contraste mínimo 7:1** en la frase grande y 4,5:1 en la pequeña.
   - La frase pequeña no baja de unos **22 px a 1366×768**. Si el portador no lo permite, la frase pequeña va en HTML encima, no pintada.
2. **Pies de foto minúsculos.** La etiqueta «Imatge real» mide unos 10 px y el pie de foto unos 12 px a 1366×768. Desde la tercera fila no se ven. Súbelos y haz que la etiqueta sea un elemento claro y reconocible (ver Tarea 3).
3. **Las fotos reales son pequeñas** (un recuadro en la esquina superior derecha). Son lo más valioso para el criterio 4 y la tecla `R` para ampliarlas no la va a pulsar nadie a tiempo. Dales más protagonismo: más grandes, o un momento a pantalla completa en cada capítulo.
4. **Las teclas no funcionan durante la intro** (unos 15-20 s después de «Prem per començar»): ni `Fin`, ni `1-4`, ni las flechas. Si algo falla el día de la presentación, no se puede saltar. Cualquier tecla tiene que poder saltar o acelerar la intro, y los números deben funcionar siempre.
5. **Algunos portadores 3D parecen de juguete** (cilindros y cajas grises planas): la cofia del cohete, el tubo de LIGO, la cabina blanca de la antena del EHT, el cartel gris sobre un semicírculo que hace de CHIME. Desentonan con el agujero negro trazado por rayos, que sí es espectacular. Hazlos creíbles (materiales PBR, detalles, iluminación) o sustitúyelos. CHIME de verdad son **4 cilindros semitubulares de 100 m**, no un cartel.
6. **Falta coherencia de escala y de etiquetas.** En la portada del capítulo 1, Júpiter, Europa y Saturno salen juntos en el mismo plano, como si estuvieran al lado. Está bien como composición, pero debe llevar «Il·lustració. No a escala».

### Intro y portada

- **Preloader:** el texto «PREM PER COMENÇAR» y el «Senyal entrant 100» ya aparecen mientras la onda aún es ruido. Está bien, pero es sobrio de más para ser lo primero que ve la clase.
- **Intro actual:** cuenta atrás → cohete. El cohete es un **cilindro blanco liso con una punta y un aro negro**, con «ÚLTIMA HORA» en gris oscuro. No parece un Falcon Heavy, no impresiona y tarda unos 10 s en estar quieto. **Hay que rehacerla (Tarea 5).**
- **Beat 2, créditos:** las mitades de la cofia flotan en pedazos y los cuatro nombres van por encima de Júpiter y de la sonda dorada. El «Una presentació de Cultura Científica» queda tapado por la sonda e ilegible. Hay que recomponerlo.

### Capítulo 1: Llunes amb oceans

- **Portada:** la Europa 3D se superpone con el título «LLUNES AMB OCEANS» y lo ensucia. Mueve la luna o el título.
- **Europa:** la placa es gris sobre gris y el título se parte mal («Una lluna coberta de / gel.»: palabra viuda). Evita las viudas en todos los beats.
- **Corte de Europa:**
  - el núcleo tiene **forma de huevo** y la base de la luna tiene una muesca rara, así que parece un error, no una ilustración;
  - los rótulos se cruzan con la luna;
  - la frase pequeña queda encima de la esfera.
  
  Además falta decir los espesores reales aproximados: corteza de hielo de unos 15-25 km y océano de unos 60-150 km, según los modelos. **Verifica estas cifras**; si no las confirmas, no las pongas.
- **Encèlad:** **el texto de la placa sale completamente desenfocado** por la profundidad de campo. Es ilegible. Es un fallo claro: el portador con texto nunca puede estar fuera de foco.
- **Tità:** el texto impreso en el paracaídas es de muy bajo contraste, va curvado y la línea pequeña no se lee. Las dos fotos reales son diminutas.
- **Contenido que falta:** el título del temario es «**Llunes amb oceans?**», con interrogante, y eso pide decir qué está probado y qué no:
  - Encèlad: los fosfatos que detectó Cassini (Postberg et al., *Nature*, 2023).
  - Europa: el CO₂ que detectó el JWST en la superficie (2023).
  - Titán también tiene un **océano de agua** bajo la corteza (Iess et al., *Science*, 2012), además de los mares de metano.
  - Ganimedes como océano probable.
  - Que **no** se ha encontrado vida.
  - La misión Dragonfly a Titán: verifica la fecha de lanzamiento actual.

### Capítulo 2: Ondas gravitacionales (está mal; ver Tarea 4)

- Un **tubo gris gigante con una pegatina de papel** ocupa la mitad de la pantalla en **todos** los beats del capítulo. Parece un conducto de ventilación, no un brazo de LIGO, y **tapa** lo importante.
- Los dos agujeros negros son **dos bolitas diminutas con halo violeta** al fondo. Un agujero negro no brilla así: es fantasía, y es incoherente con el capítulo 3.
- La malla es una **cuadrícula neón estilo «synthwave/Tron»**, justo el cliché que `CONCEPT.md` dice evitar. Además, es la analogía de la «cama elástica», que es engañosa, y no se dice que es una metáfora.
- El momento estrella (fusión y chirp) se ve como **una línea blanca minúscula abajo a la izquierda**.
- **No se explica cómo funciona LIGO**, que es literalmente el tema: láser, divisor de haz, espejos, interferencia.
- No se usan **datos reales**.
- La frase «canvis més petits que l'amplada d'un protó» se queda corta. Lo real es unas **10.000 veces más pequeño que un protón** (unos 10⁻¹⁸ m). Verifícalo y dilo bien, porque es el dato que impresiona.

### Capítulo 3: Primeras fotos de agujeros negros

- **Lo mejor de la web.** El agujero negro trazado por rayos es espectacular: protégelo y úsalo como listón de calidad para todo lo demás.
- La **antena del EHT** es una caja blanca sobre un cono: parece de cartón. Hazla creíble (una parábola de verdad con su montura) o quita el portador.
- **«D'aquí, ni la llum en surt»** aparece sobre la sombra negra. Matiz honesto: la sombra que vemos es unas 2,5 veces mayor que el horizonte, por cómo se curva la luz. Dilo en una frase o en el guion.
- Al agujero negro 3D le falta la etiqueta **«Simulació física»**: se calcula con la relatividad general, pero el disco es inventado.
- **M87\* / Sgr A\*:**
  - cambia «Imatge real» por **«Reconstrucció a partir de dades»** y explica por qué eso no le quita valor (cuatro equipos independientes, varios algoritmos, el mismo anillo);
  - las imágenes del EHT son de color falso (en radio no hay «color»): dilo;
  - verifica qué ha publicado el EHT después de 2022 (polarización de Sgr A* en 2024, observaciones de M87* de otros años) y añade lo más importante como «última hora».
- **Beat «silenci»** (negro total): está bien como recurso, pero comprueba que el presentador sabe qué hacer (en el guion).

### Capítulo 4: Misterios actuales

- **FRB:** el portador es un cartel gris inclinado sobre un semicírculo. No parece CHIME. El efecto de «texto dispersado» es una gran idea: comprueba que se ve y que se entiende (el guion lo tiene que explicar).
- **Magnetar:** está bien, pero «magnetar» no se explica. Una frase: una estrella de neutrones con un campo magnético mil billones de veces el de la Tierra. **Verifica la cifra.**
- **LRDs:**
  - el texto va pintado sobre un plano lila enorme e inclinado que ocupa media pantalla y queda cortado;
  - el panel con las 6 imágenes reales del Webb es pequeño;
  - el texto dice «Forats negres embolcallats de gas? Galàxies d'estrelles ultradenses? Encara no ho sabem.». Bien, pero hay que actualizarlo con el estado de 2025-2026 (hipótesis de «black hole stars», objetos como «The Cliff»). Verifícalo con papers recientes.
- **ORCs:**
  - los anillos dibujados son una **recreació** y no lo dicen: etiquétalo;
  - la cifra «un milió d'anys llum» hay que verificarla con el paper (Norris et al., 2021);
  - la cabina blanca de antena se repite del capítulo 3;
  - añade las hipótesis (choque de fusión de galaxias, vientos de un agujero negro) y la especulación de los agujeros de gusano, marcada como especulación.
- **Alejamiento / Pale Blue Dot:** la foto real de la Voyager se ve tan pequeña que **no se ve la Tierra**: solo una franja con rayos de luz. Amplíala o recórtala para que el punto azul se vea, y señálalo con una marca.
- **Outro «Preguntes?»:** el Disco de Oro queda **en la esquina inferior izquierda**, pequeño, con el 80 % de la pantalla en negro. Para ser el final, es flojo. Recompón el plano (centrado, grande) y que el cierre tenga la misma fuerza que la intro.
- **Créditos finales (beat 31):** en mi prueba, al saltar con `Fin` la pantalla se quedó **en negro** a los 10 y a los 20 segundos: no se veían ni el rodillo ni las fuentes. Puede ser porque mi prueba renderizaba muy lento, pero **compruébalo**. Si las fuentes no se ven, el criterio 3 pierde la prueba visible.

## Tareas (en este orden)

### Tarea 1: Auditoría escrita

Crea `AUDITORIA.md` con una tabla **beat por beat** (todos) que recoja, para cada beat:
- qué afirma;
- si es fet / hipòtesi / especulació / fals;
- la fuente que lo respalda (paper o web oficial, con enlace);
- qué tipo de imagen se ve (real / reconstrucció / simulació / fantasia);
- si se entiende sin saber física;
- qué cambiarías.

Incluye todos los problemas de la revisión anterior que confirmes y los que encuentres tú. Al final, una nota del 0 al 10 en cada uno de los 4 criterios, justificada. Sé duro. Al terminar todo el trabajo, añade la nota «después».

### Tarea 2: Sistema visible de «nivell de certesa» (criterio 2)

Diseña e implementa un sello pequeño, elegante y **siempre visible** en cada beat con contenido, que diga el nivel de certeza de lo que se afirma. Son cuatro niveles. Cada uno lleva color **y forma** distintos, no solo color, por los daltónicos y porque los proyectores lavan los colores:

- **FET PROVAT**: medido, publicado y replicado. Ejemplos: GW150914, los géiseres de Encélado, la sombra de M87*.
- **HIPÒTESI PLAUSIBLE**: apoyada por datos, pero sin confirmar. Ejemplos: los magnetares como origen de muchos FRBs, qué son los LRDs.
- **ESPECULACIÓ**: posible, pero sin datos que la apoyen. Ejemplos: vida en Europa, los ORCs como agujeros de gusano, los FRBs como velas de luz alienígenas.
- **FALS / DESMENTIT**: afirmaciones que circulan, o que se hicieron, y resultaron falsas.

Si un beat mezcla niveles, sepáralo en dos frases, cada una con su sello. Añade un **beat de leyenda** después de los créditos que explique los sellos en 15 segundos. El sello también tiene que salir en la vista de presentador (`P`).

**Añade falsedades reales desmentidas**, al menos una por capítulo. Investiga y verifica cada una con fuente primaria. Te doy pistas, pero compruébalas tú, no te fíes de mí:
- **Cap. 1:** «ya se ha encontrado vida en Europa / Encélado». Es falso: hay ingredientes, no vida.
- **Cap. 2:**
  - Joseph Weber anunció ondas gravitacionales en 1969 y nadie pudo reproducirlo.
  - BICEP2 anunció ondas gravitacionales primordiales en 2014 y era polvo galáctico.
  
  Son ejemplos perfectos de «así funciona la ciencia: se corrige». Hipótesis plausible: el fondo de ondas de los púlsares (NANOGrav, 2023). Futuro: LISA (ESA).
- **Cap. 3:**
  - «La foto del agujero negro es una foto como la de un móvil». Es falso: es una reconstrucción a partir de datos de radio.
  - «Los agujeros negros lo aspiran todo». Es falso: a distancia atraen como cualquier masa igual.
- **Cap. 4:**
  - Los «perytons» del radiotelescopio de Parkes resultaron ser **un microondas** de la cocina del observatorio (Petroff et al., 2015).
  - «El JWST ha refutado el Big Bang» es un titular falso.
  - Los LRDs como «galaxias imposibles que rompen la cosmología» (2023), frente a lo que se piensa en 2025-2026: un ejemplo de hipótesis que se revisa.

### Tarea 3: Etiqueta del tipo de imagen en pantalla (criterio 4)

Sustituye la etiqueta única «Imatge real» por un sistema de **cuatro** etiquetas, coherente con los sellos de certeza pero distinguible de ellos:

- **IMATGE REAL**: fotografía de un instrumento. Indica si es color real o color falso / infrarrojo.
- **RECONSTRUCCIÓ A PARTIR DE DADES**: EHT, la forma de onda de LIGO ajustada a un modelo, los mapas de radio de los ORCs.
- **SIMULACIÓ / RECREACIÓ PLAUSIBLE**: el agujero negro trazado por rayos, el corte de Europa, la fusión de LIGO, los anillos de los ORCs.
- **FANTASIA / METÀFORA**: las naves que llevan el texto, la malla del espacio-tiempo y cualquier cosa decorativa.

Cada escena 3D lleva su etiqueta **en pantalla**, no solo en los créditos.

Crea en cada capítulo al menos un momento **«Recreació ↔ Imatge real»**: un barrido que pasa de la recreación 3D a la foto o los datos reales del mismo objeto, para que el criterio 4 se **vea** y no solo se lea. Por ejemplo: Europa 3D → foto de Galileo; agujero negro simulado → anillo del EHT; chirp simulado → datos reales de LIGO; puntos rojos 3D → imagen del Webb.

### Tarea 4: Rehacer el capítulo 2 desde cero

Quiero que sea **de los mejores capítulos**, no el peor. Requisitos:

1. **Quita el tubo** como portador de texto. Busca otro que no tape la escena. Algunas opciones: el texto grabado en el suelo del brazo visto desde arriba, en la superficie de uno de los espejos de LIGO de 40 kg, o escrito por el propio haz láser. La escena tiene que respirar.
2. **Explica el interferómetro.** Una escena clara, en vista cenital en L, con el láser, el divisor de haz, los dos brazos, los espejos y el fotodetector. Cuando pasa la onda, un brazo se estira y el otro se encoge. Exagéralo y **etiquétalo como exagerado**: el cambio real es de unos 10⁻¹⁸ m. Al estirarse, las ondas de luz dejan de cancelarse y se enciende el detector. Esto es el corazón del tema.
3. **Agujeros negros coherentes con el capítulo 3:** sombras negras que curvan la luz de las estrellas del fondo, no bolas brillantes. Reutiliza lo que puedas del shader de `ch3-blackhole.js`, sin hundir el rendimiento en gama baja.
4. Si mantienes la malla del espacio-tiempo, hazla menos «Tron»: más fina, más tenue, más científica. Etiquétala como **METÀFORA** y explica en el guion por qué la cama elástica es solo una analogía.
5. **Datos reales.** Descarga del GWOSC (gwosc.org, datos abiertos; cita la licencia) la señal real de GW150914 de Hanford y Livingston. Empaquétala dentro del build, porque tiene que funcionar sin internet, y dibújala **grande** con la etiqueta «Dades reals». Muestra el desfase de unos 7 ms entre los dos detectores. Si la red de este entorno bloquea gwosc.org, **dímelo y pídeme que lo permita**. No inventes los datos.
6. **El chirp es el momento estrella:** grande, en el centro y sincronizado con el sonido. Opcional: que el chirp se convierta en la fecha 14·09·2015.
7. **Añade el contexto que falta:**
   - el púlsar de Hulse-Taylor (1974): prueba indirecta, Nobel de 1993;
   - cuántas detecciones hay hoy (verifica la cifra del último catálogo GWTC);
   - la detección con luz de GW170817, la fusión de estrellas de neutrones;
   - el error de BICEP2 como falsedad desmentida.

### Tarea 5: Una intro espectacular (lo primero que ve la clase)

La intro actual (cuenta atrás → cilindro blanco con «ÚLTIMA HORA» en gris) **no está a la altura**. Rehazla. Requisitos:

- **Duración máxima: 40-45 segundos** hasta el beat de créditos. Cuenta dentro de los 20 minutos.
- **Se puede saltar** con cualquier tecla. Prevé también un modo «presentación» que la reproduzca entera sin tocar nada.
- Tiene que **funcionar a 30 fps en el portátil malo** (Tarea 7). Si una idea no llega, simplifícala; nunca a tirones.
- Que el título juegue con el doble sentido de **«Última hora» = noticia de última hora**. Mi propuesta (mejórala si tienes una mejor):
  1. **Negro y silencio.** Un pitido de teletipo. Arriba aparece una franja de **«ÚLTIMA HORA»** como la de un informativo, pero sobria (con la paleta del proyecto, nada de rojo televisivo chillón).
  2. **Teletipo de titulares reales con fecha, verificados**, que se escriben letra a letra, uno tras otro, cada vez más rápido:
     - «14·09·2015 · LIGO capta ones gravitacionals»;
     - «10·04·2019 · Primera imatge d'un forat negre»;
     - «2023 · El Webb troba punts vermells a l'univers primitiu»;
     - etc.
  3. **Cada titular dispara un flash de 1-2 s de su fenómeno**, con su etiqueta de tipo de imagen ya visible. Así la leyenda del criterio 4 se enseña desde el segundo 5. Ejemplos: los géiseres de Encélado (foto real), el chirp (datos reales), el anillo de M87* formándose (reconstrucción), un destello de FRB, los puntos rojos del Webb.
  4. **Clímax:** los flashes se aceleran con el sonido, el chirp sube, todo colapsa en un punto, silencio de un segundo y **«ÚLTIMA HORA» se forma a pantalla completa**, enorme, con tipografía Archivo expandida. Por ejemplo, a partir de las partículas de los géiseres, de la forma de onda o del anillo del EHT; elige la que mejor funcione en gama baja.
  5. Subtítulo «Descobriments del cosmos» y transición fluida al beat de créditos (que también hay que recomponer, ver la revisión).
- Si te quedas con el cohete, que sea **creíble**: Falcon Heavy con sus propulsores, llama y humo bien hechos, y la separación de la cofia. Si no puede ser creíble y fluido en gama baja, **quítalo**: mejor ninguna nave que una de juguete.
- El audio sintetizado tiene que acompañar: teletipo, subida, impacto, silencio. Respeta `prefers-reduced-motion` (versión sin flashes fuertes).
- Antes de implementarla, enséñame **2-3 fotogramas clave** (capturas de una maqueta rápida) y sigue con la que tenga más impacto.

### Tarea 6: Guion de 20 minutos

Escribe `GUIO.md` **en catalán**, para 4 presentadores (uno por capítulo).

**Duración:**
- Objetivo: **17-18 minutos**, contando la intro. Deja margen para los nervios; el máximo es 20.
- A unas 130 palabras por minuto, son **unas 2.200-2.400 palabras** en total.
- Reparto: intro + presentación ~1 min, cada capítulo ~4 min, cierre ~1 min.

**Para cada beat:**
- quién habla;
- el texto exacto que dice, en lenguaje de bachillerato y sin leer la pantalla;
- el tiempo en segundos;
- el sello de certeza y el tipo de imagen;
- la fuente.

**Además:**
- Cada capítulo incluye al menos un hecho probado, una hipótesis, una especulación y una falsedad desmentida, dichos en voz alta con esas palabras: «això és un fet provat perquè…», «això és una hipòtesi: encaixa amb les dades però…».
- Transiciones escritas entre presentadores, para que no haya silencios incómodos.
- Una **pregunta al público** («Fet o mite?») para que la clase participe, sin pasarse de tiempo.
- Al final, una tabla con las cifras clave y su fuente, y las 10 preguntas más probables del profesor con su respuesta corta.

Después **mete el guion en la web:**
- el texto de cada beat va a las `notes` de `ca.js` para que salga en la vista de presentador (`P`);
- con el tiempo objetivo de cada beat;
- y un cronómetro que se ponga en ámbar o en rojo si el capítulo va retrasado.

Cuenta las palabras con un script y dime la duración estimada real de cada capítulo.

### Tarea 7: Que funcione bien en un portátil «patata»

El portátil del aula puede ser un Intel con gráfica integrada, 8 GB de RAM, pantalla de 1366×768 y un Chrome antiguo. Objetivo: **30 fps estables** ahí, sin colgarse nunca.

- **Mide primero, beat por beat.** Usa Playwright con la limitación de CPU de Chrome DevTools y, como peor caso extremo, SwiftShader (renderizado por CPU). En SwiftShader, a 1366×768, el agujero negro ahora va a unos 5 fps y el final a unos 8 fps. Dime qué beats van peor y por qué: sobre todo el agujero negro trazado por rayos, la malla de ondas, las partículas de los géiseres y el postprocesado.
- **Detección automática de gama.** Al arrancar, durante el preloader y con unos pocos fotogramas de prueba, elige entre calidad alta, media o baja, sin que haya que poner `?low`.
- **En gama baja:**
  - pixel ratio ≤ 1;
  - resolución interna reducida y reescalada;
  - menos pasos de raymarching;
  - menos partículas;
  - sin los pasos de postprocesado caros: profundidad de campo, aberración, grano.
- **Modo seguro.** Si no hay WebGL2 o el rendimiento es desastroso, la presentación sigue con imágenes estáticas y el mismo texto. Nunca una pantalla negra delante de la clase.
- **Memoria bajo control.** Libera geometrías y texturas de los capítulos que ya han pasado, si hace falta.
- **Un solo archivo HTML que funciona sin internet** con doble clic. Dime el peso final.

### Tarea 8A: Un agujero negro todavía más espectacular

El agujero negro del capítulo 3 ya es lo mejor de la web. **Quiero que lo sea aún más**, sin que deje de ser física de verdad y sin hundir el rendimiento. Ideas (investiga, elige las de más impacto y dime cuáles has hecho):

- **Disco de acreción de cine:** turbulencia volumétrica animada, con filamentos y grumos que giran más rápido cerca del centro, como en las órbitas de Kepler. Doppler relativista exagerado lo justo para que un lado brille mucho más que el otro (y en el guion, explicar por qué). Temperatura y color que cambian con el radio.
- **Anillo de fotones nítido**, con sus subanillos visibles en el plano de cerca.
- **Chorro relativista** de M87*: existe de verdad y mide miles de años luz. Etiquétalo como «Simulació» y explica que es real pero que aquí está recreado.
- **Rotación (Kerr):** si es viable en gama alta, una versión con espín que deforme la sombra (verifica que la física está bien hecha). Si no es viable, no la pongas.
- **La caída:** que la bajada hacia el horizonte sea un plano inolvidable. El cielo de fondo se comprime en un anillo cada vez más pequeño, la luz se desplaza al azul y luego llega el silencio total. Respeta `prefers-reduced-motion`.
- **El momento clave del criterio 4, hecho espectáculo:** la simulación nítida se **emborrona en directo hasta la resolución real del EHT** y se convierte en el anillo naranja borroso de M87*. Así la clase entiende por qué la foto real es borrosa y qué diferencia hay entre una simulación y una reconstrucción a partir de datos. Etiquetas: «Simulació» → «Resolució de l'EHT» → «Reconstrucció a partir de dades».
- Sonido a la altura: un rumor grave que crece y se corta de golpe en el horizonte.
- **En gama baja:** que conserve la esencia (sombra, anillo, lente, Doppler) a menos resolución interna o con menos pasos. Si hace falta, usa una textura de lente precalculada. Nunca a tirones.

### Tarea 8B: Todo igual de espectacular que el agujero negro

El agujero negro es el **listón de calidad**. **Cada capítulo tiene que tener al menos un momento estrella del mismo nivel**: física real, imagen cuidada, sonido sincronizado y una etiqueta honesta. Ahora mismo no lo tienen. Objetivos concretos (mejóralos si tienes ideas mejores):

| Capítulo | Momento estrella al nivel del agujero negro |
|---|---|
| Intro | El teletipo con los destellos y el título formado a partir de un fenómeno real (Tarea 5). |
| 01 Europa | Las grietas de la superficie usan la textura real de Galileo/Juno. El corte de la luna deja ver el océano con luz que ondula, como bajo el agua, y la capa de hielo tiene un grosor creíble. Paso «Recreació ↔ Imatge real». |
| 01 Encèlad | Los géiseres a contraluz del Sol, con partículas volumétricas que dispersan la luz como en la foto real PIA17184 de Cassini (verifica el identificador). Saturno y sus anillos de fondo, con sombras correctas. |
| 01 Tità | El descenso de la Huygens a través de una neblina naranja volumétrica de verdad, hasta el suelo con los guijarros de la foto real. Si existe vídeo o datos reales del descenso, úsalos como guía. |
| 02 Ondas | El interferómetro con el láser que brilla, la onda que estira los brazos y los datos reales de GW150914 que se dibujan con el chirp (Tarea 4). Agujeros negros con lente gravitacional real, como en el capítulo 3. |
| 04 FRB | La antena CHIME de verdad (4 cilindros) bajo un cielo nocturno. El destello cruza la pantalla con el barrido de dispersión de un FRB real: las frecuencias bajas llegan tarde, y se ve y se oye. |
| 04 LRDs | Zoom infinito por un campo profundo del Webb (imagen real como base) hasta que los puntos rojos se encienden uno a uno. Paso a los 6 recortes reales. |
| 04 ORCs | Los anillos de radio aparecen sobre la imagen óptica, como en las imágenes reales de ASKAP/MeerKAT, con el paso «Recreació ↔ Dades reals». |
| Final | El alejamiento hasta el punto azul pálido con la Tierra marcada, y un «Preguntes?» grande y centrado que cierre con la misma fuerza que la intro. |

Para cada momento estrella: captura antes / después, fps en gama baja y la etiqueta que lleva. Si algún capítulo sigue claramente por debajo del agujero negro, dilo.

### Tarea 8C: Pulido general y mejoras extra (sin romper lo anterior)

Investiga referencias de calidad: NASA Scientific Visualization Studio, ESA, webs premiadas en Awwwards y experimentos de Google. Con eso, sube el nivel de **cada capítulo** para que todo esté a la altura del agujero negro del capítulo 3. Como mínimo:
- Arregla **todos** los problemas de la revisión beat a beat.
- Haz que las transiciones entre capítulos sean cinematográficas y aprovechen el plano secuencia.
- Haz creíbles los portadores 3D que parecen de juguete, o sustitúyelos por algo mejor.
- Recompón el outro para que el final tenga la fuerza de la intro.

Propón además **5 mejoras extra** ordenadas por impacto y coste, e implementa las que puedas sin bajar de 30 fps en gama baja.

Usa la skill `frontend-design` y las `threejs-*` y `gsap-*` que ya están instaladas en `.agents/skills/`.

### Tarea 9: Skills de GitHub (solo si ayudan de verdad)

Puedes instalar skills nuevas de GitHub **si mejoran claramente el resultado**; por ejemplo, una de pruebas web con Playwright o una de rendimiento. Condiciones:
- Solo de fuentes fiables: repos oficiales como `anthropics/skills`, `greensock/gsap-skills` o el que se usó para las de three.js. Mira `skills-lock.json` para ver cómo se instalaron las actuales y usa la misma herramienta.
- **Lee el `SKILL.md` completo antes de usarla** y comprueba que no ejecuta nada raro.
- Que quede registrada en `skills-lock.json`.
- Dime cuáles instalaste y para qué sirvió cada una. Si no hace falta ninguna, dilo y no instales nada.

### Tarea 10: Dejarlo terminado

- `npm run build` final, y `ULTIMA-HORA.html` actualizado en la raíz.
- Actualiza `README.md`: controles nuevos, cómo saltar la intro, parámetros de URL, la leyenda de sellos y etiquetas.
- Crea `CHECKLIST-DIA-D.md` (en español) con lo que hay que comprobar la víspera y 10 minutos antes de presentar: proyector, sonido, pantalla completa, modo de gama, modo seguro, ensayo cronometrado.
- Recuérdame que hay que cambiar `[Nom 1]`…`[Nom 4]` en `src/content/ca.js` y volver a hacer el build si aún no lo hemos hecho.

## Reglas

- **Ninguna cifra inventada.** Cada dato nuevo lleva fuente primaria (paper, NASA, ESA, LIGO, EHT, CSIRO, CHIME) y fecha. Si no lo puedes verificar, no lo pongas, o ponlo como «hipòtesi» con su fuente.
- Si la red bloquea una fuente, busca la misma información en un sitio oficial permitido o pídeme que lo autorice. No rellenes huecos con la memoria.
- Todo el texto visible y el guion en catalán correcto: revisa apóstrofos, «l·l» y acentos.
- No rompas:
  - la navegación (`→`, `←`, `1-4`, `P`, `R`, `F`, `M`, `Inici`, `Fin`);
  - el build de un solo archivo;
  - la accesibilidad (`prefers-reduced-motion` y el texto HTML oculto para lectores de pantalla).
- Después de cada tarea: `npm run build`, capturas con Playwright de los beats afectados a 1366×768. Mira tú las capturas y corrige lo que esté feo antes de seguir.
- Haz commits pequeños con un mensaje claro, en la rama de trabajo, y súbelos.

## Prioridades si no da tiempo para todo

1. Tarea 2 (sellos de certeza y falsedades) y Tarea 3 (etiquetas de imagen): es lo que más puntúa.
2. Tarea 6 (guion de 20 minutos).
3. Tarea 4 (capítulo de ondas).
4. Tarea 7 (rendimiento y modo seguro).
5. Tarea 5 (intro), Tarea 8A (agujero negro aún mejor), Tarea 8B (todo al nivel del agujero negro) y los fallos de legibilidad de la revisión beat a beat. Para mí esto es igual de importante que lo anterior: quiero que **toda** la web sea espectacular.
6. El resto.

## Lo que quiero recibir al final

1. `AUDITORIA.md` con la nota antes y después en cada criterio.
2. `GUIO.md` con la duración estimada de cada capítulo.
3. Capturas de la intro nueva, del capítulo 2 nuevo, del agujero negro mejorado, del momento estrella de cada capítulo y de los sellos y etiquetas.
4. El benchmark de rendimiento en gama baja, antes y después.
5. `ULTIMA-HORA.html` final, con su peso, y `CHECKLIST-DIA-D.md`.
6. Una lista **honesta** de lo que no has podido hacer o verificar.
