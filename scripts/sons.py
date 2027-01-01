#!/usr/bin/env python3
"""Fabrica tots els sons de la presentació (src/assets/audio/*.ogg) per capes, fora de línia.

Ús:  python3 scripts/sons.py [carpeta de sortida]     (necessita numpy, scipy i ffmpeg)

Res de notes de videojoc: cada cop són ressonàncies inharmòniques (modes de metall, gel o fusta), soroll
filtrat i una sala de veritat (resposta impulsional amb un decaïment diferent per banda). Cada cop greu té
també energia per sobre de 150 Hz, perquè els altaveus d'una aula no arriben als 30–50 Hz.
Cap mostra externa. L'única gravació de fora és la sonificació de Perseu (NASA/CXC), a part.
"""
import subprocess, sys, tempfile, os, json
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from scipy.io import wavfile

SR = 48000
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'audio')
rng = np.random.default_rng(1915)
N = lambda s: int(round(s * SR))
T = lambda s: np.arange(N(s)) / SR
TAU = 2 * np.pi

def filt(x, lo=None, hi=None, o=2):
    if lo and hi: s = butter(o, [lo, hi], 'bandpass', fs=SR, output='sos')
    elif lo: s = butter(o, lo, 'highpass', fs=SR, output='sos')
    else: s = butter(o, hi, 'lowpass', fs=SR, output='sos')
    return sosfilt(s, x, axis=0)
def soroll(s, ch=2): return rng.standard_normal((N(s), ch))
def env(s, a, d, corba=1.0):
    t = T(s); return np.minimum(t / max(a, 1e-4), 1) ** corba * np.exp(-np.maximum(t - a, 0) / d)
def pan(x, p):  # potència constant
    a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1)
def posa(dst, x, at, g=1.0):
    i = N(at); n = min(len(x), len(dst) - i)
    if n > 0: dst[i:i + n] += g * x[:n]
def buit(s): return np.zeros((N(s), 2))
def sat(x, k): return np.tanh(k * x) / np.tanh(k)
def modes(s, f0, rel, dec, amp, a=0.0008):
    """Cos colpejat: suma de modes inharmònics, cadascun amb el seu decaïment i una mica de batec."""
    t = T(s); y = np.zeros((len(t), 2))
    for r, d, g in zip(rel, dec, amp):
        f = f0 * r; df = f * 0.0011 * rng.uniform(0.6, 1.4)
        ph = rng.uniform(0, TAU)
        y += pan(g * np.exp(-t / d) * np.sin(TAU * f * t + ph), rng.uniform(-0.5, 0.5))
        y += pan(0.55 * g * np.exp(-t / (d * 0.8)) * np.sin(TAU * (f + df) * t + ph), rng.uniform(-0.6, 0.6))
    return y * np.minimum(t / a, 1)[:, None]

def sala(rt_greu, rt_agut, s, pre=0.018, dens=1.0):
    """Sala: soroll decorrelat amb un RT60 per banda i unes quantes reflexions primerenques."""
    y = buit(s); t = T(s)
    bandes = [(None, 180), (180, 500), (500, 1400), (1400, 4000), (4000, 11000)]
    for k, (lo, hi) in enumerate(bandes):
        rt = rt_greu + (rt_agut - rt_greu) * (k / 4) ** 0.8
        y += filt(soroll(s), lo, hi) * (np.exp(-6.9 * t / rt) * [0.9, 1, .85, .6, .35][k])[:, None]
    y *= np.minimum(t / 0.03, 1)[:, None]
    r = buit(s + pre); r[N(pre):] = y[:len(r) - N(pre)]
    for _ in range(9):
        i = N(rng.uniform(0.006, 0.06)); r[i] += rng.uniform(-1, 1, 2) * 3.0 * dens
    return r / np.sqrt((r ** 2).sum(0)).mean()
GRAN = sala(4.2, 1.3, 5.0); MITJA = sala(2.0, 0.8, 2.6, 0.01); PETITA = sala(0.45, 0.3, 0.6, 0.003)
def rev(x, ir, humit, sec=1.0, cua=None):
    w = np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)
    n = len(x) + (N(cua) if cua is not None else len(ir)); y = np.zeros((n, 2))
    y[:len(x)] += sec * x; m = min(n, len(w)); y[:m] += humit * w[:m]; return y
