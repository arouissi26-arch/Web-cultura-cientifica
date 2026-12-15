# PROMPT 2: auditoría contra el objetivo, capítulo de ondas nuevo, guion de 20 min y rendimiento

Copia todo lo que hay debajo de la línea y pégalo en Claude Code (o en otra IA con acceso al repositorio).

---

## Contexto

Eres el responsable de llevar a nota máxima la web-presentación «ÚLTIMA HORA» de este repositorio. Es una presentación cinematográfica en Three.js + GSAP para la asignatura de Cultura Científica (bachillerato, Cataluña). Todo el texto visible está en **catalán** y así debe seguir. Habla conmigo en español.

Antes de tocar nada, lee: `README.md`, `CONCEPT.md`, `PROMPT-MEJORA.md` (el prompt anterior, casi todo ya hecho: no lo repitas), `src/content/ca.js`, `src/content/media.js`, `src/core/storyboard.js`, `src/core/director.js`, `src/scenes/ch2-waves.js`, `src/scenes/carriers.js` y `src/core/engine.js`. Lanza la web (`npm install`, `npm run dev`, o abre `ULTIMA-HORA.html`) y haz capturas con Playwright de **todos** los beats antes de opinar. No me digas que algo está bien sin haberlo visto.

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

Ojo con el punto d: los ORCs **no** los descubrió el JWST, sino ASKAP (radio). La web ya lo dice bien; mantenlo y explícalo en el guion para que nadie piense que es un error nuestro.

## Lo que ya he revisado yo (diagnóstico de partida, compruébalo)

| Criterio | Estado actual | Nota honesta |
|---|---|---|
| 1. Lenguaje claro | Frases cortas y buenas. Pero hay jerga sin explicar: «magnetar», «llei d'àrees de Hawking», «disc d'acreció», «dispersió». | Bien, mejorable. |
| 2. Fet / hipòtesi / especulació / fals | **No existe.** Ningún beat dice qué nivel de certeza tiene. No hay **ninguna falsedad** desmontada en toda la presentación. | **Es el criterio que más falla y el que más puntos quita.** |
| 3. Fuentes | Hay `SOURCES` con papers reales, pero faltan fuentes de Titán, Encélado (fosfatos), Europa (océano), LRDs recientes, y no se ve en pantalla qué fuente respalda cada afirmación. | Correcto pero incompleto. |
| 4. Real / reconstrucción / fantasía | Solo existe la etiqueta «Imatge real» y un «Il·lustració. No a escala». Las escenas 3D (naves, malla, agujeros negros brillantes) no llevan etiqueta en pantalla: solo lo dicen los créditos finales. Además la foto del EHT está marcada «Imatge real» cuando en realidad es una **reconstrucción a partir de datos** de interferometría, y ese matiz es justo lo que pide el criterio. | A medias, y con un error conceptual. |
| Duración 20 min | Hay ~31 beats con poquísimo texto y notas de una línea. **No hay guion.** | Sin guion, no sabemos si dura 8 o 30 minutos. |

### El capítulo 2 (ondas gravitacionales) está mal. Esto es lo que falla (lo he visto en capturas)

