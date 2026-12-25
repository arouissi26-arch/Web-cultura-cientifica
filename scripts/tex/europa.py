#!/usr/bin/env python3
"""Europa: mapa de color 4K i relleu estimat a partir de dades reals.

Ús: python3 -I scripts/tex/europa.py <europa-2k.jpg del mosaic USGS> <foto PIA19048>

- Base de tot el globus: mosaic de Voyager i Galileo (USGS, 500 m, reduït a 2048×1024), en gris.
- Hemisferi que es veu a la foto de Galileo (PIA19048): la mateixa foto, reprojectada al mapa. L'orientació
  surt de scripts/tex/registra.py (correlació 0,88): centre 193,34° E, 0,91° N, nord 90,1° cap a la dreta.
  L'ombrejat de la foto s'ajusta amb un polinomi i es divideix, perquè la llum la posi l'escena.
- Color fora de la foto: ESTIMAT. S'aprèn de la foto quin color tenen les zones clares i les fosques.
- Relleu: ESTIMAT. Les línies fosques es tornen crestes dobles (dues vores altes i un solc al mig),
  que és la forma mesurada a les imatges d'alta resolució; l'alçada no és una mesura.
Sortida: src/assets/tex/europa-color.webp (RGB) i europa-relleu.webp (gris: alçada).
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

W, H = 4096, 2048
LON, LAT, ROLL = (np.deg2rad(v) for v in (193.34, 0.91, 90.13))
CX, CY, R = 800, 834, 741

mos = Image.open(sys.argv[1]).convert('L').resize((W, H), Image.BICUBIC)
mos = np.asarray(mos, np.float32) / 255
pic = np.asarray(Image.open(sys.argv[2]).convert('RGB'), np.float32) / 255
lin = pic**2.2


def blur(a, s):
    """Desenfocament en graus de mapa: embolcalla la longitud i reflecteix els pols."""
    return gaussian_filter(a, s, mode=('nearest', 'wrap'))


# ── Foto → sense ombrejat ─────────────────────────────────────
yy, xx = np.mgrid[0:pic.shape[0], 0:pic.shape[1]].astype(np.float32)
px, py = (xx - CX) / R, -(yy - CY) / R
rr = px * px + py * py
lum = lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)
ok = (rr < 0.985) & (lum > 0.012)


def poly(deg):
    return [px**i * py**j for i in range(deg + 1) for j in range(deg + 1 - i)]


def fit(v, deg):
    B = poly(deg)
    k = np.flatnonzero(ok)[::37]
    A = np.stack([b.ravel()[k] for b in B], 1)
    c = np.linalg.lstsq(A, v.ravel()[k], rcond=None)[0]
    return sum(ci * b for ci, b in zip(c, B))


L = np.log(np.maximum(lum, 1e-4))
flat = L - fit(L, 6)  # brillantor relativa (log), mitjana 0
chroma = [np.log(np.maximum(lin[..., i], 1e-4)) - L for i in range(3)]
chroma = [gaussian_filter(c, 3.5) for c in chroma]  # el color d'un JPEG va a blocs
# La deriva de color de pol a pol és en part de la llum: se'n treu la meitat
chroma = [c - 0.5 * (fit(c, 2) - c[ok].mean()) for c in chroma]

# ── Mapa → foto ───────────────────────────────────────────────
v, u = np.mgrid[0:H, 0:W].astype(np.float32)
lo, la = (u + 0.5) / W * 2 * np.pi - LON, np.pi / 2 - (v + 0.5) / H * np.pi
X, Y, Z = np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)
Y, Z = Y * np.cos(LAT) - Z * np.sin(LAT), Y * np.sin(LAT) + Z * np.cos(LAT)
c, s = np.cos(ROLL), np.sin(ROLL)
x, y = c * X + s * Y, -s * X + c * Y
co = [CY - y * R, CX + x * R]
look = lambda a: map_coordinates(a, co, order=1, mode='nearest').astype(np.float32)
sm = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(np.clip((t - a) / (b - a), 0, 1))
w = sm(0.16, 0.42, Z) * sm(0.03, 0.09, look(gaussian_filter(lum, 8)))  # lluny del limbe i del terminador
w = w.astype(np.float32)

# ── Mosaic: brillantor relativa local ─────────────────────────
val = (mos > 0.03).astype(np.float32)
val = blur(val, 3) > 0.98
mL = np.log(np.maximum(mos, 0.02))
g = np.where(val, mL, 0)
n = blur(val.astype(np.float32), 160) + 1e-3
base = blur(g.astype(np.float32), 160) / n
mrel = np.where(val, mL - base, 0).astype(np.float32)
pf = look(flat)
# Mateix contrast que la foto (allà on se superposen)
k = w > 0.9
gain = float(pf[k].std() / mrel[k].std())
# Els trossos del mosaic tenen contrast molt diferent: s'iguala el contrast local
sd = np.sqrt(blur(mrel**2, 90) / n) + 0.02
ref = float(np.median(sd[k]))
mrel = np.clip(mrel * np.minimum(ref / sd, 1.15) ** 0.85 * min(gain, 1.9), -1.1, 0.55)
rel = mrel * (1 - w) + pf * w
# On no hi ha dades (pols), llis: no s'inventa cap forma
rel *= np.maximum(w, blur(val.astype(np.float32), 6))

# ── Color ─────────────────────────────────────────────────────
A = np.stack([np.ones(k.sum()), pf[k], pf[k] ** 2], 1)
rgb = []
for i in range(3):
    pc = look(chroma[i])
    co3 = np.linalg.lstsq(A[::29], pc[k][::29], rcond=None)[0]
    r0 = np.clip(rel, -1.4, 0.7)
    est = (co3[0] + co3[1] * r0 + co3[2] * r0 * r0) * 1.35
    rgb.append(est * (1 - w) + pc * w)
ALB = 0.62
col = np.stack([np.exp(np.clip(rel, -1.9, 0.62) + ch) * ALB for ch in rgb], -1)
Image.fromarray((np.clip(col, 0, 1) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8)).save(
    'src/assets/tex/europa-color.webp', quality=84, method=6)

# ── Relleu estimat ────────────────────────────────────────────
# Només estructures en forma de línia (valor propi gran del Hessià i l'altre petit): sense grans
S0 = 3.0
a = blur(rel, S0)
gy, gx = np.gradient(a)
hyy, hxy = np.gradient(gy)
_, hxx = np.gradient(gx)
tr, df = (hxx + hyy) / 2, np.sqrt(((hxx - hyy) / 2) ** 2 + hxy**2)
line = np.clip(tr + df - 1.5 * np.abs(tr - df), 0, None)
line = line / np.percentile(line, 99)
line = np.clip(line, 0, 1.2)
ridge = blur(line, 5.0) * 2.0 - blur(line, 1.2) * 0.9  # dues vores altes i un solc al mig
rough = blur(rel, 1.0) - blur(rel, 5.0)
h = ridge + rough * 0.06
h = (h - h.mean()) / (h.std() * 9) + 0.5
Image.fromarray((np.clip(h, 0, 1) * 255 + 0.5).astype(np.uint8)).save(
    'src/assets/tex/europa-relleu.webp', quality=72, method=6)
print('guany', round(gain, 2), 'cobertura de la foto', round(float((w * np.cos(la)).sum() / np.cos(la).sum()), 3))
