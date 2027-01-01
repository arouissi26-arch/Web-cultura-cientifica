# ÚLTIMA HORA — concepto y storyboard

> Documento de partida. Lo que ha cambiado desde entonces: **no hay drone ni ningún sonido de fondo** (silencio mientras se habla), la malla del capítulo 2 es una
> lámina iluminada, el cielo son estrellas reales y las composiciones ya no son todas texto a la izquierda. El estado actual está en `PER-QUE.md`.

## Concepto

**Una transmisión que llega desde cada vez más lejos.** La pieza arranca como una señal de radio captada por una antena y termina en el borde del universo observable. No hay secciones, solo **un plano secuencia**: una única escena Three.js con una sola cámara que viaja por el espacio. Cada capítulo es un lugar más lejano que el anterior (Júpiter y Saturno, unos 1.300 millones de años luz, el corazón de M87, el universo primitivo), y con la distancia **todo se apaga**: el cielo pierde luz, el drone pierde armónicos, el texto se vuelve más escaso. Al final la cámara se aleja hasta que el universo entero es un punto, y la pregunta queda para la clase.

## Moodboard (en palabras)

- La pantalla de radar fosforescente de un observatorio de madrugada, el ruido blanco entre dos emisoras.
- Los créditos de un thriller de los 70 en formato 2.39:1: letras muy espaciadas, mucho negro, silencio.
- Hielo agrietado visto en sección, como una ilustración científica de museo, pero iluminada desde dentro.
- Una red de alambre que se deforma como una cama elástica bajo dos bolas de plomo.
- Un horizonte de sucesos con cero sonido: el corte a negro de una sala de cine.
- Placas fotográficas del cielo profundo, con miles de galaxias del tamaño de granos de polvo.

## Paleta (hex)

| Token | Hex | Uso |
|---|---|---|
| Negre de sala | `#000000` | Fondo y franjas. Negro puro, no gris tintado. |
| Fòsfor | `#EAF1F5` | Texto principal. Blanco frío, se lee en proyector. |
| Pols | `#7D8792` | Texto secundario, notas, fuentes. |
| Gel (cap. 1) | `#8FD3FF` | Europa, Encèlad, el océano. |
| Boira de Tità (cap. 1) | `#E59A45` | La transición a Tità. |
| Violeta d'espai-temps (cap. 2) | `#9B7BFF` | La malla y las ondas. |
| Incandescent (cap. 3) | `#FF8A2A` | Disco de acreción, anillo de M87*. |
| Vermell profund (cap. 4) | `#D3243B` | Los LRDs, el final. |

El color del cielo, del grano y de las luces interpola entre estos acentos según avanza la cámara: hielo → violeta → incandescente → rojo.

## Tipografías (empaquetadas por npm, funcionan offline)

- **Archivo Variable** (eje de anchura 62–125 %, peso 100–900). Una sola familia con dos papeles opuestos:
  - *Expandida y muy pesada* (125 %, 800) para "ÚLTIMA HORA", títulos y nombres de créditos con tracking ancho.
  - *Condensada y ultrafina* (62 %, 200) para los números gigantes (01–04, cifras, cuenta atrás).
- **Newsreader Variable** (serif con tamaño óptico) para las frases tipo tráiler: líneas completas, grandes, peso 400–500. El contraste serif/sans marca qué es *título* y qué es *narración*.

No hay monoespaciada: la telemetría usa Archivo condensada.

## Layout

```
┌──────────────────────────────────────────────┐  ← HUD superpuesto (marca, presentador)
│                                              │
│   [ escena 3D a pantalla completa ]          │
│                                              │
│  Frase de tráiler,                           │  ← narración: abajo a la izquierda,
│  dos líneas máx.          dato ── 62         │     alineada a la izquierda
│  nota pequeña             dato ── 3          │  ← cifras: columna derecha
└──────────────────────────────────────────────┘  ← HUD superpuesto (capítulo, progreso, ← 07/29 →, sonido)
```

- Pantalla completa a cualquier proporción (sin franjas). La interfaz va superpuesta con un degradado suave y se oculta a los 3 s sin mover el ratón. Por debajo de 16:9, el FOV se abre para conservar el encuadre horizontal.
- La narración se alinea a la izquierda en el tercio inferior (como un subtítulo de cine, pero enorme). Las title cards rompen la regla: número gigante a la izquierda y título expandido a la derecha.

## Principios

1. **Un solo lugar para la audacia en cada capítulo**: el momento estrella. Lo demás, sobrio.
2. **El texto se lee desde la última fila**: frases cortas, como mínimo unos 4 vw.
3. **Ninguna cifra inventada.** Si un dato es una estimación, el texto dice "podria" o "uns".
4. **La distancia se oye**: cada capítulo tiene menos sonido que el anterior, hasta el silencio absoluto del horizonte.