def fosa(x, s, ent=0.0):
    x = x.copy(); n = min(N(s), len(x)); x[-n:] *= (np.cos(np.linspace(0, np.pi, n)) * .5 + .5)[:, None]
    if ent: k = N(ent); x[:k] *= np.linspace(0, 1, k)[:, None]
    return x

def presencia(x, g):
    """Greus que se senten en altaveus petits: dels < 150 Hz se'n treuen harmònics (200–900 Hz) i el sub baixa una mica."""
    b = sosfiltfilt(butter(2, 150, 'lowpass', fs=SR, output='sos'), x, axis=0); m = np.abs(b).max() + 1e-9
    h = filt(filt(sat(b / m + .25 * (b / m) ** 2, 5), 170, None, 3), None, 1000); h = np.stack([np.convolve(h[:, c], np.ones(5) / 5, 'same') for c in (0, 1)], 1)
    return x - b * min(.55, .35 * g) + h * m * g
# ── Cops ─────────────────────────────────────────────────────
def cop(f0, s=2.6, pes=1.0, cos=(1, 1.58, 2.24, 2.92, 3.6, 4.4), dec=.5, brut=1.5, atac=1.0):
    """Cop greu: pell que baixa de to + cos ressonant (150–700 Hz) + atac de soroll."""
    t = T(s)
    f = f0 * (1 + 1.4 * np.exp(-t / .035) + .25 * np.exp(-t / .18))
    sub = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / (dec * 1.3))
    sub = sat(sub, brut)  # la saturació hi posa harmònics que sí que sonen en altaveus petits
    y = pan(sub * pes, 0)
    base = f0 * 3.4
    y += .55 * modes(s, base, cos, [dec / (1 + .35 * i) for i in range(len(cos))], [1 / (1 + .7 * i) for i in range(len(cos))])
    y += .5 * atac * filt(soroll(s), 250, 2600) * env(s, .001, .045)[:, None]
    y += .22 * atac * filt(soroll(s), 90, 700) * env(s, .002, .22)[:, None]
    return y

