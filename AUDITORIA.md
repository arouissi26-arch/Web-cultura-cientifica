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

## 8. Superprompt 3 · Fase 2 (planetas y lunas)

Antes/después: `docs/investigacion/capturas/fase2-abans-despres.jpg`. Cada astro junto a una foto real, con el mismo
ángulo y luz parecida: `planeta-europa.jpg`, `-io`, `-encelad`, `-saturn` y `-terra` (se repiten con `scripts/planetes.cjs`).

| Astro | Qué es real | Qué es estimado o inventado | Al lado de la foto |
|---|---|---|---|
| Europa | Mosaico USGS (Voyager/Galileo) y foto PIA19048 de la Galileo, colocada sobre el mapa por correlación (0,88) | Relieve en todo el disco; color fuera de la zona de la foto (incluida Tara Regio, y la etiqueta lo dice) | Casi igual. **No es una prueba independiente: esa foto forma parte del mapa.** El guion ya no dice que «encaixen» |
| Io | Mosaico USGS; tres penachos en las coordenadas de su volcán | Color corregido con una matriz ajustada a una foto en color natural de la Galileo; forma de los penachos | Muy parecido, algo menos saturado. El color tampoco es independiente |
| Encèlad | Mapa de Cassini PIA18435. Orientación comprobada con otra foto (PIA17202) que **no** se usa en el modelo | Relieve deducido de las sombras del mapa; rayas de tigre trazadas a mano sobre el mapa; géiseres recreados | Coinciden cráteres, fracturas y lisos. Junto a la sombra el relieve sale más áspero que en la foto |
| Júpiter | Mapa real, achatamiento 0,935 | Velocidad de las bandas y remolinos, aproximados; la sombra es la de una luna genérica | **Sin comparar**: no conseguí una foto con licencia. El mapa sigue a 2048×1024, no a 4K |
| Saturno | Mapa, perfil de los anillos a 4096 muestras, achatamiento 0,902, sombras calculadas | Surcos más finos que el perfil; tono de los anillos | Bien, con menos detalle de nubes que la foto. La luz no es idéntica (el Sol está al otro lado del plano) |
| Tità | Mapa infrarrojo PIA19658 | Niebla y capa azulada: modelo sencillo | **Sin comparar**: Commons no la sirvió |
| Tierra | Mapas de la NASA | Dispersión del aire, simplificada | Muy parecida al Apollo 17; las nubes son de otro día |

### Errores propios encontrados al comprobar
- Tara Regio estaba a 85° O; es 75° O (arXiv:2309.11684). Corregido.
- El penacho de Tvashtar estaba a 330 km; la NASA da 290 km (New Horizons). Corregido.
- El Sol estaba 40° por encima de los anillos de Saturno; el máximo real es 26,7°. Ahora 22°.
- Había texto sobre Júpiter al final de `tornada`, y etiquetas que rozaban el planeta en `credits`, `c1` y `europa`. Corregido.

### Notas por beat (0–10, criterio propio, mirando capturas; no en un proyector)

| Beat | Antes | Después | Por qué no llega a más |
|---|:-:|:-:|---|
| titol | 7 | 8 | El trozo de anillo iluminado tras la sombra es correcto, pero puede extrañar |
| credits | 7 | 8 | |
| c1 | 6 | 9 | |
| europa | 6 | 9 | El relieve en la línea día/noche se nota algo más que en la foto |
| europa-tall | 7 | 7 | No se ha tocado el corte: falta el campo magnético (fase 5) |
| marees | 5 | 7 | Io ayuda, pero sin la órbita ovalada no se ve **por qué** hay tirón (fase 5). Los penachos son pequeños: están a escala |
| europa-co2 | 4 | 7 | Falta el espectro, que es la prueba (fase 5) |
| encelad | 5 | 8 | El balanceo se entiende con la explicación, no solo; faltan las dos lunas cortadas (fase 5) |
| gueisers | 3 | 9 | |
| mite-vida | 6 | 7 | Es una diapositiva de texto; el fondo solo acompaña |
| tita | 3 | 8 | Falta la Huygens (fase 4) |
| clipper | 7 | 8 | La nave es un punto (fase 5) |
| tornada | 6 | 8 | |