- Un **tubo gris gigante con una pegatina de papel** ocupa la mitad de la pantalla en todos los beats del capítulo. Parece un conducto de ventilación, no un brazo de LIGO, y **tapa** lo importante.
- Los dos agujeros negros son **dos bolitas diminutas con halo violeta** al fondo. Un agujero negro no brilla así: es fantasía, y además es incoherente con el capítulo 3, donde el agujero negro se calcula con trazado de rayos.
- La malla es una **cuadrícula neón estilo «synthwave/Tron»**, justo el cliché que `CONCEPT.md` dice que evitamos. Y es la analogía de la «cama elástica», que es engañosa (la gravedad «tira hacia abajo» para explicar la gravedad) y no se dice en ningún lado que es una metáfora.
- El momento estrella (la fusión y el chirp) se ve como **una línea blanca minúscula abajo a la izquierda**. No impresiona nada.
- **No se explica cómo funciona LIGO**, que es literalmente el tema («L'observatori LIGO»): láser, divisor de haz, dos brazos, espejos, interferencia, por qué un cambio de 1/10.000 del protón apaga o enciende la luz. Sin eso, el público no entiende nada.
- No se usan **datos reales**: el GWOSC publica la señal real de GW150914 de Hanford y Livingston (con los 7 ms de diferencia entre detectores). Ahora mismo todo es una simulación.

## Tareas (en este orden)

### Tarea 1: Auditoría escrita

Crea `AUDITORIA.md` con una tabla **beat por beat** (todos): qué afirma, si es fet / hipòtesi / especulació / fals, la fuente que lo respalda (paper o web oficial, con enlace), qué tipo de imagen se ve (real / reconstrucció / simulació / fantasia), si se entiende sin saber física, y qué cambiarías. Al final, una nota del 0 al 10 para cada uno de los 4 criterios, justificada. Sé duro.

### Tarea 2: Sistema visible de «nivell de certesa» (criterio 2)

Diseña e implementa un sello pequeño, elegante y **siempre visible** en cada beat con contenido, que diga el nivel de certeza de lo que se afirma. Cuatro niveles, cada uno con color y forma distintos (no solo color, por los daltónicos y los proyectores que lavan el color):

- **FET PROVAT**: medido, publicado, replicado (p. ej. GW150914, géiseres de Encélado, sombra de M87*).
- **HIPÒTESI PLAUSIBLE**: apoyada por datos, no confirmada (p. ej. magnetares como origen de muchos FRBs, qué son los LRDs).
- **ESPECULACIÓ**: posible pero sin datos que la apoyen (p. ej. vida en Europa, ORCs como agujeros de gusano, FRBs como velas de luz alienígenas).
- **FALS / DESMENTIT**: afirmaciones que circulan o que se hicieron y resultaron falsas.

Si un beat mezcla niveles, sepáralo en dos frases con su sello cada una. Añade un **beat de leyenda al principio** (después de los créditos) que explique los sellos en 15 segundos, y que el sello también aparezca en la vista de presentador (`P`).

**Añade falsedades reales desmentidas**, al menos una por capítulo. Investiga y verifica cada una con fuente primaria. Pistas que debes comprobar tú (no te fíes de mí):
- Cap. 1: «ya se ha encontrado vida en Europa/Encélado» (falso: hay ingredientes, no vida). Encélado: fosfatos detectados por Cassini (Postberg et al., Nature, 2023). Titán también tiene un océano de agua bajo la corteza (Cassini, Iess et al., Science, 2012), además de los mares de metano.
- Cap. 2: Joseph Weber anunció ondas gravitacionales en 1969 y nadie pudo reproducirlo. BICEP2 anunció ondas gravitacionales primordiales en 2014 y era polvo galáctico. Son ejemplos perfectos de «así funciona la ciencia: se corrige». Hipótesis plausible: el fondo de ondas de los púlsares (NANOGrav, 2023). Futuro: LISA (ESA).
- Cap. 3: «la foto del agujero negro es una foto como la de un móvil» (falso: es una reconstrucción con algoritmos a partir de datos de radio, y se hizo con varios métodos independientes para no engañarse). «Los agujeros negros lo aspiran todo» (falso). Novedades EHT después de 2022 (polarización de Sgr A*, observaciones de M87* de años distintos): verifica cuáles hay.
- Cap. 4: los «perytons» de Parkes resultaron ser **un microondas** de la cocina del observatorio (Petroff et al., 2015). «JWST ha refutado el Big Bang» (titular falso). Los LRDs como «galaxias imposibles» (2023) frente a las hipótesis de 2025 («black hole stars», agujeros negros envueltos en gas denso): verifica el estado actual con papers de 2025-2026.

### Tarea 3: Etiqueta del tipo de imagen en pantalla (criterio 4)

Ahora solo existe «Imatge real». Haz un sistema de **cuatro** etiquetas, coherente con el anterior pero distinguible:

- **IMATGE REAL** (fotografía de un instrumento; indica si es color real o color fals/infraroig).
- **RECONSTRUCCIÓ A PARTIR DE DADES** (EHT, la forma de onda de LIGO ajustada a un modelo, mapas de radio de los ORCs).
- **SIMULACIÓ FÍSICA / RECREACIÓ PLAUSIBLE** (el agujero negro con trazado de rayos, el corte de Europa, la fusión).
- **FANTASIA / METÀFORA** (las naves con texto, la malla del espacio-tiempo si se queda, cualquier cosa decorativa).

Cada escena 3D lleva su etiqueta **en pantalla**, no solo en los créditos. Corrige M87* y Sgr A*: pasan a «Reconstrucció a partir de dades» con una frase que explique por qué eso no les quita valor.

### Tarea 4: Rehacer el capítulo 2 desde cero

Quiero que sea **el mejor capítulo**, no el peor. Requisitos:

1. **Quita el tubo** como portador de texto. Busca otro portador que no tape la escena (por ejemplo, el texto grabado en el suelo de hormigón del brazo visto desde arriba, o en la superficie de un espejo de LIGO de 40 kg, o proyectado por el propio haz láser). La escena tiene que respirar.
2. **Explica el interferómetro**: una escena clara (vista cenital en L) con el láser, el divisor de haz, los dos brazos, los espejos y el fotodetector. Cuando pasa la onda, un brazo se estira y el otro se encoge (exagerado y **etiquetado como exagerado**: el cambio real es ~10⁻¹⁸ m), las ondas de luz dejan de cancelarse y se enciende el detector. Esto es el corazón del tema.
3. **Agujeros negros coherentes con el capítulo 3**: sombras negras con lente gravitacional del fondo de estrellas, no bolas brillantes. Reutiliza lo que puedas del shader de `ch3-blackhole.js`, sin romper el rendimiento.
4. Si mantienes la malla del espacio-tiempo, hazla menos «Tron» (más fina, más tenue, más científica) y etiquétala como **METÀFORA**, diciendo en el guion por qué la cama elástica es solo una analogía.
5. **Datos reales**: descarga de GWOSC (gwosc.org, licencia abierta, cítala) la señal real de GW150914 de Hanford y Livingston, empaquétala dentro del build (debe funcionar sin internet) y dibújala **grande**, con la etiqueta «Dades reals». Muestra el desfase de ~7 ms entre detectores. Si el sitio está bloqueado por la red de este entorno, dímelo y pídeme que lo permita; no inventes los datos.
6. El chirp tiene que ser el **momento estrella**: grande, en el centro, sincronizado con el sonido. Opcional: que el chirp se convierta en la fecha 14·09·2015.
7. Añade el contexto que falta: el púlsar de Hulse-Taylor (1974, prueba indirecta, Nobel 1993), cuántas detecciones hay hoy (verifica la cifra del último catálogo GWTC), y el error de BICEP2 como falsedad desmentida.

### Tarea 5: Guion de 20 minutos

Escribe `GUIO.md` **en catalán**, para 4 presentadores (uno por capítulo), con:

- Objetivo de duración: **17-18 minutos** (margen para los nervios; el máximo es 20). A unas 130 palabras por minuto, eso son **unas 2.200-2.400 palabras** en total. Reparto: intro ~1 min, cada capítulo ~4 min, cierre ~1 min.
- Para cada beat: quién habla, el texto exacto que dice (lenguaje de bachillerato, nada de leer la pantalla), el tiempo en segundos, el sello de certeza y el tipo de imagen, y la fuente.
- Cada capítulo debe incluir al menos: un hecho probado, una hipótesis, una especulación y una falsedad desmentida, dichos en voz alta con esas palabras («això és un fet provat perquè…», «això és una hipòtesi: encaixa amb les dades però…»).
- Transiciones entre presentadores escritas (que no haya silencios incómodos).
- Una **pregunta al público** en algún momento («fet o mite?») para que la clase participe, sin pasarse de tiempo.
- Las cifras clave en una tabla al final con su fuente, para preparar preguntas del profesor.

Después **mete el guion en la web**: el texto de cada beat va a las `notes` de `ca.js` para que salga en la vista de presentador, junto con el tiempo objetivo del beat y un cronómetro que avise (en ámbar / rojo) si el capítulo va retrasado.

Cuenta las palabras con un script y dime la duración estimada real por capítulo.

### Tarea 6: Que funcione bien en un portátil «patata»

El portátil del aula puede ser un Intel con gráfica integrada, 8 GB de RAM, pantalla de 1366×768 y Chrome viejo. Objetivo: **30 fps estables** ahí, sin que se cuelgue nunca.

- Mide primero: haz un benchmark con Playwright usando SwiftShader (renderizado por CPU, es un buen «peor caso») y con la limitación de CPU de Chrome DevTools, beat por beat. Dime qué beats van peor y por qué (sobre todo el agujero negro con trazado de rayos y la malla de ondas).
- **Detección automática de gama** al arrancar (durante el preloader, unos pocos frames de prueba) que elija entre calidad alta / media / baja sin que yo tenga que poner `?low`.
- En gama baja: pixel ratio ≤ 1, menos pasos de raymarching, menos partículas, sin pasos de postprocesado caros, resolución interna reducida y reescalada.
- **Modo seguro**: si no hay WebGL2 o el rendimiento es desastroso, que la presentación siga funcionando con imágenes estáticas y el mismo texto (nunca una pantalla negra delante de la clase).
- Que no se dispare la memoria: libera geometrías y texturas de capítulos que ya han pasado si hace falta.
- Mantén lo de **un solo archivo HTML que funciona sin internet** con doble clic. Dime el peso final.

### Tarea 7: Más espectacular (sin romper lo anterior)

Investiga referencias de webs y presentaciones científicas premiadas (Awwwards, experimentos de Google, visualizaciones de NASA Scientific Visualization Studio, ESA) y propón **5 mejoras concretas** ordenadas por impacto / coste. Implementa las que más impacto tengan sin bajar de 30 fps en gama baja. Ideas a valorar (no obligatorias):
- Transiciones entre capítulos más cinematográficas (un solo plano secuencia ya existe: aprovéchalo).
- Momentos «antes / después» que alternen recreación ↔ imagen real con un barrido, para que el criterio 4 se **vea**, no solo se lea.
- Tipografía y jerarquía del sello de certeza que se lean desde la última fila de la clase.
- Revisa también los fallos visuales que encuentres en otros beats (por ejemplo, en el beat de créditos los nombres se superponen a Júpiter y a la sonda y el texto pequeño queda ilegible).

Usa la skill `frontend-design` y las de `threejs-*` y `gsap-*` que ya están instaladas en `.agents/skills/`.

### Tarea 8: Skills de GitHub (solo si ayudan de verdad)

Puedes instalar skills nuevas de GitHub **si mejoran claramente el resultado** (por ejemplo, una de testing web con Playwright o de rendimiento). Condiciones:
- Solo de fuentes fiables (repos oficiales como `anthropics/skills`, `greensock/gsap-skills` o el que ya se usó para las de three.js). Mira `skills-lock.json` para ver cómo se instalaron las actuales y usa la misma herramienta.
- **Lee el `SKILL.md` completo antes de usarla** y comprueba que no ejecuta nada raro.
- Que quede registrada en `skills-lock.json`.
- Dime cuáles instalaste y para qué sirvió cada una. Si no hace falta ninguna, dilo y no instales nada.

## Reglas

- **Ninguna cifra inventada.** Cada dato nuevo con fuente primaria (paper, NASA, ESA, LIGO, EHT, CSIRO, CHIME) y fecha. Si no lo puedes verificar, no lo pongas, o ponlo como «hipòtesi» con la fuente.
- Si la red bloquea una fuente, busca la misma información en un sitio oficial permitido o pídeme que lo autorice. No rellenes huecos con memoria.
- Todo el texto visible y el guion en catalán correcto (revisa apóstrofos, «l·l», acentos).
- No rompas la navegación (`→`, `←`, `1-4`, `P`, `R`, `F`, `M`), ni el build de un solo archivo, ni la accesibilidad (`prefers-reduced-motion`, texto HTML oculto para lectores de pantalla).
- Después de cada tarea: `npm run build`, capturas con Playwright de los beats afectados, mira tú las capturas y corrige lo que esté feo antes de seguir.
- Haz commits pequeños y con mensaje claro, en el branch de trabajo.

## Lo que quiero recibir al final

1. `AUDITORIA.md` con la nota antes y después en cada criterio.
2. `GUIO.md` con la duración estimada por capítulo.
3. Capturas del capítulo 2 nuevo y de los sellos de certeza.
4. El benchmark de rendimiento antes / después en gama baja.
5. Una lista **honesta** de lo que no has podido hacer o no has podido verificar.
