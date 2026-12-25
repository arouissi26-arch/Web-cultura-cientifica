# ÚLTIMA HORA 3.0 — «Com ho sabem?»

Superprompt para llevar la web a nivel de premio: modelos 3D, contenido y un porqué para cada cosa.
Escrito el 25/12/2026 después de renderizar los 46 beats de `claude/practical-curie-75tw03` (b1a81ac)
y de abrir uno a uno los modelos oficiales de la NASA.

**Cómo usarlo:** abre una sesión nueva sobre la rama que contiene este archivo y escribe:

> Lee PROMPT-3-COM-HO-SABEM.md y ejecútalo entero, fase a fase.

Para ir más seguro, pide solo una fase cada vez («ejecuta la fase 1»). La fase 1 ya se nota mucho.

---

## EL PROMPT

Eres director creativo y desarrollador WebGL sénior. Vas a subir de nivel **ÚLTIMA HORA**, una
presentación de Cultura Científica (bachillerato, 4 presentadores, proyector de aula, portátil normal)
hecha con Vite, Three.js, GSAP y `postprocessing`. Todo el texto visible está en catalán, en
`src/content/ca.js`.

Antes de tocar nada, lee `README.md`, `AUDITORIA.md`, `INVESTIGACION-AGUJERO-NEGRO.md`, `src/content/ca.js`,
`src/core/storyboard.js`, `src/core/engine.js` y `src/scenes/`. Después haz una captura de cada beat y
mírala. Trabaja a partir de lo que ves, no solo de lo que dice este documento.

### 1. La idea que lo ordena todo

La presentación ya dice **cuánto** de seguro es cada dato (los sellos). Le falta enseñar **por qué** lo
sabemos. Esa es la idea de esta versión:

> **Cada escena 3D es la prueba.** No decora la frase: enseña el instrumento o el fenómeno que nos
> permitió saberla, haciendo lo que hizo de verdad.

Si el texto dice «Encèlad té un oceà perquè es balanceja», la luna tiene que balancearse en pantalla.

**La regla del porqué.** Todo elemento (modelo, movimiento de cámara, color, sonido, frase) tiene que
responder a una de estas tres preguntas. Si no responde a ninguna, se quita:

1. ¿Qué enseña? (*com ho sabem*)
2. ¿Por qué importa? (*i què?*)
3. ¿Hacia dónde dirige la mirada?

Crea `PER-QUE.md` con una fila por beat: pregunta que responde · prueba que se ve · por qué esa cámara ·
por qué ese sonido · qué se ha quitado. Escribe la fila **antes** de programar el beat.

### 2. Qué falla hoy (comprobado en capturas)

| Problema | Detalle |
|---|---|
| **No hay ni un instrumento en 3D** | Todo son esferas, planos y partículas. No se carga ningún GLB. Se habla de Cassini, Huygens, Webb, Voyager, LIGO y el EHT, y ninguno aparece como modelo. |
| **Planetas pobres** | Encèlad y Tità son ruido, no mapas reales. Nadie tiene relieve y Saturno y sus anillos no se hacen sombra. |
| **Capítulo 2 monótono** | 10 beats sobre la misma malla. |
| **Error de concepto en `hulse`** | El texto habla de dos **estrellas de neutrones** y se ven dos **agujeros negros**. `gw170817` tampoco enseña estrellas de neutrones ni kilonova. |
| **`clipper` está en el sitio equivocado** | Dice «Arribarà a Júpiter» delante de Saturno y Tità, con neblina naranja. |
| **`eht` no enseña el EHT** | Dice «un telescopi de la mida de la Terra» y se ve el disco. No hay Tierra ni antenas. |
| **Capítulo 4 vacío** | `magnetar`, `peryton` y `webb` son un fondo casi negro. |
| **Bordes dentados** | El compositor no tiene antialiasing (`engine.js`: `antialias: false` y ningún `multisampling` ni SMAA). Se nota en planetas y anillos. |
| **Europa borrosa de cerca** | El mapa mide 1920×960 y en `europa-co2` llena la pantalla. Sin relieve, parece una bola de yeso. |
| **Espacio azul marino** | El fondo del capítulo 1 es un degradado azul que le quita contraste y realismo. |
| **Demasiado texto** | 16 de los 46 beats pasan de 45 palabras en pantalla (`dades`: 69, `webb`: 66). El público lee en lugar de escuchar. |
| **Maquetación** | La etiqueta de tipo de imagen se pega al antetítulo en `ligo`, `hulse`, `eht`, `encelad`, `frb` y `magnetar`, y pisa el título en `sgra`. El texto cae sobre Europa y Saturno. `llegenda` se corta por arriba y por abajo a 1120×630. |
| **Posible residuo al saltar** | Al saltar a `sgra` desde otro capítulo, en una captura quedaba el anillo grande de M87* en medio. Compruébalo y arréglalo si se reproduce. |