### Comprobado
- `npm run maquetacio`: ningún problema en los cinco tamaños. `npm run revisa`: máximo 30 palabras y 2 sellos. Duración: 20:34, **igual que antes**;
  el límite de 19:30 es de la fase 6. En `marees` y `tita` el guion ha cambiado un poco y los segundos asignados no: hay que cronometrarlos.
- Capítulo 1 hacia delante, hacia atrás y a saltos: los mismos astros visibles en cada beat y 0 errores de consola.
- Archivo final: 11,6 MB (límite 25).
- Coste por fotograma, sin GPU, 960×540, fase 1 → fase 2:

| Gama | credits | europa | marees | encelad | gueisers | tita | clipper |
|---|--:|--:|--:|--:|--:|--:|--:|
| Alta (ms) | 103 → 154 | 100 → 192 | 89 → 169 | 107 → 167 | 96 → 225 | 95 → 106 | 116 → 119 |
| Baja (ms) | 32 → 34 | 33 → 41 | 28 → 37 | 33 → 37 | 29 → 45 | 29 → 30 | 34 → 34 |

  **Es más caro**: hasta 2,3 veces en alta y 1,6 en baja. Son cifras por software y no predicen los fps de un portátil.
  Hay que probarlo en el ordenador de clase; si no llega, la resolución baja sola y existen `?gamma=baixa` y el modo seguro.

### No comprobado
- Rendimiento con una tarjeta gráfica real, y aspecto en un proyector.
- Las alturas de Pele (300 km) y Prometheus (80 km) varían según la fecha y la fuente; son valores típicos, no de un día concreto.
- La posición exacta de los 36 puntos de salida de los géiseres: reparten las cuatro rayas, no copian el catálogo publicado.
- Los mapas vienen de copias (npm, Commons), no de las páginas de NASA/USGS, bloqueadas en esta sesión.

## 9. Superprompt 3 · Fases 4 a 7

Antes/después: `docs/investigacion/capturas/fase4-abans-despres.jpg` y `fase5-abans-despres.jpg`.
Ahora son 46 beats: `weber` y `bicep2` se han unido en `mites-ones`, y hay uno nuevo, `huygens`.

### Notas por beat (0–10, criterio propio, mirando capturas; no en un proyector ni con público)

| Beat | Antes | Después | Qué se ve ahora | Por qué no llega a más |
|---|:-:|:-:|---|---|
| europa-tall | 7 | 8 | El campo de Júpiter barre la luna y el océano responde | Las líneas son esquemáticas |
| marees | 7 | 8 | Europa recorre una órbita ovalada y se estira más cuando está cerca | |
| europa-co2 | 7 | 8 | La luz entra en el Webb, se abre y falta la del CO₂ | El espectro es esquemático, no los datos publicados |
| encelad | 8 | 9 | Dos lunas cortadas: la del hielo pegado casi no se mueve | |
| tita / huygens | 8 | 9 | La sonda baja y el último fotograma coincide con la foto real | |
| clipper | 8 | 8 | Nave completa delante de la Tierra | Nave modelada por código, sin planos: proporciones aproximadas |
| ligo | 5 | 8 | Se viaja con la luz por el brazo de 4 km | La instalación real es mucho más compleja |
| gw170817 | 3 | 8 | Dos estrellas de neutrones, 1,7 s y la nube que cambia de color | Es una recreación, no una simulación hidrodinámica |
| mites-ones | 4 | 8 | El cilindro de Weber y el polvo | Soporte y sensores, según descripciones publicadas |
| ones-avui | 4 | 9 | 350 fusiones con su masa real | |
| que-es | 6 | 8 | El núcleo se hunde y la estrella estalla | Tiempo y tamaños, muy lejos de la escala; lo dice |
| eht | 5 | 9 | La imagen se calcula con las posiciones reales de las antenas | Cálculo simplificado: parte de la imagen publicada, no de las medidas |
| frb | 6 | 9 | El pulso se separa en el gas, a la vez que el gráfico y el sonido | |
| magnetar | 3 | 8 | El campo se retuerce y la corteza se agrieta | Es el modelo más aceptado, no una observación |
| peryton | 4 | 9 | El microondas | |
| webb | 4 | 8 | Se despliega y recibe una onda estirada | Despliegue simplificado |
| lrd | 7 | 9 | El punto se abre dentro de la foto real y se ve la hipótesis cortada | |
| orc | 5 | 8 | Esfera hueca que se abre | Que sean cáscaras es una hipótesis; el título lleva interrogante |
| terra | 8 | 9 | La Voyager gira y dispara; después, la foto real | |
| mite-vida, mites-fn, lrd-mites | 7 | 7 | Sin cambios | Son diapositivas de texto: el fondo acompaña, no demuestra |

