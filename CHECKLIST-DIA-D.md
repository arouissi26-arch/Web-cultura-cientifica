# Checklist del día D

## Una semana antes

- [ ] Cambiar `[Nom 1]`…`[Nom 4]` en `src/content/ca.js` (`PRESENTERS`), ejecutar `npm run build` y después `npm run guio`.
- [ ] Repartir el guion (`GUIO.md`): cada presentador ensaya su capítulo **en voz alta y con cronómetro**. Objetivo: el capítulo 1 en unos 4:15, el 2 en 4:40, el 3 en 3:40 y el 4 en 3:55. Si alguien va más lento, recortad texto suyo, no el de los demás.
- [ ] Ensayo general completo con la vista del presentador (`P`): 19:30 como máximo (el guion está calculado en 19:29, sin margen), para que quede margen para las preguntas.
- [ ] Abrir los enlaces de las fuentes de `GUIO.md` que os toquen y comprobar que dicen lo que decimos (en `AUDITORIA.md` está la lista de las que no he podido contrastar con la fuente primaria).
- [ ] Preparar la respuesta a las 10 preguntas probables del profesor (final de `GUIO.md`).

## La víspera, en el portátil del aula (o uno parecido)

- [ ] Copiar `ULTIMA-HORA.html` a **dos** USB y al escritorio del portátil.
- [ ] Abrirlo con doble clic en **Chrome o Edge** actualizado.
- [ ] Mirar la línea pequeña de la pantalla de inicio: «Qualitat gràfica: …».
  - **Alta o media**: perfecto.
  - **Baja**: va bien, pero con menos efectos.
  - **Modo segur**: el 3D no funciona en ese ordenador. La presentación funciona igual con imágenes fijas.
- [ ] Recorrer todos los beats con `→` y fijarse en los fragmentos pesados: el agujero negro (capítulo 3), la vuelta rápida del final (beat 43) y la intro. Si alguno va a tirones, probad `ULTIMA-HORA.html?gamma=baixa` (o pulsad `S` para el modo seguro).
- [ ] Probar el **sonido** con los altavoces del aula: el chirp de LIGO, la sonificación real de Perseo al llegar al agujero negro (beat 24), el retumbo de la caída y el corte a silencio (beats 28–29), la dispersión del FRB (beat 35) y el acorde final (beat 45). Volumen alto pero sin distorsión.
- [ ] Probar la tecla `O` en el agujero negro (beat 26 o 27): arrastrar con el ratón lo hace girar y `→` sigue. Si alguien del público se marea con las sacudidas, abrid `ULTIMA-HORA.html?noshake`.
- [ ] Probar el proyector: pantalla completa (`F`), que se vean bien los colores de los sellos y que el texto pequeño (fuentes, etiquetas) se pueda leer desde el fondo de la clase.

## El día de la presentación

- [ ] Portátil enchufado a la corriente (con batería, algunos portátiles reducen la potencia de la gráfica).
- [ ] Cerrar el resto de programas y pestañas. Desactivar las notificaciones.
- [ ] Abrir `ULTIMA-HORA.html`, pulsar `P` en la pantalla de inicio si queréis la vista del presentador y el **modo presentación** (la intro se reproduce entera). Arrastrad la ventana del presentador a la pantalla del portátil.
- [ ] Clic o `Enter` → se pone en pantalla completa y empieza la cuenta atrás.
- [ ] Durante la intro (≈43 s) **no habléis**.

## Si algo falla

| Problema | Solución |
|---|---|
| Va a tirones | `S` (modo seguro) y seguir hablando. Se puede volver al 3D con `S`. |
| Pantalla negra o error de WebGL | Recargar (`F5`). Si sigue igual, abrir `ULTIMA-HORA.html?safe`. |
| No suena | `M` (silencio activado/desactivado); revisar el volumen del sistema y la salida de audio (HDMI o altavoces). |
| Os habéis perdido | `1` `2` `3` `4` saltan al principio de cada capítulo; `Inicio`/`Fin`. |
| Se ha pasado un beat | `←` vuelve atrás sin romper nada. |
| La intro se tiene que saltar | Fuera del modo presentación, cualquier tecla la salta. |
| No arranca nada | Abrir el archivo en otro navegador (Chrome, Edge o Firefox). Tened el guion impreso como último recurso. |

## Teclas

`→` siguiente · `←` anterior · `1-4` capítulos · `Inicio`/`Fin` · `F` pantalla completa · `M` sonido · `S` modo seguro · `R` ampliar la foto · `O` girar el agujero negro · `P` presentador (`0` reinicia los cronómetros).