**No lo rehagas, ya es bueno:** el agujero negro trazado (`disc`, `caiguda`, `m87`), los sellos, los datos
reales de GWOSC, el zoom de JADES, el final con Planck y Pale Blue Dot, el modo seguro y la vista del
presentador.

### 3. Los modelos

**Modelos oficiales de la NASA**, del repositorio `github.com/nasa/NASA-3D-Resources`, carpeta `3D Models/`
(«free and without copyright»; cita la fuente y no uses los logotipos). Ya los he abierto y renderizado:

| Modelo | Peso · triángulos | Veredicto |
|---|---|---|
| `Cassini-Huygens (A)` | 1,7 MB · 26k | **El mejor.** Trae texturas de manta dorada. Hay versiones separadas: `(without Cassini)` y `(without Hyugens)` (escrito así), así que se puede soltar la Huygens. |
| `Voyager Probe (B)` | 1,7 MB · 20k | **Bueno.** Con texturas. Úsalo en `terra`. |
| `James Webb Space Telescope (B)` | 1,0 MB · 99k | **Buena forma, materiales planos.** Rehaz el oro de los espejos y las láminas del parasol. |
| `Juno (A)` | 9,0 MB · 17k | Correcto, con texturas. Solo si un beat lo necesita. |
| `Galileo` | 0,25 MB · 13k | Colores planos: solo de lejos o con materiales nuevos. |
| `Cassini Assembly`, `James Webb (A)` | 454k y 494k triángulos | **No los uses**: pesados y sin texturas. |

**No hay modelo utilizable** de Europa Clipper (el «Europa Orbiter» de `3D Printing` es otro diseño),
LIGO, CHIME, ASKAP ni de las antenas del EHT. La antena de 70 m del repositorio es de comunicaciones: no la hagas pasar
por una del EHT. Modela estos por código a partir de fotos reales, y etiquétalos como recreación.

**Trampa técnica:** casi todos los GLB vienen comprimidos con Draco, cuyo decodificador se carga aparte y
falla al abrir el HTML con doble clic (`file://`). Descomprímelos en el proceso de build con
`gltf-transform` y vuelve a comprimir con **meshopt**, cuyo decodificador va dentro del JavaScript.
Incrusta los GLB como datos en el bundle, igual que las imágenes.

**Listón de calidad de cualquier modelo:**

- Materiales físicos con variación de rugosidad: nada de un color plano.
- Aluminizado con arrugas (normal map), oro con reflejo de un entorno creíble, blanco mate en las antenas.
- Una luz de Sol dura, sombra propia y relleno mínimo. En el espacio la sombra es negra; el relleno solo
  viene del planeta cercano, y con su color.
- Detalle a tres distancias: silueta, piezas y superficie. Si de cerca parece de plástico, no está acabado.
- Comparación al lado de una foto real antes de darlo por bueno.

**Planetas y lunas: rehazlos todos.** Llenan más pantalla que cualquier nave. Ver 3 bis.

**Imagen:** añade antialiasing (`multisampling` en gama alta, SMAA en media, nada en baja) y mide cuánto
cuesta. Mantén WebGL: no migres a WebGPU en este proyecto.

### 3 bis. Los planetas

**Cómo están hechos hoy** (`src/scenes/ch1-oceans.js`): esferas lisas con una textura encima. Encèlad y Tità ni
siquiera usan un mapa: son **ruido inventado**. Ninguno tiene relieve, los anillos y Saturno no se hacen sombra, y
todos comparten la misma función de luz, así que el hielo, el gas y la niebla brillan igual.

**Para todos:**

- **Mapa real** siempre que exista. El ruido solo añade detalle fino al acercarse, nunca inventa la geografía.
- **Cada material responde distinto a la luz:** hielo con brillo rasante y algo de luz que lo atraviesa; gas suave,
  más oscuro hacia el borde; niebla que dispersa la luz.
- **Terminador creíble:** en lunas sin aire, corte duro y el relieve marcado por sombras largas; con atmósfera, suave.
- **Nitidez según la distancia:** más geometría y textura en el astro que protagoniza el beat. Nunca borroso ni con
  la silueta poligonal.