### Contenido
- `hulse`: el rótulo «1974» daba a entender que la pérdida de energía se vio ese año. Costó años de medidas; corregido.
- `disc`: «milions de graus» ya no está ni en pantalla ni en el guion (solo vale para discos de agujeros estelares).
- `europa-tall`: se mantiene «15–30 km». La Juno da 29 ± 10 km en la zona que sobrevoló; el guion lo cuenta.
- `ones-avui`: GWTC-6.0 (diciembre de 2026), 490 señales. Se dibujan solo las 350 que GWOSC publica con las dos masas.
- `que-es`: el origen de los agujeros gigantes sigue abierto; se dice.
- `eht-avui`: primera pista del origen del chorro de M87\* (2026), con sello de hipótesis. Sale la frase del cambio del campo magnético.
- `frb`: FRB 20250316A, a unos 130 millones de años luz. No he metido el doble ORC de 2025: solo cabía una novedad por capítulo.
- Guion: **19:29**, a unas 130 palabras por minuto. Está calculado, **no cronometrado con personas**, y no deja margen.

### Fallos propios encontrados al comprobar
- En `mites-ones` y `peryton` el veredicto se quedaba a medio aparecer: la animación del texto acababa después que la transición.
  Lo comprueba ahora `scripts/text-sencer.cjs`, que falla con la versión de antes y pasa con la actual.
- Los montajes de cámara movían la escena anterior. Corregido.
- `huygens` tenía poco contraste a 1024×768, y la etiqueta de `lrd` salía cortada al empezar el barrido. Corregido.
- El modelo del Webb tenía 81.000 triángulos; ahora, 53.000.

### Comprobado
- `npm run maquetacio` en los cinco tamaños, `npm run revisa` y `text-sencer`: ningún problema.
- Adelante, atrás y a saltos por todos los capítulos: el mismo estado en cada beat, sin objetos olvidados y 0 errores de consola.
- Gama baja y modo seguro mirados en capturas: ninguna escena vacía. Imágenes fijas regeneradas.
- Archivo final: 15,0 MB (límite 25). Un solo HTML que se abre con doble clic.

**Coste** (ms por fotograma, 960×540, **sin GPU**, versión original `c3b6d2b` → ahora):

| Gama | espaitemps | gw170817 | ligo | ones-avui | que-es | disc | frb | magnetar | peryton | webb | lrd | orc |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| Alta | 85 → 168 | 84 → 130 | 99 → 168 | 95 → 165 | 196 → 106 | 195 → 243 | 111 → 145 | 73 → 115 | 74 → 133 | 72 → 140 | 77 → 119 | 84 → 223 |
| Baja | 57 → 56 | 55 → 54 | 62 → 71 | 57 → 60 | 89 → 51 | 82 → 102 | 56 → 73 | 46 → 58 | 50 → 57 | 44 → 58 | 43 → 55 | 46 → 76 |

En alta cuesta más en casi todo: hasta el doble, y 2,7 veces en `orc` (llegó a 414 ms; se optimizó sin cambio visible).
En baja, entre igual y un 30 % más, menos `orc` (65 % más). Sin equivalente en la versión original, en alta: `huygens` 337, `europa-tall` 258,
`encelad` 237, `marees` 229, `europa-co2` 215, `mites-ones` 176, `clipper` 164 y `terra` 114. **La más pesada es `huygens`**: es la primera
que hay que mirar en el ordenador de clase. Son medidas por software, casi todas con dos procesos a la vez: comparan versiones, no dicen los
fps de un portátil. Si no llega, la resolución baja sola, y están `?gamma=baixa` y la tecla `S`.

