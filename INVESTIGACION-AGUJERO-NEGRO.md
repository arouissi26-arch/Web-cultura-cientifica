# Investigación: agujero negro y final

Documento de trabajo para el capítulo 3 («Les primeres fotos de forats negres») y el final de
**ÚLTIMA HORA**. Cada enlace se ha abierto desde esta sesión (HTTP 200) salvo los marcados
**[no verificado en línea]**. Las cifras que llegan a la pantalla llevan su fuente en `src/content/ca.js`.

## 1. Fuentes sobre cómo se ve un agujero negro

| Fuente | Qué aporta | Enlace | Estado |
|---|---|---|---|
| Luminet, *A&A* 75, 228 (1979) | La primera imagen calculada de un disco alrededor de un agujero negro de Schwarzschild: anillo secundario, lado que se acerca más brillante. El propio Luminet explica que la calculó en un IBM 7040 y la **dibujó a mano con tinta china** sobre papel negativo. | Recuerdos de Luminet: https://arxiv.org/abs/1902.11196 · ADS: `1979A&A....75..228L` | arXiv verificado; ADS redirige a un host bloqueado (scixplorer.org), referencia confirmada por búsqueda |
| James, von Tunzelmann, Franklin y Thorne, *Class. Quantum Grav.* 32, 065001 (2015) | Cómo se hizo Gargantua (*Interstellar*). Para la película **quitaron el desplazamiento Doppler** y el corrimiento de frecuencia, y bajaron el giro de a/M = 0,999 a 0,6 por razones visuales. Su figura 15c (Iν ∝ ν³, con Doppler) es «cómo se vería de verdad»: un lado mucho más brillante y azulado. Velocidades ~0,55c, factores de corrimiento ~1,5 y ~0,4. | https://arxiv.org/abs/1502.03808 | Verificado (PDF leído) |
| NASA Goddard, J. Schnittman (2019): *Black Hole Accretion Disk Visualization* | Disco con beaming Doppler; NASA explica que el efecto **desaparece si lo vemos justo desde arriba**. | https://svs.gsfc.nasa.gov/13326 | Verificado |
| NASA Goddard, J. Schnittman y B. Powell (6 de mayo de 2024): «New NASA Black Hole Visualization Takes Viewers Beyond the Brink» | Caída en un agujero de 4,3 millones de masas solares desde 640 millones de km; ~3 h hasta el horizonte; espaguetización a 12,8 s del final. Superordenador Discover, 10 TB, 5 días con el 0,3 % de 129.000 procesadores. Es la inspiración del beat «caiguda». | https://science.nasa.gov/universe/new-nasa-black-hole-visualization-takes-viewers-beyond-the-brink/ · https://svs.gsfc.nasa.gov/14576 | Verificado |
| EHT Collaboration, *ApJL* 875, L5 (2019), Paper V | Biblioteca de simulaciones GRMHD trazadas. Su figura 1 compara una simulación con la misma **convolucionada con un haz gaussiano de 20 µas FWHM**: los detalles finos no se resuelven. Es exactamente el paso «Simulació → Resolució de l'EHT» del beat m87. | https://arxiv.org/abs/1906.11242 | Verificado (PDF leído) |
| EHT, *ApJL* 964, L25/L26 (2024) (polarización de Sgr A*) y *A&A* 681, A79 (2024) (M87* 2018: anillo de 43,3 µas, brillo desplazado ~30°) | Noticias recientes para los beats sgra/eht-avui. | Referencias confirmadas por búsqueda | **[no verificado en línea]**: no abrí los PDF |
| Novikov y Thorne (1973), Page y Thorne, *ApJ* 191, 499 (1974) | Perfil de emisión de un disco fino. Uso la aproximación newtoniana F(r) ∝ r⁻³(1 − √(r_in/r)), con máximo en r = 49/36·r_in. | Referencias clásicas | **[no verificado en línea]** (física de manual) |

## 2. Sonido

