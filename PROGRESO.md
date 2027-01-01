# PROGRESO · Prompt 4 (cierre)

Memoria de trabajo. Rama: `claude/modest-keller-9fgslx` (incluye PROMPT-4-CIERRE.md por avance rápido desde `loving-curie-fgv3h3`).
Carpeta temporal: `/tmp/claude-0/s/950254513368/scratchpad` (`base.html` = versión de partida `bb988c4`; `base/` = capturas y ms en gama baja 1366×768).

## Decisiones de diseño
- **Tiempo:** `sec` de cada beat se calcula: palabras/130·60 + `mut` (segundos en que no se habla). Cuenta atrás + intro = 45 s.
- **Sonido:** fuera el motor de drones. Sonidos sueltos prerenderizados con numpy (pico ≤ −3 dBFS), con corte al navegar. Silencio al hablar.
- **Agujero negro:** tabla (LUT) por fotograma en CPU: rayos × ángulo φ → u=1/r, en función del ángulo de visión del observador. Por píxel, unas 10 lecturas
  de textura en lugar de 96 pasos. Antialiasing analítico para n≥1. Observador en caída (Painlevé–Gullstrand), válido también dentro del horizonte.
- **Cap. 3, orden nuevo:** c3, que-es, disc, caiguda, silenci, eht, m87, eht-avui (2017 y 2018 juntas), sgra, mites-fn (el Sol se vuelve agujero y la Tierra sigue).
- **Gama baja:** FXAA, CinemaEffect solo cuando hace algo, tope de píxeles del 3D, adaptación por mediana con subida.
- **Plan B:** seis vídeos VP9 renderizados con reloj virtual.

## Hecho
- [x] Capturas y medidas de partida

## Falta
- [ ] todo lo demás (apartado 10 del prompt)

## Estat (fase 1 gairebé tancada)
- So nou (29 sons), rellotge 20:00, repartiment de noms, vista del presentador, GUIO.md: FET.
- Forat negre nou (`src/scenes/forat-negre.js`, taula de trajectòries a la CPU): FET. Acceptat a 1920×1080 gamma baixa al 300 %.
- Ordre nou del capítol 3 (… eht, m87, eht-avui, sgra, mites-fn), imatge EHT 2018, Sol→forat negre (`sol-forat.js`): FET.
- Motor: mesura real, resolució adaptativa amb recuperació i sostre de píxels, FXAA, passades apagades, escalfament de la gràfica, mode segur automàtic: FET (falta la prova que el fa saltar).
- PENDENT: `?prova`/tecla T, Wake Lock, tecles, VERIFICACION.md, full de l'espai-temps (c2, espaitemps, fusio, dades), portades, tipus de pla, transicions amb causa, llum per al projector, vídeos del mode segur, documents, mesura del silenci, recorregut final.
- Captures: `node scripts/recorre.cjs` en 4 trossos en paral·lel; mesures de ms sempre en sèrie.