### No comprobado
- Fluidez con una tarjeta gráfica real, aspecto en un proyector y sonido en altavoces. Hay que probarlo en el ordenador de clase.
- Un pase entero en tiempo real, con las cuatro personas.
- Júpiter y Tità siguen sin compararse con una foto real (Commons no las sirvió).
- Las naves y aparatos hechos por código (Clipper, LIGO, cilindro de Weber, microondas, antenas) no se han medido contra planos.

## 10. Prompt 4 · Cierre

Punto de partida: `bb988c4`. Todo se ha mirado en **gama baja**, que es lo que tocará en el Chromebook. Comparación de partida y final a 1366×768 y 1920×1080.

### Lo peor, primero
1. **Nadie lo ha visto en un Chromebook ni con una tarjeta gráfica.** Aquí se dibuja por software. Las cifras de abajo comparan versiones; no son fps.
2. **El agujero negro es mucho mejor, pero no más barato.** Ahora va a la misma resolución que el resto de la escena (antes, a menos y borroso) y cuesta lo mismo (`disc`, 235 → 233 ms). **Corrección:** eso era con menos píxeles; a igual resolución costaba más. Ver el apartado 11.
   Con `huygens` y `gw170817`, es lo que hay que mirar primero con la tecla `T`.
3. **El archivo pasa de 25 MB: 26,4 MB (25,2 MiB).** El motivo son los vídeos del modo seguro (6,8 MB). El prompt lo permitía con esa condición.
4. **El tiempo está calculado** (130 palabras por minuto más los silencios), no cronometrado con personas. No hay margen.
5. **Un fallo que venía de antes y que no vi hasta la última ronda:** en `m87`, el paso «nuestra simulación → como la vería el EHT → la foto
   real» no se veía nunca. La simulación se quedaba nítida y la foto entraba de golpe. Ya funciona, y ahora hay una prueba (`scripts/recorregut.cjs`) que llega a cada
   beat de tres maneras y las compara.

### Nota por beat

Se ha puntuado la captura en gama baja, como si hubiera que suspenderla: ¿se entiende desde la última fila?, ¿la imagen demuestra lo que dice el texto?, ¿es bonita?