| Fuente | Qué es | Licencia | Enlace |
|---|---|---|---|
| Sonificación del cúmulo de Perseo (NASA/CXC/SAO; K. Arcand, M. Russo, A. Santaguida, SYSTEM Sounds, 2022) | Ondas de presión **reales** del gas del cúmulo, detectadas por Chandra, subidas 57 y 58 octavas para que sean audibles. | Chandra: «no claim to copyright is being asserted»; se puede usar según las normas de NASA, con crédito. | https://chandra.harvard.edu/sound/perseus.html · normas: https://chandra.harvard.edu/photo/image_use.html |
| Sonificación de M87 (Chandra + VLA) | Barrido «de radar» de la imagen; son datos convertidos en sonido, no un sonido del agujero. | Igual que la anterior | https://chandra.harvard.edu/sound/ |

**Decisión:** uso los primeros 18 s de Perseo (mono, 64 kbps, 144 KB) en la llegada al agujero.
En pantalla aparece la etiqueta «So real» con el crédito. Aviso honesto: Perseo **no es** el agujero
que se ve en la simulación; es el agujero del centro de ese cúmulo. Lo dice el texto.

## 3. Trazadores GLSL abiertos

| Proyecto | Licencia | Comentario |
|---|---|---|
| E. Bruneton, *Real-time High-Quality Rendering of Non-Rotating Black Holes* (2020) | **BSD de 3 cláusulas** (cabecera de `functions.glsl`, verificada) | Tablas precalculadas de desviación y de disco: la opción C. https://arxiv.org/abs/2010.08735 · https://ebruneton.github.io/black_hole_shader/ |
| oseiskar/black-hole (WebGL) | GitHub la marca como «other» y remite a un `COPYRIGHT.md` que **no he podido leer** | No copio código de ahí. |
| rantonels/starless (Python, CPU) | **No verificada** | Solo como referencia conceptual (integra la ecuación de Binet). |

No se ha copiado código de ningún proyecto: el trazador es propio (`src/scenes/ch3-blackhole.js`).

## 4. Ruido: TAA, blue noise y dithering

- **TAA**: jitter de Halton en la proyección, historia con *neighbourhood clamping* 3×3 y mezcla
  0,22–0,6, reescalado bicúbico Catmull-Rom de 9 muestras (técnica estándar descrita por B. Karis,
  «High Quality Temporal Supersampling», SIGGRAPH 2014) **[no verificado en línea]**.
- **Dithering**: el pase final de `postprocessing` lleva `dithering = true`, que evita las bandas en
  los degradados oscuros (problema descrito por M. Gjøl, «Banding in Games», Playdead, GDC 2016)
  **[no verificado en línea]**.
- **Blue noise**: no se usa. La turbulencia del disco sale de una textura periódica con mipmaps y LOD
  manual (sin aliasing), y el TAA hace el resto. Sería el siguiente paso si apareciera ruido en baja.
- **Grano**: desactivado en todo el capítulo 3 (parámetro `grain: 0`) y en «vora».

## 5. Propuestas para rehacer el agujero

| | Propuesta | Maqueta | Coste | Decisión |
|---|---|---|---|---|
| A | Schwarzschild trazado por píxel con la **ecuación de Binet** (u = 1/r, u'' = −u + 3/2·u², paso fijo en ángulo), disco único con turbulencia kepleriana, Novikov–Thorne, I ∝ g⁴, TAA | `docs/investigacion/maqueta-forat-A-schwarzschild.jpg` (render real) | 96–136 pasos simples por píxel, a 0,42–0,6 de resolución | **Elegida** |
| B | Kerr (a = 0,94) | `docs/investigacion/maqueta-forat-B-kerr.jpg` (curva crítica de Bardeen, calculada) | Las geodésicas no son planas: integración 3D con RK4, según mi estimación 4–6× más cara | Descartada: no llegaría a 30 fps en baja y la diferencia visible a esta escala es pequeña |
| C | Tabla precalculada de desviación (estilo Bruneton) | `docs/investigacion/maqueta-forat-C-lut.jpg` (la función que se tabularía) | Muy barata en GPU | Alternativa si A no llegara a 30 fps; misma imagen que A |

