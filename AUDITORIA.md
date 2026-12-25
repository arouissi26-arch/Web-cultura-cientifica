# Auditoría de «ÚLTIMA HORA» — antes y después

**Antes** = versión `d2822f4` (la que había al empezar el PROMPT-MEJORA-2). **Después** = esta versión.
Notas de 0 a 10, **duras**: un 10 significa que no se me ocurre cómo mejorarlo con los medios que tenemos; un 5, que cumple a medias.

Criterios por beat:

- **Rig.** Rigor: cifras correctas, con fuente primaria y fecha.
- **Cert.** Certeza: se distingue lo que es hecho, hipótesis, especulación o falso.
- **Img.** Tipo de imagen: queda claro si lo que se ve es real, una reconstrucción, una simulación o una metáfora.
- **Clar.** Claridad: un compañero de bachillerato lo entiende a la primera.
- **Vis.** Impacto visual en un proyector (legibilidad incluida).

«—» = el beat no existía.

## 1. Resumen

| Criterio global | Antes | Después | Comentario |
|---|:-:|:-:|---|
| Rigor y fuentes | 6 | 8 | Antes: «la primera foto d'un forat negre» e «imatge real, no una recreació» (es una reconstrucción a partir de datos de radio), y el océano de Europa dado como hecho. Ahora cada cifra tiene fuente, y las que no he podido contrastar con la fuente primaria están listadas al final. |
| Certeza (hecho / hipótesis / especulación / falso) | 1 | 9 | Antes no existía. Ahora: 4 sellos con color **y forma**, un beat de leyenda y, como mínimo, una falsedad desmontada por capítulo (Weber, BICEP2, «el Webb ha refutat el Big Bang», «un forat negre ho aspira tot», «ja s'ha trobat vida», perytons). |
| Tipo de imagen | 2 | 9 | Antes solo algunas notas. Ahora una etiqueta permanente en cada escena y en cada foto, y barridos «Recreació ↔ Imatge real» (Europa y JADES) o equivalentes (simulación → datos de LIGO, simulación → resolución del EHT → M87* real). |
| Guion y tiempo | 1 | 8 | Antes: 301 palabras de notas (unos 2,5 min). Ahora: 2.236 palabras, 18:20 contando intro y silencios, con un presentador por capítulo, transiciones y un «Fet o mite?». Falta ensayarlo con cronómetro: el ritmo real de cada presentador dirá si sobra o falta texto. |
| Capítulo 2 (LIGO) | 3 | 8 | Antes: un tubo con texto y dos esferas brillantes. Ahora: interferómetro visto desde arriba con el movimiento exagerado **y avisado**, datos reales de GWOSC con el desfase de ~7 ms, chirp sincronizado con el sonido, Hulse-Taylor, GW170817, el recuento GWTC y BICEP2 como falsedad. |
| Intro | 3 | 8 | Antes: 7 s de título que se descodifica. Ahora: 43 s de teletipo con 8 titulares reales y fechados, destellos con etiqueta, colapso, 1 s de silencio y título. No la he visto en un proyector real. |
| Rendimiento en gama baja | 3 | 7 | Ver el apartado 3. Hay detección automática, ajustes de gama baja y un modo seguro que nunca deja la pantalla negra. Las cifras son de SwiftShader (CPU), no de un portátil real. |
| Accesibilidad | 6 | 8 | Los sellos se distinguen por la forma (sin depender del color), se respeta `prefers-reduced-motion` (también en la intro), el texto vive en el DOM (`aria-live`) y la navegación con teclado no ha cambiado. |

## 2. Beat a beat

Formato: Antes → Después.

| # | Beat | Rig. | Cert. | Img. | Clar. | Vis. | Qué ha cambiado / qué falla todavía |
|--:|---|:-:|:-:|:-:|:-:|:-:|---|
| 1 | titol | — → 9 | — → — | 2 → 8 | 6 → 8 | 6 → 8 | Intro nueva (teletipo con titulares reales). Se ha quitado el cohete, que no era creíble. |
| 2 | credits | 8 → 8 | — | 3 → 7 | 8 → 8 | 6 → 6 | Sin la cofia del cohete. Es correcto, pero visualmente plano. |
| 3 | llegenda | — → 9 | — → 10 | — → 10 | — → 8 | — → 7 | Beat nuevo: explica los 4 sellos y los 4 tipos de imagen antes de empezar. |
| 4 | c1 | 6 → 8 | — | 3 → 8 | 7 → 8 | 7 → 7 | Etiqueta «no a escala: Júpiter, Europa y Saturno no están juntos». |
| 5 | europa | 7 → 9 | 3 → 9 | 5 → 10 | 7 → 8 | 6 → 8 | Textura real (mosaico USGS) y barrido «Recreació ↔ Imatge real», ahora con la línea en el centro del disco. |
| 6 | europa-tall | 5 → 8 | 2 → 9 | 5 → 8 | 7 → 8 | 6 → 8 | «Sota el gel, un oceà» pasaba por hecho; ahora es HIPÒTESI con la prueba (inducción magnética, Galileo). Corte plano del océano. Las etiquetas pueden quedar cerca del borde derecho en pantallas 4:3. |
| 7 | europa-co2 | — → 8 | — → 9 | — → 8 | — → 7 | — → 6 | Beat nuevo (Webb, 2023). Visualmente es Europa de cerca sin nada más. |
| 8 | encelad | 7 → 8 | 3 → 9 | 5 → 8 | 7 → 8 | 7 → 7 | |
| 9 | gueisers | 7 → 8 | 3 → 9 | 5 → 9 | 7 → 8 | 6 → 7 | Simulación de los géiseres y foto real de Cassini. |
| 10 | mite-vida | — → 9 | — → 10 | — → 8 | — → 9 | — → 6 | Falsedad nueva: «ja s'ha trobat vida». |
| 11 | tita | 8 → 8 | 3 → 9 | 6 → 8 | 7 → 8 | 6 → 7 | Descenso a través de la neblina y foto de Huygens. Tità «en revisión» (Petricca 2025). |
| 12 | clipper | 8 → 9 | 4 → 8 | 5 → 8 | 8 → 8 | 6 → 6 | |
| 13 | c2 | 6 → 8 | — | 2 → 9 | 7 → 8 | 6 → 7 | La malla está marcada como METÀFORA y es menos «Tron». |
| 14 | espaitemps | 7 → 8 | 3 → 8 | 2 → 9 | 6 → 8 | 6 → 7 | Agujeros negros como sombras con lente, no esferas brillantes. |
| 15 | hulse | — → 8 | — → 9 | — → 8 | — → 7 | — → 6 | Beat nuevo: primera prueba indirecta. |
| 16 | weber | — → 8 | — → 10 | — → 8 | — → 8 | — → 6 | Falsedad nueva (Weber, 1969). |
| 17 | ligo | 6 → 9 | 3 → 9 | 3 → 9 | 5 → 9 | 4 → 8 | Antes, un tubo. Ahora, un interferómetro en L con el movimiento exagerado y el aviso «real: 0,000000000000000004 m, unas 400 veces menos que un protón». |
| 18 | fusio | 7 → 9 | 3 → 9 | 3 → 9 | 6 → 8 | 6 → 8 | Chirp grande y sincronizado; encima, los datos reales de Hanford. |
| 19 | dades | 7 → 9 | 3 → 9 | 3 → 10 | 6 → 8 | 5 → 8 | Datos reales de GWOSC: Livingston se desplaza 6,9 ms y encaja con Hanford. |
| 20 | gw170817 | — → 9 | — → 9 | — → 8 | — → 8 | — → 6 | Beat nuevo. Visualmente pobre: solo la malla. |
| 21 | bicep2 | — → 9 | — → 10 | — → 8 | — → 8 | — → 6 | Falsedad nueva (BICEP2, 2014). |
| 22 | ones-avui | 8 → 8 | 3 → 9 | 3 → 8 | 6 → 7 | 5 → 6 | GWTC-4.0 y NANOGrav. Mucha información en poco espacio. |
| 23 | c3 | 6 → 8 | — | 3 → 8 | 7 → 8 | 8 → 8 | |
| 24 | disc | 7 → 8 | 3 → 8 | 3 → 9 | 7 → 8 | 8 → 9 | Chorro (jet) añadido y etiquetado como simulación. |
| 25 | eht | 7 → 8 | 3 → 8 | 3 → 8 | 7 → 8 | 7 → 8 | |
| 26 | caiguda | 6 → 8 | 2 → 9 | 3 → 8 | 6 → 8 | 8 → 8 | Especulación nueva: «túnel a otro universo». |
| 27 | silenci | — | — | — | 8 → 8 | 7 → 7 | |
| 28 | m87 | 4 → 9 | 3 → 9 | 1 → 10 | 6 → 9 | 8 → 9 | Antes: «la primera foto», «imatge real, no una recreació» (incorrecto). Ahora: simulación nítida → misma simulación a la resolución del EHT (haz de ~20 µas) → reconstrucción real de M87*. |
| 29 | mites-fn | — → 9 | — → 10 | — → 9 | — → 9 | — → 7 | Falsedad nueva: «ho aspira tot». |
| 30 | sgra | 8 → 9 | 3 → 8 | 4 → 9 | 7 → 8 | 7 → 7 | |
| 31 | eht-avui | — → 8 | — → 9 | — → 9 | — → 7 | — → 7 | Beat nuevo (2024–2025). |
| 32 | c4 | 6 → 8 | — | 3 → 8 | 7 → 8 | 5 → 5 | El 3D del capítulo 4 es oscuro y vacío. |
| 33 | frb | 6 → 9 | 3 → 9 | 3 → 9 | 5 → 9 | 4 → 8 | Gráfico de dispersión real (DM 332,7) con sonido (800→400 MHz) y foto real de CHIME (CC BY-SA). Antes, un CHIME en 3D poco creíble. |
| 34 | magnetar | 8 → 9 | 3 → 9 | 3 → 8 | 7 → 8 | 5 → 5 | |
| 35 | peryton | — → 9 | — → 10 | — → 7 | — → 9 | — → 4 | Falsedad nueva (¡eran microondas!). Sin imagen propia: el beat se apoya solo en el texto. |
| 36 | lrd | 7 → 8 | 5 → 9 | 3 → 9 | 6 → 8 | 5 → 8 | Zoom ×16 en el campo profundo real (JADES). El punto marcado es un **candidato** y se dice. |
| 37 | lrd-mites | — → 8 | — → 10 | — → 9 | — → 8 | — → 7 | Falsedad nueva: «el Webb ha refutat el Big Bang». |
| 38 | orc | 7 → 8 | 5 → 9 | 3 → 6 | 6 → 7 | 5 → 6 | **No hay imagen real** de ORC con licencia libre: la recreación está etiquetada, pero no podemos superponerla a una imagen óptica. |
| 39 | allunyament | 7 → 9 | — | 6 → 10 | 7 → 8 | 6 → 8 | Pale Blue Dot con la Tierra marcada. |
| 40 | outro | — | — | 4 → 8 | 7 → 8 | 6 → 7 | «Preguntes?» grande. (Los seis mitos del guion se presentan al público como «Fet o mite?»: primero preguntamos y luego lo tachamos.) |
| 41 | roll | 7 → 9 | — | — | 7 → 7 | 6 → 6 | Fuentes y créditos de cada imagen (generados a partir de `media.js`). |

## 3. Rendimiento

Medido con Playwright en un Chromium **sin GPU** (SwiftShader, renderizado por CPU), a 1366×768, en todos los beats: 2,5 s de medición al final de cada beat, contando los fotogramas que dibuja el motor. **No es un portátil real**: un portátil con gráfica integrada irá varias veces más rápido. Sirve para comparar versiones entre sí, no para dar los fps del día D.

| Resumen (fps) | Antes | Gama alta | Gama baja |
|---|--:|--:|--:|
| Media de los 41 beats | 10,5 | 10,0 | **15,9** |
| Peor beat | 3,3 (caiguda) | 2,8 (caiguda) | **6,8** (m87) |
| Agujero negro (disc, eht, caiguda, m87, mites-fn) | 4,2 | 3,8 | **7,9** |
| Memoria al final (geometrías / texturas / heap JS) | 28 / 31 / 28 MB | 30 / 31 / 31 MB | 29 / 21 / 29 MB |

- La gama baja casi **duplica** los fps en el agujero negro y los multiplica por 1,5 de media.
- La gama alta va igual o un poco peor que antes: tiene más contenido (chorro, descenso a Tità con más neblina, gráficos). En Tità el descenso cuesta: 6,9 fps en alta y 9,4 en baja (antes, 8,0).
- La memoria no crece al recorrer la presentación entera (50 programas de shader compilados durante la carga, sin fugas visibles en geometrías ni texturas).
- En SwiftShader la detección automática elige **gama baja** (render por programario). Los umbrales para alta y media (4 y 14 ms por pasada de la prueba) son estimaciones sin calibrar en portátiles reales.
- **Modo seguro**: medido a 60 fps (sin 3D). Las 41 imágenes fijas ocupan 624 kB en WebP.
- **Peso**: `ULTIMA-HORA.html` ocupa 5,8 MB (3,8 MB en gzip). Antes, 4,8 MB. El aumento viene de las imágenes del modo seguro (+0,8 MB en base64), de la foto de CHIME y de la intro.

<details><summary>Tabla completa por beat (fps)</summary>

| Beat | Antes (6b04062) | Ahora, gama alta | Ahora, gama baja |
|---|--:|--:|--:|
| titol | 6,8 | 7,1 | 10,4 |
| credits | 8,0 | 10,2 | 15,4 |
| llegenda | 11,0 | 11,1 | 15,7 |
| c1 | 9,8 | 9,7 | 13,8 |
| europa | 9,5 | 9,4 | 13,5 |
| europa-tall | 9,8 | 9,5 | 13,2 |
| europa-co2 | 9,8 | 9,0 | 13,2 |
| encelad | 9,1 | 9,1 | 12,8 |
| gueisers | 11,5 | 11,5 | 16,7 |
| mite-vida | 12,1 | 11,9 | 17,0 |
| tita | 8,0 | 6,9 | 9,4 |
| clipper | 8,3 | 7,1 | 12,1 |
| c2 | 11,7 | 11,4 | 17,5 |
| espaitemps | 11,7 | 10,7 | 17,4 |
| hulse | 11,7 | 11,3 | 18,2 |
| weber | 11,3 | 11,0 | 16,7 |
| ligo | 10,6 | 9,9 | 16,0 |
| fusio | 11,6 | 10,5 | 17,6 |
| dades | 11,7 | 11,6 | 17,9 |
| gw170817 | 11,1 | 11,5 | 17,7 |
| bicep2 | 11,7 | 10,5 | 17,4 |
| ones-avui | 11,4 | 10,5 | 17,6 |
| c3 | 7,3 | 4,5 | 12,6 |
| disc | 4,5 | 4,1 | 9,3 |
| eht | 4,8 | 4,5 | 8,5 |
| caiguda | 3,3 | 2,8 | 7,8 |
| silenci | 13,3 | 11,9 | 19,8 |
| m87 | 4,1 | 3,5 | 6,8 |
| mites-fn | 4,5 | 4,0 | 7,0 |
| sgra | 13,5 | 12,9 | 19,5 |
| eht-avui | 13,0 | 9,9 | 19,0 |
| c4 | 13,9 | 13,1 | 20,0 |
| frb | 12,5 | 12,4 | 18,9 |
| magnetar | 13,3 | 12,7 | 19,9 |
| peryton | 12,9 | 13,2 | 20,3 |
| lrd | 13,8 | 13,5 | 20,3 |
| lrd-mites | 14,4 | 12,0 | 19,9 |
| orc | 13,6 | 12,7 | 20,1 |
| allunyament | 12,9 | 13,5 | 21,0 |
| outro | 13,5 | 13,3 | 21,7 |
| roll | 13,8 | 13,6 | 21,1 |

</details>

## 4. Lo que todavía falla (sin maquillaje)

- **El 3D del capítulo 4 es pobre.** FRB, magnetar, perytons y LRD pasan sobre un fondo casi negro; lo salvan los gráficos y las fotos reales, no el 3D.
- **ORC**: no hay ninguna imagen real con licencia libre que pueda incrustar (las de CSIRO/MeerKAT no tienen una licencia clara para redistribuirlas en un HTML).
- **Kerr (agujero negro en rotación)**: no lo he hecho. El agujero negro es de Schwarzschild (sin rotación). El chorro es una recreación visual, no una simulación magnetohidrodinámica.
- **Intro, LIGO y M87 en un proyector**: solo los he visto en capturas de un Chromium sin GPU (SwiftShader). Los tiempos de la intro se alargan en SwiftShader; en un portátil normal deberían ir a su ritmo, pero no lo he podido comprobar.
- **Cifras sin contrastar con la fuente primaria** (sí con fuentes secundarias fiables): Kivelson 2000, Villanueva/Trumbo 2023, Thomas 2016, Postberg 2023, Hulse-Taylor 1975, Weber 1969, BICEP2/Planck 2015, Lingam y Loeb 2017, Matthee 2024, Coil 2024, Norris 2021, y los DOI de Petricca, Levin (Juno) y de Graaff/Naidu. Las referencias están en `GUIO.md`; conviene que alguien del grupo abra cada enlace antes del día D.
- **Titulares de la intro**: las fechas corresponden al anuncio o a la publicación (LIGO 11/02/2016, EHT 10/04/2019 y 12/05/2022, FRB del magnetar 28/04/2020, Encèlad 14/06/2023, Europa CO₂ 21/09/2023, Clipper 14/10/2024, catálogo de CHIME en enero de 2026). La del catálogo de CHIME sale del número de arXiv (2601), no de una nota de prensa.

## 5. Segunda ronda: agujero negro y final

Detalle, fuentes, maquetas y propuestas descartadas en `INVESTIGACION-AGUJERO-NEGRO.md`.
Capturas antes/después en `docs/investigacion/capturas/` (recortes al 300 %, secuencias de la caída
y del final).

| Beat | Antes, alta | Después, alta | Antes, baja | Después, baja |
|---|--:|--:|--:|--:|
| c3 | 7,1 | 6,0 | 13,2 | 10,1 |
| disc | 4,3 | 4,3 | 9,7 | 10,1 |
| eht | 4,7 | 4,1 | 9,7 | 8,4 |
| caiguda | 3,4 | 7,9 | 8,2 | 14,0 |
| silenci | 13,3 | 13,5 | 19,8 | 21,7 |
| m87 | 4,2 | 3,6 | 7,1 | 7,2 |
| mites-fn | 4,4 | 4,4 | 6,9 | 7,2 |
| sgra | 13,3 | 13,2 | 21,3 | 18,4 |
| eht-avui | 13,2 | 12,1 | 19,9 | 20,1 |
| orc | 13,9 | 13,5 | 18,1 | 18,2 |
| allunyament | 13,4 | — | 20,1 | — |
| vora | — | 11,9 | — | 17,4 |
| tornada | — | 14,1 | — | 21,7 |
| terra | — | 13,6 | — | 21,4 |
| outro | 14,2 | 11,9 | 21,4 | 21,3 |
| roll | 13,6 | 13,2 | 21,0 | 21,3 |

## 6. Tercera ronda: el «com» i el «per què»

Petició del professor: la presentació ha d'ensenyar, no només donar notícies. S'han afegit tres beats
i s'han ampliat cinc, amb fonts comprovades (desembre de 2026):

| Beat | Què explica | Font comprovada |
|---|---|---|
| `marees` (nou) | Per què l'oceà d'Europa no es glaça (calor de marea; prova: volcans d'Io) i per què hi busquem vida (aigua, química, energia). Europa s'estira cap a Júpiter, exagerat i etiquetat com a metàfora | NASA, europa.nasa.gov «Ingredients for Life» (diu «Models also suggest» → segell HIPÒTESI per a Europa); NASA, Io |
| `europa-co2` | Com ho detecta el Webb: espectre, «empremta dactilar» de cada molècula | ESA/Webb, «Spectroscopy with Webb» |
| `ligo` | El làser rebota unes 300 vegades a cada braç | LIGO Caltech, «LIGO’s Interferometer» |
| `dades` | Per què calen dos detectors (soroll local; >10 ms de diferència = es descarta) | LIGO Caltech, «LIGO Detectors» i FAQ |
| `gw170817` | Estronci identificat a la kilonova; l'or, hipòtesi | Watson et al., Nature (2019), doi:10.1038/s41586-019-1676-3 |
| `ones-avui` | Per a què serveixen: un sentit nou per a coses que no fan llum | (síntesi; sense xifres noves) |
| `que-es` (nou) | Què és un forat negre i com neix (≥ ~20 masses solars); la Terra caldria comprimir-la a < 2 cm | NASA «Black Hole Types»; 2GM/c² = 8,87 mm (càlcul) |
| `frb` | Per a què serveixen: «pesar» la matèria ordinària entre galàxies | Macquart et al., Nature (2020), doi:10.1038/s41586-020-2300-2 |
| `webb` (nou) | Per a què serveix el Webb: mirar lluny = mirar enrere, per què infraroig, mirall de 6,5 m, L2, < 50 K. Foto real del telescopi | NASA, Webb FAQ; foto NASA/Chris Gunn (ESA/Webb weic2201a) |

Per no passar-nos de temps s'han escurçat altres textos del guió (cap segell ni cap dada de pantalla
eliminada; només frases dites). Resultat: **2.516 paraules, 20:34 de temps objectiu** (abans 18:53).
És mig minut per sobre dels 20 minuts: el cronòmetre total del presentador es posa vermell als 20:34.

No comprovat: els números de volum i pàgina de Watson i Macquart (s'han posat els DOI, que sí que
s'han comprovat a arXiv); la data exacta de la foto del Webb (ESA/Webb només diu que és de proves a
terra, abans del llançament).

## 7. Superprompt 3 · Fase 1 (base)

Capturas antes/después de los 46 beats: `docs/investigacion/capturas/fase1-abans-despres-1.jpg` y `-2.jpg`.
«Antes» = commit `c3b6d2b`.

| Fallo | Causa encontrada | Arreglo | Cómo se ha comprobado |
|---|---|---|---|
| Bordes dentados | El compositor de postproceso no tenía multimuestreo | Alta: MSAA ×4. Media: SMAA. Baja: nada | Capturas |
| Cielo azul marino y estrellas inventadas | Degradado y puntos aleatorios | Negro real, 9.931 estrellas de Hipparcos en su sitio y Vía Láctea muy tenue. El color de capítulo, solo en la tipografía | Orientación contrastada con el catálogo (correlación 195,9 frente a 41,9 de la siguiente opción) |
| Texto sobre objetos claros, etiqueta pegada al título, leyenda cortada | Sin zonas reservadas | Columna de texto a la izquierda y objeto a la derecha (desplazamiento óptico `s` en el storyboard); una sola unidad de texto proporcional a la pantalla, con mínimo de 22 px a 720p | `npm run maquetacio`: cortes, solapes, tamaño y contraste ≥ 7:1 en 1280×720, 1920×1080, 1280×800, 1024×768 y 1120×630 |
| Anillo grande de M87* sobre Sagitari A* | La foto real solo se retiraba al **terminar** la transición: la tapaba durante todo el paso | Se retira al empezar a salir del beat | Reproducido en la versión antigua y repetido en la nueva, a 300, 1000, 1700, 2400, 3300 y 4100 ms |
| Esquema de LIGO pegado en capítulos posteriores (no estaba en la lista) | Al saltar por encima, la escena dejaba de actualizarse antes de apagar su canvas | Cada escena apaga lo suyo al salir | Prueba de saltos |
| `hulse` con agujeros negros | Reutilizaba la escena de LIGO | Dos estrellas de neutrones: órbita con e = 0,617 y masas 1,44/1,39 reales; tamaños, ritmo y encogimiento exagerados, y lo dice | Captura |
| `clipper` delante de Saturno | Reutilizaba la escena de Tità | La Tierra con mapas de la NASA, trayectoria hiperbólica a 1,5 radios (3.200 km de altura) y Júpiter como punto | Captura |
| Demasiado texto | — | 30 palabras y 2 sellos como máximo por beat | `npm run revisa` |

**Coste del antialiasing** (alta, 960×540, sin GPU, mediana de 16 fotogramas; incluye también el cielo nuevo y el resto
de cambios): `europa` 93 → 104 ms, `espaitemps` 77 → 108 ms, `orc` 66 → 87 ms. Es entre un 12 % y un 40 % más
**por software**, donde el multimuestreo sale especialmente caro. En una tarjeta gráfica real no lo he podido medir;
si no llega, la resolución baja sola como antes.

**No comprobado en esta fase:** la fecha y la altura del paso de Clipper por la Tierra salen de fuentes secundarias (no pude
abrir la nota de la NASA). La excentricidad de la trayectoria es ilustrativa. `gw170817` sigue enseñando un
agujero negro donde deberían chocar dos estrellas de neutrones, y `magnetar` y `webb` siguen casi vacíos: son de las fases 4 y 5.

La red: esta sesión arrancó en el entorno «Default», sin acceso a NASA, USGS ni Solar System Scope, y no se dejó
pasar al entorno «Web-cultura-cientifica» («the summary of this move is too long for the approval prompt»).
Commons respondía 429 (demasiadas peticiones) casi siempre. Los mapas salen de paquetes de npm que redistribuyen los originales;
la procedencia de cada uno está en `src/content/media.js`.
