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

PENDIENTE_BENCH

## 4. Lo que todavía falla (sin maquillaje)

- **El 3D del capítulo 4 es pobre.** FRB, magnetar, perytons y LRD pasan sobre un fondo casi negro; lo salvan los gráficos y las fotos reales, no el 3D.
- **ORC**: no hay ninguna imagen real con licencia libre que pueda incrustar (las de CSIRO/MeerKAT no tienen una licencia clara para redistribuirlas en un HTML).
- **Kerr (agujero negro en rotación)**: no lo he hecho. El agujero negro es de Schwarzschild (sin rotación). El chorro es una recreación visual, no una simulación magnetohidrodinámica.
- **Intro, LIGO y M87 en un proyector**: solo los he visto en capturas de un Chromium sin GPU (SwiftShader). Los tiempos de la intro se alargan en SwiftShader; en un portátil normal deberían ir a su ritmo, pero no lo he podido comprobar.
- **Cifras sin contrastar con la fuente primaria** (sí con fuentes secundarias fiables): Kivelson 2000, Villanueva/Trumbo 2023, Thomas 2016, Postberg 2023, Hulse-Taylor 1975, Weber 1969, BICEP2/Planck 2015, Lingam y Loeb 2017, Matthee 2024, Coil 2024, Norris 2021, y los DOI de Petricca, Levin (Juno) y de Graaff/Naidu. Las referencias están en `GUIO.md`; conviene que alguien del grupo abra cada enlace antes del día D.
- **Titulares de la intro**: las fechas corresponden al anuncio o a la publicación (LIGO 11/02/2016, EHT 10/04/2019 y 12/05/2022, FRB del magnetar 28/04/2020, Encèlad 14/06/2023, Europa CO₂ 21/09/2023, Clipper 14/10/2024, catálogo de CHIME en enero de 2026). La del catálogo de CHIME sale del número de arXiv (2601), no de una nota de prensa.
