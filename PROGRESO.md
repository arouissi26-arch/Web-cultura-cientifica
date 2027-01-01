# PROGRESO · Prompt 4 (cierre)

**Estado: terminado.** Rama `claude/modest-keller-9fgslx`. Resultado: `ULTIMA-HORA.html`. Notas por beat y lo que falta: `AUDITORIA.md`, apartado 10.

## Hecho
- [x] Sonido: nada suena mientras se habla (45 de 45 beats, medido). Cifras en `docs/mesures/`.
- [x] Guion a 19:59, con Fernando, Lucas, Aissa y Aram. `GUIO.md` para imprimir y vista del presentador (`P`).
- [x] Motor: mide el ritmo real, baja y sube la resolución, libera memoria por capítulos y pasa solo al modo seguro.
- [x] Prueba del ordenador (`T` en la pantalla de inicio).
- [x] Agujero negro nuevo y capítulo 3 reordenado.
- [x] Capítulo 2 con luz, portadas, tipos de plano y transiciones con causa.
- [x] Modo seguro con diez vídeos.
- [x] `VERIFICACION.md`, frase por frase.
- [x] Destellos por debajo de 3 por segundo, también en la introducción.
- [x] Recorrido hacia delante, hacia atrás y a saltos.

## Falta (no se puede hacer desde aquí)
- [ ] Pulsar `T` en el Chromebook del instituto.
- [ ] Un ensayo entero con reloj, proyector y altavoces.

## Cómo repetir las pruebas
| Qué | Orden |
|---|---|
| Maquetación en cinco tamaños | `npm run maquetacio` |
| Tiempo y textos | `npm run revisa` |
| Texto completo en cada beat | `node scripts/text-sencer.cjs ULTIMA-HORA.html` |
| Llegar a cada beat de tres maneras | `node scripts/recorregut.cjs ULTIMA-HORA.html salida.jpg 0-11` |
| Captura de cada beat y su coste | `node scripts/recorre.cjs ULTIMA-HORA.html carpeta 1366x768 baixa` |
| Coste de cada beat, a resolución fija (para comparar versiones) | `node scripts/cost.cjs $PWD/ULTIMA-HORA.html 1/4` |
| Píxeles sin valor (NaN) que dejan la pantalla negra en algunas gráficas | `node scripts/valors.cjs $PWD/ULTIMA-HORA.html baixa 1/6` |
| Etiquetas en movimiento | `node scripts/etiquetes.cjs ULTIMA-HORA.html salida.jpg 0-11` |
| Silencio al hablar | `node scripts/silenci.cjs ULTIMA-HORA.html s.json directe` y `python3 scripts/silenci.py s.json` |
| El modo seguro salta, o no | `node scripts/prova-eines.cjs ULTIMA-HORA.html segur` · `no-segur` |
| Destellos | `node scripts/intro.cjs` o `scripts/videos.cjs`, y `python3 scripts/flaixos.py` |
| Volver a grabar vídeos e imágenes fijas | `scripts/videos.cjs` y `npm run stills` |