| Beat | Antes | Ahora | Qué ha cambiado, o por qué no llega a 8 |
|---|:-:|:-:|---|
| Intro | 5 | 8 | El montaje final parpadeaba a 4,5 destellos por segundo; ahora, a 2 como mucho. Y entre titulares vuelve a haber negro |
| titol | 8 | 8 | Igual |
| credits | 4 | 8 | Nombres de verdad en lugar de `[Nom N]` |
| llegenda | 7 | 7 | **Es una tabla de ocho etiquetas.** Se explica hablando, y hace falta para entender el resto |
| c1 | 7 | 8 | Europa tapa a Júpiter: la luna es la protagonista |
| europa | 8 | 8 | Texto más corto |
| europa-tall | 8 | 8 | Grosor corregido: 15–25 km |
| marees | 7 | 8 | Europa grande, sola, y texto debajo. Al llegar, primero se cierra el corte y después se estira |
| europa-co2 | 8 | 8 | «Vindria de l'oceà», no «probablement» |
| encelad | 8 | 8 | Las dos lunas, centradas y grandes |
| gueisers | 8 | 9 | Cassini cruza los chorros a contraluz |
| mite-vida | 5 | 8 | Antes, texto sobre negro. Ahora se ve Encèlad con la nave |
| tita | 8 | 8 | Plano más cercano |
| huygens | 9 | 9 | Mismo plano. Sigue siendo de lo más pesado |
| clipper | 8 | 8 | Sin día exacto, que no aportaba nada |
| c2 | 3 | 8 | De una rejilla que no se veía a dos agujeros en una lámina iluminada |
| espaitemps | 3 | 8 | Lo mismo. La malla sigue siendo una metáfora, y la etiqueta lo dice |
| hulse | 7 | 8 | El haz barre la pantalla y se convierte en el láser de LIGO |
| ligo | 8 | 8 | Igual, con la entrada desde `hulse` |
| fusio | 4 | 9 | Los dos agujeros, solos y en grande. Después, los datos |
| dades | 6 | 8 | Gráfico un 50 % más alto y en el centro |
| gw170817 | 8 | 8 | «Ones i llum del mateix xoc»: antes decía «alhora», y no fue a la vez |
| mites-ones | 8 | 8 | Textos afinados |
| ones-avui | 8 | 8 | «Ja en són 490»: una cifra, un vistazo |
| c3 | 6 | 8 | Anillo con el cielo curvado alrededor |
| que-es | 4 | 8 | Restos de la supernova deformados por el agujero. Antes, un aro gris |
| disc | 4 | 9 | Ver la comparación de capturas. Es el plano de la obra |
| caiguda | 2 | 8 | Antes, texto sobre negro. Ahora se está cayendo de verdad: el cielo y el disco pasan al lado |
| silenci | 8 | 8 | Negro y silencio a propósito |
| eht | 8 | 8 | Comparación más fácil de imaginar: leer un periódico en Nova York desde París |
| m87 | 7 | 9 | Ya se ve el paso de simulación a resolución del EHT y a foto. La foto, a sangre |
| eht-avui | 5 | 9 | La imagen real de 2018 al lado de la de 2017. Antes se repetía la de 2017 |
| sgra | 7 | 8 | Tamaños a la misma escala del cielo |
| mites-fn | 4 | 8 | El Sol se cambia por un agujero y la Tierra sigue en su órbita. Antes, texto sobre una foto apagada |
| c4 | 3 | 8 | Campo profundo real del Webb. Antes, negro con puntos |
| frb | 8 | 8 | El sonido ya no suena si se pasa de largo |
| magnetar | 8 | 8 | Más cerca |
| peryton | 8 | 8 | Frase más clara |
| webb | 8 | 8 | «Surt ultraviolada», que es lo correcto |
| lrd | 8 | 8 | Fuentes al día |
| lrd-mites | 7 | 7 | **Es texto y seis recortes.** Son los recortes reales, y prefiero eso a inventar una escena |
| orc | 7 | 8 | La esfera, centrada |
| vora | 8 | 8 | «No és una paret», para no afirmar lo contrario |
| tornada | 8 | 8 | Acaba en negro a propósito |
| terra | 9 | 9 | Igual |
| outro | 6 | 7 | **Una palabra sobre estrellas.** Es la pantalla de las preguntas: no debe distraer |
| roll | 5 | 5 | **Letra que no se lee desde la clase.** Son las fuentes completas; sirven para consultarlas, no para leerlas en voz alta |

La nota la pongo yo mismo, que soy quien lo ha hecho. Vale más la opinión de alguien que no lo haya visto nunca.

### Sonido
- Antes: 3 de 45 beats por debajo de −60 dB cuando empieza a hablar quien presenta. Ahora: **45 de 45**. Cifras en `docs/mesures/silenci-abans.txt` y `silenci-despres.txt`.
- «Antes» se midió con el beat en reposo; «ahora», con la mezcla calculada desde que empieza el turno de palabra.
- Nadie lo ha oído en los altavoces de una clase. Solo sé que no se solapa con la voz, no que suene bien.

### Coste
Milisegundos por fotograma en gama baja a 1366×768, dibujando **por software**, una medida detrás de otra. Menos es mejor; no son fps de ningún ordenador.

| | huygens | gw170817 | disc | que-es | caiguda | gueisers | orc | europa |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| Antes | 244 | 296 | 235 | 243 | 131 | 142 | 160 | 133 |
| Ahora | 211 | 262 | 233 | 175 | 144 | 141 | 134 | 122 |

| | europa-tall | m87 | mites-fn | ligo | tita | c2 | espaitemps | fusio |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| Antes | 181 | 236 | 243 | 181 | 162 | 97 | 97 | 94 |
| Ahora | 120 | 73 | 77 | 108 | 96 | 112 | 108 | 104 |