# ── Corda fregada i piano (additius) ─────────────────────────
def corda(f, s, a=.8, r=1.0, bril=1.0, veus=7, vib=.0025):
    t = T(s); y = np.zeros((len(t), 2))
    hmax = int(min(28, 7000 / f))
    for v in range(veus):
        det = 2 ** (rng.normal(0, 5.5) / 1200); ph0 = rng.uniform(0, TAU, hmax + 1)
        vv = vib * np.sin(TAU * rng.uniform(4.6, 5.6) * t + rng.uniform(0, TAU)) * np.minimum(t / 1.4, 1)
        der = np.cumsum(rng.standard_normal(len(t) // 2400 + 2)) * .0004; der -= der.mean()
        fi = TAU * np.cumsum(f * det * (1 + vv + np.interp(t, np.arange(len(der)) * .05, der))) / SR
        x = np.zeros(len(t))
        for h in range(1, hmax + 1):
            fh = f * h
            cosf = 1 + 1.1 * np.exp(-((fh - 290) / 90) ** 2) + .8 * np.exp(-((fh - 560) / 160) ** 2) + .5 * np.exp(-((fh - 2300) / 700) ** 2)
            obre = np.exp(-h * .11 * (1.9 - np.minimum(t / (a * 2.2), 1) * bril))
            x += cosf * obre / h ** .9 * np.sin(h * fi + ph0[h])
        y += pan(x, rng.uniform(-.8, .8))
    arc = filt(soroll(s), 1800, 6500) * .05
    e = np.minimum(t / a, 1) ** 1.6 * np.clip((s - t) / r, 0, 1) ** 1.3
    return (y / veus + arc) * e[:, None]
def piano(f, s=5.0, v=.7):
    t = T(s); y = np.zeros((len(t), 2)); B = 2.5e-4 * (f / 220) ** 1.2
    for u in (-.35, 0, .4):
        x = np.zeros(len(t))
        for h in range(1, int(min(26, 9000 / f)) + 1):
            fh = f * h * np.sqrt(1 + B * h * h) * (1 + u * .00045)
            d = (3.6 / (1 + f / 400)) / (1 + .16 * h)
            g = v ** (h * .16) / h ** 1.05 * abs(np.sin(np.pi * h * .122)) ** .6
            x += g * (.75 * np.exp(-t / (d * .3)) + .25 * np.exp(-t / d)) * np.sin(TAU * fh * t + rng.uniform(0, TAU))
        y += pan(x, u)
    y += .22 * filt(soroll(s), 300, 2200) * env(s, .001, .018)[:, None]
    return y * np.minimum(t / .003, 1)[:, None]
NOTA = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def hz(n): return 440 * 2 ** ((NOTA[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def acord(notes, s, **k):
    return sum(corda(hz(n), s, **k) * (.9 if i else 1.1) for i, n in enumerate(notes))

S = {}
# ═════ Introducció ═════
# Compte enrere: un toc sec de relé i una nota de vidre, no un «bip»
def toc(f, g=1.0):
    x = modes(1.2, f, (1, 2.76, 5.4, 8.93), (.5, .22, .09, .04), (1, .35, .18, .1)) * .5
    x += filt(soroll(1.2), 1500, 7000) * env(1.2, .0006, .006)[:, None] * .7
    x += cop(70, 1.2, .6, dec=.13) * .5
    return rev(x * g, MITJA, .35, cua=1.0)
S['compte'] = (toc(587), -9); S['compte-1'] = (toc(880), -8)
# Llit de la introducció: cada titular, el batec va un punt més de pressa i l'harmonia s'estreny (36 s + 3,4 s de clímax)
def llit(T0=1.2, STEP=4.05, n=8, fi=3.4):
    s = T0 + n * STEP + fi; y = buit(s + .3); t = T(s)
    vent = filt(soroll(s), 160, 900) * (.02 + .06 * (t / s) ** 2)[:, None]
    posa(y, vent, 0)
    ac = [['A2', 'E3'], ['A2', 'E3', 'B3'], ['F2', 'C3', 'A3'], ['F2', 'C3', 'G3'], ['D3', 'A3', 'F3'], ['D3', 'A3', 'E4'], ['E3', 'B3', 'D4'], ['E3', 'A#3', 'D4', 'F4']]
    for i, a in enumerate(ac):
        posa(y, acord(a, STEP + 1.3, a=1.2, r=1.4, bril=.5 + .08 * i) * (.05 + .012 * i), T0 + i * STEP - .2)
    # Batec: dos cops suaus, com un cor; l'interval s'escurça
    at = T0 + .2; k = 0
    while at < T0 + n * STEP:
        u = (at - T0) / (n * STEP); g = .16 + .34 * u
        posa(y, filt(cop(62, .9, .8, dec=.14, atac=.5), 40, 1800), at, g); posa(y, filt(cop(54, .9, .6, dec=.12, atac=.3), 40, 1400), at + .19, g * .6)
        at += STEP / 2 if u < .4 else STEP / 3 if u < .75 else STEP / 4; k += 1
    # Clímax: cordes que pugen i redoble que s'accelera, fins a un tall sec
    C = T0 + n * STEP + .1; tt = T(fi)
    glis = sum(np.sin(TAU * np.cumsum(f * 2 ** (tt / fi * 1.6)) / SR * h + rng.uniform(0, 6)) / h ** 1.3 for f in (146.8, 155.6, 220, 233.1, 293.7) for h in range(1, 9))
    posa(y, pan(glis * (tt / fi) ** 2.2, 0) * .11 + filt(soroll(fi), 500, 5000) * ((tt / fi) ** 3)[:, None] * .16, C)
    a = C
    for q in range(16):
        posa(y, cop(66 + q * 3, .8, .8, dec=.12), a, .25 + .035 * q); a += max(.07, .32 * .86 ** q)
    y = rev(y, GRAN, .28, cua=0.0)[:len(y)]
    return y, a
L, CUT = llit()
S['intro'] = (fosa(L[:N(CUT + .22)], .02, .6), -7)
# Cada flaix: un cop curt diferent (quatre, per torns)
for i, (f, r) in enumerate([(52, (1, 1.5, 2.3, 3.1)), (58, (1, 1.7, 2.1, 3.7)), (48, (1, 1.33, 2.6, 3.3)), (61, (1, 1.62, 2.4, 4.1))]):
    x = cop(f, 1.8, .9, r, dec=.34) + .3 * filt(soroll(1.8), 900, 6000) * env(1.8, .002, .16)[:, None]
    S[f'flaix-{i}'] = (fosa(rev(x, GRAN, .42, cua=1.2), .8), -8)
# Teletip: tecla mecànica
x = modes(.12, 1450, (1, 1.9, 3.3), (.012, .008, .005), (1, .6, .4)) + filt(soroll(.12), 900, 8000) * env(.12, .0004, .005)[:, None] * 1.2
S['tecla'] = (rev(x, PETITA, .25, cua=.12), -22)
# ÚLTIMA HORA: cop gran + acord de La que s'obre
x = buit(8.0)
posa(x, cop(44, 4, 1.1, dec=.75, brut=2.2), 0, 1.0); posa(x, cop(66, 3, .7, dec=.4), .006, .5)
for n, g in [('A1', .9), ('E2', .7), ('A2', .8), ('E3', .5), ('A3', .5), ('C#4', .35), ('E4', .25)]: posa(x, piano(hz(n), 7), .0, g * .5)
posa(x, acord(['A2', 'E3', 'A3', 'C#4', 'E4', 'B4'], 6.5, a=.35, r=4.5, bril=.9), .0, .34)
S['titol'] = (fosa(rev(x, GRAN, .4, cua=0), 2.5), -5.5)

# ═════ Portades: un sol cop, diferent ═════
# 1 · Gel que es clivella
x = buit(2.0); posa(x, cop(58, 2, .8, dec=.3), 0, .8)
for k in range(26):
    a = .0 + rng.exponential(.09); posa(x, modes(.5, rng.uniform(900, 4200), (1, 1.47, 2.09, 2.9), (.06, .04, .03, .02), (1, .6, .5, .3)), a, .35 * np.exp(-a * 4) * rng.uniform(.3, 1))
posa(x, filt(soroll(1.0), 1800, 9000) * env(1.0, .001, .05)[:, None], 0, .6)
S['portada-1'] = (fosa(rev(x, GRAN, .4, cua=.6), 1.3), -6)
# 2 · Una ona: metall llarg que puja i s'allunya
x = modes(2.4, 174.6, (1, 2.01, 2.83, 3.98, 5.1, 6.4), (1.0, .8, .6, .45, .3, .2), (1, .6, .5, .35, .25, .15), a=.01) * .6
t = T(2.4); tr = (1 + .5 * np.sin(TAU * np.cumsum(3 + 9 * t) / SR)); x *= tr[:, None]
x += cop(50, 2.4, .9, dec=.35)
S['portada-2'] = (fosa(rev(x, GRAN, .45, cua=.4), 1.4), -6)
# 3 · Pressió: un cop sord, sense brillantor, que es xucla cap endins
pre = .32; x = buit(2.6); r = filt(soroll(pre), 120, 900) * (np.linspace(0, 1, N(pre)) ** 3)[:, None]
posa(x, r, 0, .5); posa(x, cop(39, 2.2, 1.2, (1, 1.41, 1.9, 2.5), dec=.6, brut=2.8, atac=.5), pre, 1.0)
S['portada-3'] = (fosa(rev(filt(x, None, 1500), GRAN, .35, cua=.2), 1.4), -6)
# 4 · Lluny: campana greu en una sala molt gran
x = modes(2.6, 196, (.5, 1, 1.19, 1.56, 2, 2.66, 3.01, 4.1), (1.6, 1.5, 1.0, .8, .7, .4, .3, .2), (.5, .8, .5, .4, .45, .3, .2, .15), a=.004) * .6
S['portada-4'] = (fosa(rev(x, GRAN, .8, .6, cua=.4), 1.6), -7)

# ═════ Capítol 1 ═════
# Gra de gel contra el detector de pols: una copa molt petita, cada cop més greu i més plena
for i, f in enumerate([2349, 1976, 1760, 1480]):
    x = modes(1.0, f, (1, 2.32, 4.25), (.16, .07, .03), (1, .3, .15)) * .6 + filt(soroll(1.0), 3000, 9000) * env(1.0, .0004, .004)[:, None]
    x += modes(1.0, f / 4, (1, 1.5), (.06, .04), (.4, .2))
    S[f'gra-{i + 1}'] = (fosa(rev(x, MITJA, .3, cua=.5), .6), -12 if i < 3 else -11)
# Huygens: la tela s'obre d'un cop i el vent es queda a dalt; després, el contacte amb el terra glaçat
t = T(3.4); flap = filt(soroll(3.4), 120, 1900) * (env(3.4, .004, .12) + .35 * np.exp(-((t - .16) / .03) ** 2) + .25 * np.exp(-((t - .31) / .05) ** 2))[:, None] * 1.6
v = filt(soroll(3.4), 180, 800) * (np.minimum(t / .5, 1) * np.exp(-t / 1.1) * (1 + .35 * np.sin(TAU * 1.7 * t)))[:, None] * .55
x = flap + v; posa(x, cop(64, 1.2, .8, dec=.16, atac=.6), .002, .7)
S['paracaigudes'] = (fosa(rev(x, MITJA, .25, cua=.2), 1.6), -8)
x = cop(72, 1.8, .9, (1, 1.33, 1.77, 2.2), dec=.14, atac=.8)
for k in range(70):  # grava i gel
    a = rng.exponential(.12) + .01; posa(x, filt(soroll(.05), rng.uniform(700, 2200), rng.uniform(2600, 7000)) * env(.05, .0005, rng.uniform(.003, .012))[:, None], a, .8 * np.exp(-a * 5) * rng.uniform(.2, 1))
S['contacte'] = (fosa(rev(x, PETITA, .3, cua=.2), .6), -7)

# ═════ Capítol 2 ═════
# Hulse i Taylor: un pols cada 59,03 ms (16,94 Hz), 3 segons. El pols ve del radiotelescopi: soroll curt + cos
s = 3.3; x = buit(s); P = .05903
p = filt(soroll(.05), 300, 2400) * env(.05, .0012, .007)[:, None] + modes(.05, 420, (1, 1.9, 2.7), (.012, .007, .005), (1, .5, .3)) * .8
k = 0
while k * P < 3.05:
    u = k * P; g = min(1, u / .35) * (1 if u < 2.3 else max(0, 1 - (u - 2.3) / .75)); posa(x, p, u, g * (1 + .25 * rng.normal(0, .4))); k += 1
S['pulsar'] = (fosa(rev(x, MITJA, .16, cua=.3), .3), -12)
# GW150914: inspiral newtonià (f ∝ (1−t/T)^(−3/8)) de 5,2 s, alentit; xoc; el forat negre nou vibra i calla
D = 5.2; t = T(D); f0, f1 = 50, 400; fr = 1 - (f1 / f0) ** (-8 / 3); u = t / D * fr
f = f0 * (1 - u) ** (-3 / 8); fi = TAU * np.cumsum(f) / SR; am = (f / f1) ** (2 / 3); ob = (t / D) ** 2
x = sum(np.sin(h * fi + .4 * h) * g for h, g in ((1, 1), (2, .5), (3, .26), (4, .13), (5, .07), (6, .035), (8, .02)))
body = sat(pan(x * am, 0), 1.3)
ampl = .15 * np.stack([np.sin(2 * fi * 1.0009 + 1), np.sin(2 * fi * .9991)], 1) * am[:, None] + .12 * np.stack([np.sin(3 * fi * 1.0012), np.sin(3 * fi * .9988 + 2)], 1) * (am * ob)[:, None]
fons = filt(soroll(D), 90, 600) * (.05 + .25 * ob ** 2)[:, None]
pols = filt(soroll(D), 200, 1800) * ((.5 + .5 * np.sin(fi)) ** 3 * am ** 2 * .22)[:, None]  # l'aire tremola amb l'ona
y = buit(D + 5.2); posa(y, body * .55 + ampl + fons + pols, 0)
y[:N(.8)] *= (np.linspace(0, 1, N(.8)) ** 1.5)[:, None]
t2 = T(.5); ring = np.sin(TAU * f1 * 1.18 * t2) * np.exp(-t2 / .07) + .4 * np.sin(TAU * f1 * 2.36 * t2) * np.exp(-t2 / .04)
posa(y, pan(ring, 0), D, .8)
posa(y, cop(46, 4, 1.25, dec=.7, brut=2.6), D + .004, 1.15); posa(y, cop(92, 3, .5, dec=.3), D + .01, .5)
posa(y, filt(soroll(2.5), 150, 1600) * env(2.5, .004, .5)[:, None], D, .35)
S['xirp'] = (fosa(rev(y, GRAN, .3, cua=0), 2.6), -3.4)
# GW170817: dues estrelles de neutrons, més lleugeres: el to puja molt més amunt i s'acaba de cop. Després, res
D = 5.6; t = T(D); f0, f1 = 60, 1150; u = t / D * (1 - (f1 / f0) ** (-8 / 3)); f = f0 * (1 - u) ** (-3 / 8); fi = TAU * np.cumsum(f) / SR; am = (f / f1) ** .5
x = sum(np.sin(h * fi + h) * g for h, g in ((1, 1), (2, .35), (3, .14), (4, .05)))
y = np.stack([x + .3 * np.sin(2.003 * fi), x + .3 * np.sin(1.997 * fi)], 1) * am[:, None] + filt(soroll(D), 250, 1400) * (.05 + .1 * (t / D) ** 3)[:, None]
y[:N(.7)] *= np.linspace(0, 1, N(.7))[:, None]; y *= np.minimum((D - t) / .012, 1)[:, None]
S['neutrons'] = (fosa(rev(y, MITJA, .14, cua=.5), .45), -8)
x = filt(soroll(1.9), 700, 9000) * env(1.9, .012, .28)[:, None] + modes(1.9, 1318, (1, 1.5, 2.67, 4.1), (.5, .35, .2, .1), (.5, .3, .2, .1), a=.01) + cop(84, 1.9, .5, dec=.2, atac=.3) * .5
S['gamma'] = (fosa(rev(x, GRAN, .45, cua=.3), 1.3), -8)

# ═════ Capítol 3 ═════
# Caiguda: aire, cordes i pressió que no paren de créixer (Shepard: sempre sembla que baixa). El tall el fa el motor
s = 11.5; t = T(s); g = (t / s)
y = np.zeros((len(t), 2))
for k in range(8):  # octaves que baixen sense arribar mai a baix
    pos = (k / 8 - t * .045) % 1.0; fq = 55 * 2 ** (pos * 6); w = np.sin(np.pi * pos) ** 2
    fi = TAU * np.cumsum(fq) / SR
    for d in (.997, 1, 1.0035): y += pan(w * (np.sin(fi * d) + .4 * np.sin(2 * fi * d) + .2 * np.sin(3 * fi * d)), rng.uniform(-.7, .7)) * .12
y *= (.08 + .92 * g ** 1.8)[:, None]
aire = soroll(s); a1 = filt(aire, 140, 500); a2 = filt(aire, 500, 2400); a3 = filt(aire, 2000, 7000)
y += a1 * (.1 + .35 * g ** 1.5)[:, None] + a2 * (.02 + .4 * g ** 3)[:, None] + a3 * (.18 * g ** 5)[:, None]
posa(y, sum(corda(hz(n), s, a=8, r=.1, bril=1.1) for n in ('D2', 'A2', 'D#3', 'E3', 'A3', 'A#3')) * .16 * (g ** 1.4)[:, None], 0)
at = 1.0
while at < s - .4:
    posa(y, cop(50, 1.1, 1, dec=.2, atac=.5), at, .1 + .55 * (at / s) ** 1.6); at += 1.35 - .85 * (at / s)
S['caiguda'] = (fosa(rev(y, MITJA, .2, cua=0), .05, .8), -6)

# ═════ Capítol 4 ═════
# FRB: cada freqüència (800 → 400 MHz) arriba quan li toca (Δt ∝ ν⁻²) i sona un milió de cops més greu, ×2
DM = 332.7; D = 4.149e-3 * DM * (1 / .16 - 1 / .64); t = T(D); k = 1 / .16 - 1 / .64
nu = 1 / np.sqrt(1 / .64 + t / D * k); f = nu * 1500; fi = TAU * np.cumsum(f) / SR
n1, n2 = (filt(soroll(D, 1)[:, 0], None, 55) for _ in (0, 1)); n1 /= n1.std(); n2 /= n2.std()
x = np.stack([np.cos(fi) * n1 - np.sin(fi) * n2, np.cos(fi) * n2 + np.sin(fi) * n1], 1) * .3  # banda estreta de soroll que llisca
x += pan(np.sin(fi) * .35 + np.sin(fi / 2) * .22 + np.sin(2 * fi) * .05, 0)
y = buit(D + .5); posa(y, x * (np.minimum(t / .01, 1) * np.minimum((D - t) / .5, 1) * (.75 + .25 * np.exp(-t / .6)))[:, None], 0)
posa(y, filt(soroll(.3), 500, 8000) * env(.3, .0005, .018)[:, None], 0, 1.0)
S['frb'] = (fosa(rev(y, GRAN, .3, cua=.2), .7), -9)
# Microones: brunzit del magnetró (100 Hz i harmònics) + ventilador; «ding» de campaneta de veritat; clac de la porta
s = 4.2; y = buit(s); H = 1.55; t = T(H)
br = sum(np.sin(TAU * 100 * h * t + h * 1.3) * g for h, g in ((1, .6), (2, 1), (3, .5), (4, .6), (5, .2), (6, .35), (8, .15)))
vent = filt(soroll(H), 250, 2200) * .35 + filt(soroll(H), 90, 260) * .5
e = np.minimum(t / .25, 1) * np.minimum((H - t) / .03, 1)
posa(y, (pan(br * .14, 0) + vent * .28) * e[:, None], 0, .8); posa(y, cop(95, .3, .4, dec=.03), H, .25)
d = modes(2.6, 2093, (1, 1.003, 2.41, 3.9, 5.2), (.85, .8, .25, .1, .05), (1, .6, .35, .25, .12), a=.0005)
d += filt(soroll(2.6), 3000, 10000) * env(2.6, .0003, .003)[:, None] * .6
posa(y, d, H + .04, .85)
c = modes(.3, 310, (1, 1.8, 2.9, 4.3), (.03, .025, .015, .01), (1, .7, .5, .4)) + filt(soroll(.3), 400, 5000) * env(.3, .0005, .012)[:, None]
posa(y, c, 2.36, .7); posa(y, c, 2.43, .35)
S['microones'] = (fosa(rev(y, PETITA, .35, cua=.1), .9), -7)
# Viatge: la vora (baixa, s'obre) i la tornada (sis plans, un acord per pla, cada cop més curts, i tall)
s = 10.2; y = buit(s)
posa(y, acord(['D2', 'A2'], 10, a=3.5, r=3.2, bril=.5), 0, .32); posa(y, acord(['F3', 'A3', 'E4'], 8.2, a=3.0, r=3.2, bril=.7), 1.6, .26)
for a, n in [(1.0, 'D4'), (2.5, 'A4'), (4.0, 'E5'), (5.5, 'F5')]: posa(y, piano(hz(n), 4.2, .5), a, .22)
S['vora'] = (fosa(rev(y, GRAN, .5, cua=0), 3.0, .5), -10)
TO = 9.5; y = buit(TO + .1)
talls = [0, .15, .32, .5, .64, .77, .97]
har = [['D2', 'A2', 'F3', 'A3', 'D4'], ['A#1', 'F2', 'D3', 'A3', 'D4'], ['G1', 'D2', 'A#2', 'D3', 'G3'], ['F2', 'C3', 'A3', 'C4', 'F4'], ['C2', 'G2', 'E3', 'C4', 'G4'], ['A1', 'E2', 'A3', 'C#4', 'E4', 'A4']]
mel = ['A4', 'D5', 'G4', 'F5', 'E5', 'A5']
for i, h in enumerate(har):
    a, b = talls[i] * TO, talls[i + 1] * TO; L_ = b - a + .25; v = .42 + .1 * i
    posa(y, acord(h, L_, a=.22 if i else .8, r=.25, bril=1.0 + .1 * i), a, .36 * v)
    if i: posa(y, cop(52, 2.2, 1.1, dec=.4, brut=2.2), a, .32 + .09 * i); posa(y, piano(hz(h[0]) * 2, 3, .9), a, .5 * v)
    posa(y, piano(hz(mel[i]), 3.5, .8), a + .01, .5 * v)
    q = a + .25  # arpegi que empeny, cada cop més atapeït
    m = 0
    while q < b - .08:
        posa(y, piano(hz(h[1 + m % (len(h) - 1)]) * (2 if m % 4 == 3 else 1), 1.6, .6), q, .2 * v + .03 * i); q += max(.11, .24 - .025 * i); m += 1
t = T(TO + .1); y += filt(soroll(TO + .1), 300, 3500) * (.09 * (t / TO) ** 4)[:, None]
S['tornada'] = (rev(y, GRAN, .26, cua=0)[:N(.97 * TO + .05)], -6)
# Comiat: el mateix acord del títol, primer suspès (Re) i després resolt (Do#)
s = 7.4; y = buit(s)
posa(y, acord(['A2', 'E3', 'A3'], 6.4, a=.9, r=3.8, bril=.55), 0, .3); posa(y, corda(hz('D4'), 2.4, a=.8, r=.9), .2, .2); posa(y, corda(hz('C#4'), 4.4, a=.6, r=3.2), 2.0, .24); posa(y, corda(hz('E4'), 4.2, a=.9, r=3.2), 2.2, .16)
for a, n, g in [(0, 'A1', .7), (0, 'E3', .4), (.02, 'A3', .4), (.9, 'D4', .4), (2.0, 'C#4', .5), (2.02, 'A2', .45), (2.9, 'E4', .32), (3.8, 'A4', .25)]: posa(y, piano(hz(n), 5.2, .6), a, g * .62)
S['final'] = (fosa(rev(y, GRAN, .45, cua=0), 3.4), -8)

# ═════ Sortida: nivell de pic, mesura i codificació ═════
os.makedirs(OUT, exist_ok=True); inf = {}
PRES = {'flaix-0': .9, 'flaix-1': .9, 'flaix-2': .7, 'flaix-3': .9, 'titol': .6, 'portada-1': .7, 'portada-2': .4, 'portada-3': 1.5, 'xirp': .9, 'neutrons': .5, 'caiguda': .4, 'tornada': .5, 'contacte': .5, 'intro': .4}
for nom, (x, pic) in S.items():
    if nom in PRES: x = presencia(x, PRES[nom])
    if nom == 'xirp': x = sat(x / np.abs(x).max(), 2.2)  # el més fort de tots: més dens, no més alt
    x = filt(x, 28); x = x * (10 ** (pic / 20) / np.abs(x).max())
    F = np.abs(np.fft.rfft(x.mean(1))) ** 2; fq = np.fft.rfftfreq(len(x), 1 / SR)
    w = N(.4); xa = filt(x, 180, None, 3); ma = np.convolve((xa ** 2).mean(1), np.ones(w) / w, 'valid') if len(x) > w else np.array([(xa ** 2).mean()]); m = np.convolve((x ** 2).mean(1), np.ones(w) / w, 'valid') if len(x) > w else np.array([(x ** 2).mean()])
    inf[nom] = dict(s=round(len(x) / SR, 2), pic_dBFS=round(float(20 * np.log10(np.abs(x).max())), 1), fort_dBFS=round(float(10 * np.log10(m.max())), 1), altaveu_petit_dBFS=round(float(10 * np.log10(ma.max())), 1), sobre150Hz=round(float(F[fq > 150].sum() / F.sum()), 2))
    with tempfile.NamedTemporaryFile(suffix='.wav') as w_:
        wavfile.write(w_.name, SR, x.astype(np.float32))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w_.name, '-c:a', 'libopus', '-b:a', '80k' if nom in ('xirp', 'titol', 'tornada', 'final', 'vora') else '64k', '-vbr', 'on', os.path.join(OUT, nom + '.ogg')], check=True)
for k, v in inf.items(): print(f'{k:14}', v)