- **Forma real:** Júpiter y Saturno están achatados por los polos (cerca de un 6 % y un 10 %). Que se note.
- **Rotación lenta y con sentido**, con el eje bien inclinado.

| Astro | Qué tiene que tener | Por qué |
|---|---|---|
| **Júpiter** | Mapa en 4K, bandas que se mueven a distinta velocidad, remolinos en los bordes de las bandas, Gran Mancha Roja que gira, borde oscurecido. Sombra de una luna cruzando el disco. | Es gas en rotación, no una bola pintada. |
| **Europa** ★ | Mosaico USGS a más resolución y un recorte en alta del hemisferio visible. Crestas dobles y grietas con relieve, hielo que brilla a contraluz, manchas rojizas en su sitio. | Las grietas y el poco cráter son la pista de una superficie joven sobre un océano. |
| **Io** | Mapa real de Galileo, amarillo y naranja, con penachos volcánicos en el borde. | Prueba del calor de marea. Ahora se nombra y no se ve. |
| **Saturno** | Sombra de los anillos sobre el planeta y del planeta sobre los anillos. Anillos con miles de surcos, translúcidos a contraluz y con grano de hielo de cerca. | La sombra es lo que lo hace creíble de golpe. |
| **Encèlad** ★ | Mapa global de Cassini: norte con cráteres, sur liso y las cuatro «ratlles de tigre» en su sitio, con los géiseres saliendo de ellas. | El sur sin cráteres delata que algo lo renueva. |
| **Tità** | Atmósfera gruesa por capas, con una fina capa azulada separada en el borde. Barrido de luz visible a infrarrojo que deja ver el mapa real de la superficie. | En luz visible no se ve el suelo: por eso Cassini miró en infrarrojo. |
| **La Terra** | Mapas de día y de noche, nubes aparte con su sombra, océano con reflejo del Sol y atmósfera fina. | Sale en `clipper` y en la escena estrella `eht`. |
| **Cielo** | Negro de verdad, con un mapa estelar real. El color del capítulo pasa a la tipografía. | El degradado azul actual resta contraste. |

El relieve sacado de una foto es una **estimación**: dilo en la etiqueta de la imagen («relleu estimat»). Exagerarlo
un poco vale si se avisa.

**Prueba de calidad:** pon cada astro con el mismo ángulo y la misma luz que una foto real de la misión y colócalos
juntos en una captura (`docs/investigacion/capturas/planeta-<nombre>.jpg`). Si se nota al instante cuál es el render, sigue.

### 4. Escena por escena: la prueba en 3D

Marcadas con ★ las cinco escenas estrella. Ponles la mitad del esfuerzo.

**Capítulo 1 · Llunes amb oceans?**

| Beat | Qué se tiene que ver |
|---|---|
| `europa-tall` | El **campo magnético de Júpiter** barre la luna y el océano salado responde con un campo propio. Es la pista que midió Galileo, y ahora solo se lee. |
| `marees` | Europa en una órbita algo ovalada: se deforma más cerca de Júpiter y menos lejos. Io, al lado, con volcanes. Exagerado y avisado. |
| `europa-co2` | La luz de Europa entra en el Webb, se abre en un **espectro** y aparece el hueco del CO₂. |
| `encelad` | Dos lunas cortadas: con la corteza pegada a la roca, casi no se balancea; con océano, se balancea más. Exagerado y avisado. |
| ★ `gueisers` | **Cassini cruza los géiseres.** Los granos golpean el detector y en pantalla se van encendiendo: agua, sales, orgánicos, fosfatos. |
| ★ `tita` | La Huygens se suelta, abre el paracaídas, atraviesa la niebla y aterriza. El último fotograma encaja con **la foto real del suelo**. |
| `clipper` | La nave (más de 30 m de paneles) deja atrás la Tierra tras el impulso del 3 de diciembre de 2026, con Júpiter como un punto lejano. Fuera Saturno. |

**Capítulo 2 · Ones gravitacionals.** La malla solo queda en `c2`, `espaitemps` y `fusio`.