### Revisión contra los clichés de diseño generado

- Descartado: neón cian + magenta "sci-fi" y Orbitron/Michroma. Las sustituyen una paleta que cambia por capítulo y una tipografía editorial que juega con la anchura.
- Descartado: etiquetas en mayúsculas sobre cada bloque y separadores "A · B · C". Las mayúsculas espaciadas solo se usan donde el lenguaje de cine las pide (título y créditos).
- Descartado: monoespaciada para los datos, y tarjetas con bordes redondeados.

## Storyboard de beats

`→`/espacio = siguiente beat · `←` = anterior · `1–4` = capítulo · `F` = pantalla completa · rueda/trackpad/deslizar = un gesto, un beat.

| # | Beat | Imagen | Texto (catalán) | Sonido |
|---|---|---|---|---|
| — | Preloader | Osciloscopio con ruido, porcentaje de sincronización | "Senyal entrant" | — |
| — | Inicio | "Prem per començar" | | El audio arranca aquí |
| — | Transmisión | Cuenta atrás 3-2-1, la línea de señal se dispara, el título se descifra | | Estática, pitidos, sub-bass |
| 0 | Títol | Campo de estrellas, resplandor lejano de Júpiter | ÚLTIMA HORA · Descobriments del cosmos | Drone |
| 1 | Crèdits | Dolly lento hacia delante | Nombres con tracking | |
| 2 | Cap. 1 | Escombrada de luz y fundido breve a negro. Júpiter llena el fondo | 01 Llunes amb oceans, presentat per [Nom 1] | Whoosh |
| 3 | Europa | Europa de cerca, con sus grietas rojizas | Europa, una lluna de Júpiter coberta de gel | Drone de hielo |
| 4 | ★ Europa en sección | La luna se abre en cuña: hielo, océano luminoso, manto, núcleo. Profundidad de campo | Sota el gel hi ha un oceà | Grave |
| 5 | Encèlad | Viaje hasta Saturno y sus anillos; Encèlad diminuta | Encèlad: uns 500 km | Whoosh |
| 6 | ★ Guèisers | Cámara bajo el polo sur, los chorros disparan partículas contra la lente | Dispara aigua a l'espai (Cassini) | Silbido de chorro |
| 7 | Tità | Niebla naranja que lo envuelve todo | Mars de metà i età | |
| 8 | Cap. 2 | La niebla se disuelve en violeta, aparece la malla | 02 Ones gravitacionals, [Nom 2] | Whoosh |
| 9 | Espai-temps | Dos forats negres hunden la malla | Einstein, 1916 | Drone pulsante |
| 10 | LIGO | Trazo en L | Dos detectors, braços de 4 km | |
| 11 | ★ Fusió | Espiral cada vez más rápida, fusión, destello blanco, onda que deforma la pantalla, el chirp se dibuja | 14 de setembre de 2015 | **Chirp** + sub-bass |
| 12 | Dades | La malla sigue vibrando | 36 + 29 → 62 masses solars | |
| 13 | Nobel | | Anunciat el 2016, Nobel 2017 | |
| 14 | Cap. 3 | Viaje, todo se vuelve incandescente | 03 Les primeres fotos…, [Nom 3] | Whoosh |
| 15 | Disc | Miles de partículas, lente gravitacional | No es pot veure. El que l'envolta, sí | Rumor grave |
| 16 | EHT | | Un telescopi de la mida de la Terra | |
| 17 | ★ Caiguda | La cámara cae hacia la sombra, que crece hasta llenar la pantalla | Horitzó de successos | Todo baja… |
| 18 | Silenci | Negro absoluto | — | **Silencio total** |
| 19 | M87* | Aparece el anillo | Abril de 2019 | Un solo tono |
| 20 | Sgr A* | Los dos anillos lado a lado | Maig de 2022 | |
| 21 | Cap. 4 | Rojo profundo | 04 Misteris actuals, [Nom 4] | Whoosh |
| 22 | ★ FRBs | Destellos de radio por toda la pantalla | Duren mil·lisegons | Un pico por destello |
| 23 | Magnetar | | 2020: una pista dins la nostra galàxia | |
| 24 | LRDs | Deep field infinito, se encienden puntos rojos | Little Red Dots, JWST | Drone casi mudo |
| 25 | ORCs | Se dibujan anillos fantasmales | Cercles de ràdio, ASKAP | |
| 26 | ★ Alejamiento | Todo el universo colapsa en un punto | Com més lluny mirem… | |
| 27 | Outro | El punto se apaga | …més preguntes trobem. Preguntes? | Último acorde |
| 28 | Crèdits finals | Los créditos suben | Fuentes: NASA, ESA, LIGO, EHT, JWST, CSIRO/ASKAP | Fundido |