**Por qué Binet:** con el integrador anterior (Euler semi-implícito en el tiempo, 200 pasos) el 69 % de
los rayos cercanos al anillo de fotones agotaba el presupuesto de pasos, y por eso el anillo salía a
trozos. Con Binet en ángulo hay **0 errores de clasificación** (cae / escapa / cuántas veces cruza el disco)
frente a una referencia con dφ = 0,001, para cualquier dφ entre 0,05 y 0,14. Con dφ = 0,05 la media
es de 96 pasos y con dφ = 0,08 de 60, frente a 181 del integrador anterior (script de comprobación en
CPU, 256 rayos alrededor del anillo). En el proyecto: dφ = 0,07 en gama alta y 0,095 en baja.

## 6. Física: qué es exacto y qué es aproximado

- **Exacto (dentro del modelo):** geodésicas nulas de Schwarzschild; sombra de radio 3√3/2 rs ≈ 2,6 rs;
  órbita circular β = √(rs / 2(r − rs)); g = Doppler × √(1 − rs/r); un cuerpo negro desplazado es un
  cuerpo negro a g·T, con intensidad bolométrica ∝ (g·T)⁴.
- **Aproximado (y se dice):**
  - Perfil de temperatura de Novikov–Thorne en su forma newtoniana.
  - T₀ = 7.000 K como escala de color, no como temperatura real de M87*.
  - Contraste I^0,8: un estiramiento para pantalla.
  - Ajuste de color de cuerpo negro de Helland.
  - Turbulencia procedural (no GRMHD).
  - Disco geométricamente fino.
- **Caída:** observador en caída libre desde el reposo (β = √(rs/r)). Aberración
  cos θ' = (cos θ − β)/(1 − β cos θ); Doppler del observador; blueshift gravitacional del cielo,
  limitado a ×24 para que no queme la pantalla. El tiempo está comprimido: el texto lo dice.
- **Dentro del horizonte:** negro y silencio. Es una decisión narrativa; lo que «se ve» dentro es
  especulación y la etiqueta lo marca.

## 7. El final: referencias

| Obra | Idea | Enlace |
|---|---|---|
| *Powers of Ten*, Charles y Ray Eames, 1977 (para IBM) | Zoom ×10 cada 10 s desde un picnic en Chicago y vuelta hasta un protón | https://collection.cooperhewitt.org/objects/35457285 **[no verificado en línea]** |
| *Cosmos* y *Pale Blue Dot* (Sagan, 1980 / 1994) | Calendario cósmico; el punto azul pálido | https://www.planetary.org/worlds/pale-blue-dot **[no verificado en línea]** |
| AMNH Digital Universe Atlas (Hayden Planetarium, desde 1998) | Vuelo con datos reales desde el sistema solar hasta el borde del universo observable (OpenSpace) | https://www.amnh.org/research/hayden-planetarium/digital-universe **[no verificado en línea]** |
| Planck 2018 VI, *A&A* 641, A6 (2020) | Edad 13,787 ± 0,020 Ga; mapa del fondo de microondas | https://arxiv.org/abs/1807.06209 (verificado) |
| Mapa SMICA PR3 (IRSA/IPAC) | El mapa real que lleva la esfera (reproyectado, colores por rango) | https://irsa.ipac.caltech.edu/data/Planck/release_3/all-sky-maps/ (verificado). Licencia: las páginas de ESA dan el crédito «ESA and the Planck Collaboration», pero **no encontré la licencia escrita**; se acredita así. |
| Voyager 1, *Pale Blue Dot Revisited* (PIA23645, 2020) | A ~6.000 millones de km, el 14 de febrero de 1990 | https://science.nasa.gov/photojournal/pale-blue-dot-revisited/ (verificado) |

### Tres finales propuestos

1. **«Fins a la vora i tornada» (implementado)**, `docs/investigacion/maqueta-final-1-vora-i-tornada.jpg`.
   - Nos alejamos hasta que el universo observable es una esfera con el mapa real de Planck.
   - Etiquetas: «Dades reals (Planck, ESA)» y «Fantasia: no hi ha un "fora"».
   - Vuelta en 9,5 s con cortes cada vez más cortos: Webb + FRB → agujero negro → malla de LIGO → Encèlad → Júpiter.
   - Frenazo, silencio, la foto real de la Voyager ampliada hasta la Tierra: «Som aquí.».
   - Después «Com més lluny mirem… més preguntes trobem.», «PREGUNTES?» y los créditos.