**Corrección: esta tabla no compara a igual resolución** (la de «Ahora» tiene un 14 % menos de píxeles), así que casi toda la mejora venía de ahí. La buena es la del apartado 11.

Media de los 46: 131 → 110 ms (un 17 % menos). Suben `c2`, `espaitemps`, `fusio` (la lámina ahora tiene luz) y `caiguda` (antes no se veía nada). `m87` y `mites-fn` bajan
tanto porque antes calculaban el agujero debajo de la foto. Entre una tanda y otra hay un 10–20 % de ruido. La gama baja también dibuja menos píxeles que antes (950×534 en lugar de 1024×576).

### Seguridad
- **Modo seguro automático:** en un ordenador frenado a propósito salta a los 6 s. En la prueba sin frenar: toda la presentación con tres parones de un segundo y medio, y no salta.
- **Modo seguro con vídeos**, abriendo el archivo con doble clic y sin WebGL: vídeo, textos y sonido van a la vez (menos de 0,05 s de diferencia).
- **Destellos:** medidos sobre vídeo. La introducción pasaba del límite de 3 por segundo (4,5 en el montaje final) y venía de antes: **corregida**, 2 como mucho.
  Los diez vídeos y `c2`, `hulse`, `gw170817`, `frb`, `magnetar` y `peryton`: 1 como mucho en zonas grandes. Se repite con `scripts/flaixos.py`. Los demás beats, quietos, se han mirado a ojo.
- **Memoria gráfica**, entre 44 y 120 MB según el capítulo: se libera lo que queda lejos.
- **Memoria total:** el navegador entero ocupa aquí unos 1,5 GB con la web abierta (0,4 GB vacío). Cabe en un equipo de 4 GB, pero justo: hay que cerrar las demás pestañas.
  No se ha probado en uno de verdad. Se abre en unos 5 s.

### Recorrido
- Los 46 beats del archivo final, llegando de tres maneras (avanzando, retrocediendo y saltando): **0 errores de consola y el mismo estado**. Solo cambian las animaciones que aún están en marcha.
- Gamas baja (1366×768 y 1920×1080), media y alta: 0 errores y ninguna escena vacía.
- `maquetacio` en cinco tamaños, `revisa` y `text-sencer`: sin problemas. `c2` tenía poco contraste (4,9:1) y se ha corregido.
- Etiquetas miradas en movimiento en las 45 transiciones. Se corrigieron restos en `c2`, `encelad`, `marees` y `lrd`.

### Lo que pedía el prompt y no está
- **El destello de la kilonova no se convierte en el agujero de `c3`**: entre los dos hay dos beats (`mites-ones` y `ones-avui`). Habría que reordenar el capítulo 2.
- **Sin chorro** en el agujero: el que había parecía una barra gris. El prompt prefería ninguno a uno falso.
- **`eso2406` no es M87\* en 2018**, como decía el prompt, sino Sagitari A\* en luz polarizada. La de 2018 sale de arXiv:2505.10333 (CC BY 4.0).
- **Introducción y título** no tienen vídeo en el modo seguro: la intro es texto y funciona igual.

### No comprobado
- Chromebook, tarjeta gráfica, proyector y altavoces de verdad. El proyector se ha simulado.
- Un ensayo con las cuatro personas y un reloj.
- Cinco fuentes que no dejan leer el texto completo desde aquí; están marcadas con la letra C en `VERIFICACION.md`.

## 11. Optimización posterior

**Cómo se ha medido:** `scripts/cost.cjs`, gama baja, 1366×768, siempre a 1131×636 píxeles internos, un archivo cada vez, sin tarjeta gráfica. Los ms solo sirven para comparar:
en un Chromebook serán otros, y el porcentaje también puede cambiar. La máquina tiene ruido (10–20 % en alguna pantalla suelta); la media de las 46 es más fiable que un dato solo.

| ms por fotograma | original (`bb988c4`) | cierre (`4c3c04e`) | ahora |
|---|--:|--:|--:|
| **Media de los 46** | 167 | 157 | **113** |
| gw170817 | 361 | 365 | 196 |
| huygens | 343 | 357 | 217 |
| disc | 136 | 353 | 229 |
| que-es | 263 | 290 | 206 |
| caiguda | 207 | 243 | 199 |
| orc | 184 | 229 | 200 |
| silenci (pantalla negra) | 170 | 140 | 73 |