| Beat | Qué se tiene que ver |
|---|---|
| `hulse` | Dos estrellas de neutrones, una con el haz de púlsar como un faro. La órbita se encoge poco a poco. |
| `weber` + `bicep2` | Júntalos en un solo «Fet o mite?»: la barra de aluminio de Weber y el polvo de la galaxia que engañó a BICEP2. Ahorra tiempo de guion. |
| ★ `ligo` | **El interferómetro en 3D.** La cámara viaja con la luz: láser, divisor, 4 km de tubo, espejo, vuelta. Las dos ondas se anulan. Pasa la onda gravitacional y el detector se enciende. Conserva los rótulos y el aviso de exageración. |
| ★ `gw170817` | **La kilonova.** Dos estrellas de neutrones se deforman, chocan, sale el chorro y 1,7 s después el destello gamma. La nube cambia de azul a rojo. |
| `ones-avui` | Las fusiones del catálogo como parejas de esferas, con el tamaño según su masa **real** (datos de GWOSC). Ninguna inventada. |

**Capítulo 3 · Forats negres**

| Beat | Qué se tiene que ver |
|---|---|
| `que-es` | El núcleo de una estrella se hunde, rebota y deja el agujero. Aclara que así nacen los estelares y que **el origen de los gigantes como M87\* aún se investiga**: ahora no se dice y lleva a confusión. |
| ★ `eht` | **La Tierra girando con los observatorios en su sitio real.** Las líneas que los unen giran con ella y, a medida que se llenan huecos, la imagen de M87\* pasa de mancha a anillo. Así se entiende por qué hace falta todo el planeta. |

**Capítulo 4 · Misteris actuals**

| Beat | Qué se tiene que ver |
|---|---|
| `frb` | Un pulso blanco cruza una nube de gas y sale separado en colores: los graves, los últimos. Sincronizado con el gráfico y el sonido que ya existen. |
| `magnetar` | La estrella con sus líneas de campo retorcidas, la corteza que se rompe y el estallido. |
| `peryton` | Un microondas en 3D en mitad del cosmos. Se abre la puerta y salta la señal. Es el gag de la presentación: cuídalo. |
| `webb` | El Webb se despliega. Al lado, una onda azul viaja, el espacio se estira y llega infrarroja. |
| `lrd` | Tras el zoom real, un corte de la hipótesis: un agujero negro dentro de una bola de gas denso. Sello HIPÒTESI. |
| `orc` | **Una esfera hueca, no un anillo plano.** Al girarla se entiende que el borde brilla más porque miramos a través de más gas. |
| `terra` | La Voyager 1 gira la cámara hacia atrás y dispara. Corte a la foto real. |

### 5. El contenido

- **Estructura de cada beat:** una pregunta o afirmación corta, la prueba en 3D y una frase de *i què?*.
- **Máximo 30 palabras en pantalla** (títulos y frases con sello), como mucho dos sellos. Lo demás pasa a
  `say` (guion) o se quita. El sello siempre acompaña a la frase que califica.
- **Duración total: 19:30 como máximo.** Ahora son 20:34 y el límite es 20:00. Si añades, quita.
- Escribe como habla una persona de 17 años que lo ha entendido. Las comparaciones, con cosas del aula o
  de Cataluña, y calculadas: escribe la cuenta en `PER-QUE.md`.

**Revisa estas frases contra la fuente original.** Son dudas mías, no errores confirmados:

| Beat | Duda |
|---|---|
| `hulse` | El púlsar se descubrió en 1974, pero la pérdida de energía se demostró años después. El texto junta las dos cosas. |
| `disc` | «Milions de graus» vale para discos de agujeros estelares. El gas que ve el EHT en M87\* está mucho más caliente. |
| `europa-tall` | Juno publicó una capa de hielo de 29 ± 10 km en la zona observada. Mira si «15–30 km» sigue siendo lo mejor. |

**Candidatos a «última hora»** (los he visto en búsquedas, no en el artículo). Entra como mucho uno por
capítulo, y sustituyendo algo:

- EHT: posible origen del chorro de M87\* (*A&A* 706, A27, enero de 2026).
- FRB 20250316A: el más brillante hasta su fecha, localizado a unos 130 millones de años luz; el Webb buscó su
  origen (*ApJL*, agosto de 2025).
- ORC doble RAD J131346.9+500320 (*MNRAS*, octubre de 2025).

**Regla absoluta:** no inventes cifras, fechas, citas, imágenes ni resultados. Si no lo puedes comprobar,
no entra, y lo apuntas en `AUDITORIA.md`. Nada que parezca una foto puede ser generado.

### 6. Dirección de arte y movimiento

- **Una composición por beat.** Reserva la zona del texto y coloca el 3D en el resto. Nunca texto encima
  de un planeta claro. Comprueba 1280×720, 1920×1080, 1280×800 y 1024×768.
- **Un solo gesto de cámara por beat**, con motivo: acercarse para revelar, seguir para explicar, parar
  para que hablen. Mientras el presentador habla, movimiento mínimo.