2. **«Potències de deu» al revés**, `docs/investigacion/maqueta-final-2-potencies-de-deu.jpg`.
   - Zoom continuo con un contador de escala.
   - Bonito, pero es un homenaje muy reconocible y obliga a construir escalas que la presentación no tiene.
3. **«Calendari còsmic»**, `docs/investigacion/maqueta-final-3-calendari-cosmic.jpg`.
   - Escala de tiempo en lugar de espacio.
   - Exige muchas cifras nuevas, cada una con su fuente, y repite una idea de Sagan muy conocida.

**Por qué el 1:** reutiliza las escenas que el público ya ha visto (no hace falta ninguna cifra nueva
salvo Planck), acaba en una foto real y deja el final abierto a las preguntas.

## 8. Rendimiento medido (fps)

Playwright + Chromium **sin GPU** (SwiftShader: todo se dibuja con la CPU), 1366×768, 2,5 s al
final de cada beat. «Antes» es la versión anterior a este trabajo (commit `6a45a6b`); «después», la
versión con todos los cambios de este documento. `allunyament` ya no existe: lo sustituyen `vora`,
`tornada` y `terra`.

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

Lectura honesta:
- **No he podido medir con una GPU real.** SwiftShader dibuja con la CPU y es mucho más lento que
  cualquier gráfica integrada (no he medido cuánto), así que estos números sirven para comparar
  versiones, no para prometer 30 fps. El objetivo «30 fps en gama baja» **no está verificado**: hay que
  comprobarlo en el portátil del aula con Chrome → DevTools → *Rendering* → *Frame Rendering Stats*.
- En gama alta, los beats con el agujero trazado van más o menos igual que antes (4–6 fps). Ahora
  traza más cosas: un disco con turbulencia, anillos n = 1 y n = 2 y TAA, a 0,6 de resolución.
  La caída mejora mucho: de 3,4 a 7,9 fps.
- En gama baja: de 8,2 a 14,0 fps en la caída; el resto del agujero, igual (±1,6 fps).
- El final nuevo cuesta poco: entre 11,9 y 14,1 fps en alta y entre 17,4 y 21,7 en baja.
- `outro` ha bajado de 14,2 a 11,9 en alta, por las estrellas que pulsan. Coste pequeño; no lo he optimizado.

## 9. Cierre: lo que hay ahora (sustituye a las decisiones anteriores)

- **Trazador nuevo** (`src/scenes/forat-negre.js`). En cada fotograma, la CPU calcula una tabla con las trayectorias (ángulo de visión × ángulo recorrido → 1/r) y la
  tarjeta gráfica solo la lee: unas 10 lecturas por píxel en lugar de 96 pasos. Es la vía C de la maqueta. Antes el agujero se dibujaba a menos resolución y se ampliaba;
  ahora, a la misma que el resto de la escena: más píxeles y más detalle. Por eso **cuesta más que el original**: a igual resolución de la escena, `disc` pasó de 136 a 353 ms por software, y tras optimizarlo está en 229 (ver `AUDITORIA.md`, apartado 11). No hay medidas en un Chromebook real.
- **Caída.** El observador cae de verdad (coordenadas de Painlevé–Gullstrand) y la imagen sigue siendo válida dentro del horizonte. Antes la pantalla se ponía negra al cruzar,
  y eso era falso: NASA SVS 14576 muestra que el cielo se sigue viendo. El negro del final es narrativo.
- **Quitado:** el chorro (no se podía calcular con el mismo modelo) y la velocidad del gas del guion.
- **Sigue siendo aproximado:** sin rotación (Kerr), disco con tres capas de gas (una sola en gama baja) y textura de gas ilustrativa. En pantalla lo dice: «La textura del gas és il·lustrativa».
- **Sonido:** Perseo suena 6,7 s al llegar a `c3` y se apaga antes de que nadie hable.
- Capturas de antes y después, en la misma resolución y gama: `docs/investigacion/capturas/forat-*.jpg`.