- Las 46 bajan respecto al cierre: un **26 % de media** (sin contar `m87`, que se midió en momentos distintos de su animación).
- **Lo malo:** `disc` y `orc` siguen costando más que en la versión original. En `disc`, el agujero se calcula ahora a resolución completa; antes, a menos.

**Qué se ha hecho**
- **Ruido leído, no calculado** (`src/core/soroll3.js`, solo gama baja): un cubo de 128³ que se genera al abrir y comparten las escenas. El tiempo de apertura no cambia (unos 4 s).
  El dibujo concreto de las nubes es otro; el aspecto, el mismo.
- **Resplandor a la mitad de resolución** (solo gama baja): era la mitad del coste de los filtros, y se paga en todas las pantallas.
- **Agujero negro:** el filtro con que se leía el gas era más de la mitad del coste. Ahora se hace una lectura simple. Misma imagen y mismo parpadeo (0,0205 frente a 0,0204).
- **Huygens y kilonova:** no se calcula lo que no se ve (cielo tapado, detalle lejano, gas vacío).

**Fallo antiguo corregido:** en el choque de estrellas de neutrones, durante unas dos décimas la estrella se convertía en una barra cortada. Ahora la fusión es continua.

**Comprobado:** las 46 pantallas comparadas antes/después; los 46 beats avanzando, retrocediendo y saltando, 0 errores; las escenas tocadas, también en gama media, alta y modo seguro, 0 errores.
**Sin comprobar:** sigue sin probarse en un Chromebook.

## 12. Dos fallos vistos en un ordenador real (vídeos)

**1. Pantalla negra a bloques en el púlsar.** El 3D desaparecía y solo asomaban trozos rectangulares; el texto seguía.
- Causa: en el borde de una forma, un shader hacía `pow()` de un número negativo por una milésima. Cada tarjeta gráfica responde algo distinto: unas, cero; otras, «no es un número» (NaN).
  El filtro de brillo extiende ese píxel y tapa la pantalla. El emulador con el que se había revisado todo responde cero: por eso no se vio.
- Alcance: imitando una tarjeta estricta, salía también en otros 12 puntos en gama baja (`encelad`, `europa-tall`, `marees`, `europa-co2`, `ligo`, `mites-fn`, `frb`, `magnetar`, `peryton`, `orc`, `vora`, `c4`).
- Arreglo: `src/core/segur.js` cambia esas operaciones por versiones que siempre dan un número, en todos los shaders. Segunda barrera en los filtros: un píxel sin valor queda negro y no se extiende.
- Herramienta nueva: `scripts/valors.cjs` imita la tarjeta estricta y busca esos píxeles. Hay que pasarla si se toca un shader.

**2. Contorno dentado en la esfera del universo (`vora`).** La cámara está a unas 12.000 unidades y el límite de dibujo era 9.000: se comía el borde. Ahora es 20.000.
Este sí se veía en las capturas de revisión y se pasó por alto.

**Comprobado:** 46 beats con la tarjeta imitada, en gama baja y alta: 0 píxeles sin valor. Con un NaN metido a propósito, la versión anterior se queda negra como en el vídeo y la nueva mantiene la escena.
Píxel a píxel, con y sin arreglo sobre el mismo fotograma, los 46 puntos en gama baja son iguales salvo píxeles sueltos de borde y `vora` (que es lo que se quería cambiar).
Esa comparación sirvió: la primera versión del arreglo rellenaba de blanco el agujero negro de `lrd`, y se corrigió.
Los 46 beats avanzando, retrocediendo y saltando, 0 errores (pasado antes de esa última corrección, que solo toca `pow(x, 2.0)`).
Coste, con el mismo fotograma: 101 → 102 ms (huygens), 82 → 83 (disc), 39 → 39 (gw170817).
**Sin comprobar:** no se ha vuelto a probar en el ordenador del vídeo.
