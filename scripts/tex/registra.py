#!/usr/bin/env python3
"""Troba des d'on es va fer una foto: correlaciona la foto d'un disc amb el mapa projectat.

Ús: python3 -I scripts/tex/registra.py mapa.jpg foto.jpg cx cy r [lon0]
  cx, cy, r: centre i radi del disc a la foto, en píxels · lon0: longitud est de la vora esquerra del mapa
Escriu la longitud est i la latitud del centre del disc, i el gir (graus) del nord respecte de
dalt (positiu = cap a la dreta), amb la correlació i la de la segona millor família d'orientacions.
"""
import sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.optimize import minimize

mapa = np.asarray(Image.open(sys.argv[1]).convert('L'), float) / 255
foto = np.asarray(Image.open(sys.argv[2]).convert('RGB'), float)[..., 1] / 255  # verd: les línies vermelles hi són fosques
cx, cy, r = map(float, sys.argv[3:6])
lon0 = float(sys.argv[6]) if len(sys.argv) > 6 else 0.0
D2 = np.pi / 180


def prep(img, s):
    m = gaussian_filter(img, s * 4)
    v = np.sqrt(gaussian_filter((img - m) ** 2, s * 4)) + 0.01
    return gaussian_filter((img - m) / v, s)


def grid(n):
    a = np.linspace(-0.88, 0.88, n)
    x, y = np.meshgrid(a, -a)
    ok = x * x + y * y < 0.88**2
    x, y = x[ok], y[ok]
    # Només la part il·luminada de la foto
    lum = map_coordinates(gaussian_filter(foto, 6), [cy - y * r, cx + x * r], order=1, cval=0)
    k = lum > 0.16
    return x[k], y[k]


def sample(M, p, x, y):
    lon, lat, roll = (v * D2 for v in p)
    c, s = np.cos(roll), np.sin(roll)
    X, Y = c * x - s * y, s * x + c * y  # treu el gir
    Z = np.sqrt(np.clip(1 - x * x - y * y, 0, 1))
    cl, sl = np.cos(lat), np.sin(lat)
    Yw, Zw = Y * cl + Z * sl, -Y * sl + Z * cl
    la = np.arcsin(np.clip(Yw, -1, 1))
    lo = lon + np.arctan2(X, Zw)
    h, w = M.shape
    u = ((lo / D2 - lon0) % 360) / 360 * w - 0.5
    v = (0.5 - la / np.pi) * h - 0.5
    return map_coordinates(M, [np.clip(v, 0, h - 1), u % (w - 1)], order=1)


def ncc(a, b):
    a, b = a - a.mean(), b - b.mean()
    return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-9))


def level(k, n):
    """k = detall en fraccions del radi"""
    h, w = mapa.shape
    M = prep(mapa, k * w / (2 * np.pi))
    F = prep(foto, k * r)
    x, y = grid(n)
    return M, map_coordinates(F, [cy - y * r, cx + x * r], order=1), x, y


# Cerca exhaustiva amb detall fi: amb detall gruixut guanya l'ombrejat, no les esquerdes
def franja(lons):
    out = []
    for lon in lons:
        for lat in range(-88, 89, 4):
            for roll in range(0, 360, 4):
                out.append((ncc(sample(M, (lon, lat, roll), x, y), f), lon, lat, roll))
    return sorted(out, reverse=True)[:40]


M, f, x, y = level(0.035, 44)
with Pool(4) as pool:
    best = sorted(sum(pool.map(franja, np.array_split(np.arange(0, 360, 4), 24)), []), reverse=True)
print('punts:', len(x), 'gros:', [tuple(round(float(v), 2) for v in b) for b in best[:6]])
cands = [b[1:] for b in best[:16]]
for k, n in ((0.03, 70), (0.015, 130), (0.008, 240)):
    M, f, x, y = level(k, n)
    res = []
    for p in cands:
        o = minimize(lambda q: -ncc(sample(M, q, x, y), f), p, method='Nelder-Mead', options={'initial_simplex': [p, (p[0] + 4, p[1], p[2]), (p[0], p[1] + 4, p[2]), (p[0], p[1], p[2] + 4)] if k == 0.03 else None, 'xatol': 0.02, 'fatol': 1e-5})
        res.append((-o.fun, *o.x))
    res.sort(reverse=True)
    cands = [b[1:] for b in res[:5]]
    print(k, [tuple(round(float(v), 3) for v in b) for b in res[:3]])
