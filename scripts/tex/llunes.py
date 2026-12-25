#!/usr/bin/env python3
"""Encèlad, Tità, Io i Saturn: mapes originals → WebP (màxim 4096×2048).

Ús: python3 -I scripts/tex/llunes.py <carpeta astraeus/src/textures> <mapa 8k de Saturn> <anells 8k>
Els tres primers venen del paquet npm astraeus-data (codi MIT), que redistribueix mapes públics:
  Encèlad PIA18435 i Tità PIA19658 (NASA/JPL-Caltech/SSI), Io (USGS Astrogeology, Galileo SSI).
Saturn i anells: Solar System Scope, CC BY 4.0, via Wikimedia Commons.
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

T, SAT, ANELLS = sys.argv[1].rstrip('/'), sys.argv[2], sys.argv[3]
OUT = 'src/assets/tex/'


def save(a, name, q):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(OUT + name, quality=q, method=6)


e = np.asarray(Image.open(f'{T}/enceladus-4k.jpg').convert('L'), np.float32) / 255
save(gaussian_filter(e, 0.6), 'encelad.webp', 74)

# Tità: les vores del mapa porten un marc negre d'uns píxels
t = np.asarray(Image.open(f'{T}/titan-4k.jpg').convert('L'), np.float32) / 255
t[:14] = t[14]; t[-14:] = t[-15]; t[:, :14] = t[:, 14:15]; t[:, -14:] = t[:, -15:-14]
save(np.asarray(Image.fromarray((t * 255).astype(np.uint8)).resize((3072, 1536), Image.LANCZOS), np.float32) / 255, 'tita-ir.webp', 74)

# Io: el mosaic del USGS usa filtres que en canvien el color. Matriu ajustada per mínims quadrats regularitzats contra una
# foto de la Galileo en color natural (Commons: Io_highest_resolution_true_color.jpg), registrada amb registra.py (0,72)
i = np.asarray(Image.open(f'{T}/io-2k.jpg').convert('RGB'), np.float32) / 255
M = np.array([[0.978, -0.239, -0.151], [0.12, 1.443, 0.101], [-0.001, 0.026, 1.245], [0.086, 0.076, -0.064]], np.float32)
i = i @ M[:3] + M[3]
save(i, 'io.webp', 82)

s = Image.open(SAT).convert('RGB').resize((2048, 1024), Image.LANCZOS)
s.save(OUT + 'saturn.webp', quality=86, method=6)

# Anells: tota la informació és radial. 4096 mostres del perfil de 8192; on no hi ha anell, el color del veí (si no, les vores surten brutes)
r = np.asarray(Image.open(ANELLS), np.float32)[250] / 255
a = r[:, 3:4]
c = gaussian_filter(r[:, :3] * a, (12, 0)) / np.maximum(gaussian_filter(a, (12, 0)), 1e-3)
lum = lambda x: x.mean(1, keepdims=True)
c = c * lum(r[:, :3]) * (a > 0.01) / np.maximum(lum(c), 1e-3)  # només el to: la divisió de Cassini ha de quedar fosca
k = np.clip(a / 0.35, 0, 1)
r = np.concatenate([r[:, :3] * k + c * (1 - k), a], 1).reshape(4096, 2, 4).mean(1)
r = np.repeat((np.clip(r, 0, 1) * 255 + 0.5).astype(np.uint8)[None], 8, 0)
Image.fromarray(r, 'RGBA').save(OUT + 'anells.webp', lossless=True, exact=True, method=6)