- **Contraste de ritmo.** Después de cada escena estrella, un beat casi quieto.
- **Transiciones con causa:** el pulso del púlsar que se convierte en la luz del láser de LIGO; el destello de la
  kilonova que se apaga hasta el negro del agujero; el microondas que se cierra y corta a negro.
- **Tipografía:** conserva Archivo y Newsreader. Mínimo ~22 px a 720p en todo lo que el público deba leer;
  las fuentes y créditos pueden ser menores.
- **Sonido:** cada sonido nuevo sale de un dato o de un objeto en pantalla. El silencio de `silenci` no se toca.
- **Prohibido:** destellos sin motivo, neón, partículas de relleno, rejillas «Tron», texto que se
  descodifica letra a letra y bloom que se coma el detalle.

### 7. Límites técnicos

- Un único HTML que funcione con doble clic, sin internet. **Máximo 25 MB** (ahora 6,9 MB).
- Texturas en WebP, 4K como máximo. Cada modelo, menos de 2 MB y 60k triángulos una vez optimizado.
- Carga y compila los modelos antes de que hagan falta y libera los de capítulos lejanos. Ningún tirón al avanzar.
- Gama baja: mismos modelos con menos detalle, sin sombras dinámicas. Nunca una escena vacía.
- Mantén teclas, rebobinado, `?noshake`, movimiento reducido, modo seguro y presentador. Regenera las
  imágenes fijas (`npm run stills`) y el guion (`npm run guio`).
- No puedes medir fps reales sin GPU: compara con la versión anterior y dilo así.

### 8. Fases

Commit y capturas antes/después al cerrar cada una. Sigue a la siguiente sin esperar, salvo que falte algo
que solo pueda decidir el grupo.

1. **Base.** Antialiasing, cielo, maquetación, `hulse` y `clipper` corregidos, texto recortado.
2. **Planetas y lunas** (3 bis), empezando por Europa. No pases a los demás hasta que aguante al lado de la foto
   de Galileo.
3. **Tubería de modelos** y Cassini en `gueisers`. No sigas hasta que esta escena sea excelente: marca el
   nivel de las demás.
4. **Las otras cuatro escenas estrella:** `tita`, `ligo`, `gw170817` y `eht`.
5. **Resto de escenas**, por capítulos.
6. **Contenido:** revisión de fuentes, `PER-QUE.md`, guion a 19:30.
7. **Pulido:** transiciones, sonido, gama baja, imágenes fijas, README y AUDITORIA.

### 9. Cuándo está acabado

Mira cada captura como un jurado que quiere suspenderla. Awwwards puntúa diseño 40 %, usabilidad 30 %,
creatividad 20 % y contenido 10 %. Un beat está acabado si:

- [ ] Sin sonido ni texto, se intuye qué está pasando.
- [ ] Se puede decir en una frase por qué existe esa escena.
- [ ] Lo que se ve es lo que dice el texto (nada de agujeros negros cuando se habla de estrellas de neutrones).
- [ ] Se lee desde la última fila y nada se pisa ni se corta en los cuatro tamaños.
- [ ] El modelo, sea nave o planeta, aguanta al lado de una foto real.
- [ ] Sello, tipo de imagen y fuente son correctos.
- [ ] Avanza, retrocede y se llega por salto de capítulo sin residuos ni errores en consola.

Al terminar, puntúa cada beat de 0 a 10 en `AUDITORIA.md`, antes y después, sin maquillar. Si alguno queda por
debajo de 8, di por qué. Di también qué no has podido comprobar.

### 10. Recursos y permisos

- Modelos: `github.com/nasa/NASA-3D-Resources` (clona solo lo que uses).
- Necesitas acceso de red a: `science.nasa.gov`, `photojournal.jpl.nasa.gov`, `astrogeology.usgs.gov`,
  `planetarymaps.usgs.gov`, `www.solarsystemscope.com`, `svs.gsfc.nasa.gov` (mapa estelar) y `gwosc.org` (catálogo).
- El entorno en la nube «Web-cultura-cientifica» ya permite todas menos las dos del USGS: inicia la sesión en él,
  no en «Default».
- Si una web está bloqueada, busca el mismo archivo en `commons.wikimedia.org` (despacio: limita las
  peticiones) y comprueba la licencia en su ficha. Si no aparece, dilo; no lo sustituyas en silencio.
- Anota cada recurso en `src/content/media.js`: autor, licencia y URL.
- Los nombres `[Nom 1]`…`[Nom 4]` los pone el grupo. No los inventes.
