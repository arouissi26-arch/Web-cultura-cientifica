"""Genera el cel real:
  src/content/estrelles.js       catàleg de d3-celestial (Hipparcos/XHIP): direcció, magnitud i índex de color
  src/assets/tex/via-lactia.webp resplendor de la Via Làctia, del «Tycho Star Map» de NASA (NASA-3D-Resources)
Ús: python3 scripts/tex/cel.py <stars.8.json> <Tycho Star Map.jpg>"""
import base64, json, sys
import numpy as np
from PIL import Image, ImageFilter

feats = json.load(open(sys.argv[1]))['features']
rows = []
for f in feats:
    m = float(f['properties']['mag'])
    if m > 6.6: continue
    try: bv = float(f['properties']['bv'])
    except ValueError: bv = 0.6
    ra, dec = f['geometry']['coordinates']
    rows.append((m, ra % 360, dec, bv))
rows.sort()
A = np.array(rows)
print(len(A), 'estrelles; la més brillant, magnitud', A[0, 0])
q = np.empty(len(A), dtype=[('ra', '<u2'), ('de', '<u2'), ('m', 'u1'), ('bv', 'u1')])
q['ra'] = np.round(A[:, 1] / 360 * 65535)
q['de'] = np.round((A[:, 2] + 90) / 180 * 65535)
q['m'] = np.clip(np.round((A[:, 0] + 2) * 25), 0, 255)
q['bv'] = np.clip(np.round((A[:, 3] + 0.5) * 90), 0, 255)
b = base64.b64encode(q.tobytes()).decode()
open('src/content/estrelles.js', 'w').write(
    '// Generat amb scripts/tex/cel.py. No l\'editeu a mà.\n'
    '// Estrelles reals fins a magnitud 6,6 (visibles a ull nu): catàleg Hipparcos (XHIP), via d3-celestial (BSD-3, Olaf Frohn).\n'
    '// Per estrella, 6 bytes: ascensió recta i declinació (uint16), magnitud i índex de color B−V (uint8).\n'
    f'export const N = {len(A)};\nexport const DATA =\n  \'{b}\';\n')

# Orientació del mapa: es prova en quina coincideixen les 300 estrelles més brillants
im = Image.open(sys.argv[2]).convert('RGB'); T = np.asarray(im).astype(float); H, W, _ = T.shape
L = np.asarray(im.convert('L').filter(ImageFilter.MaxFilter(5))).astype(float)
best = []
for sgn in (1, -1):
    for off in range(0, 360, 1):
        x = ((sgn * A[:300, 1] + off) % 360) / 360 * W
        y = (90 - A[:300, 2]) / 180 * H
        best.append((L[np.clip(y.astype(int), 0, H - 1), x.astype(int) % W].mean(), sgn, off))
best.sort(reverse=True); print('orientació', best[:3], 'mitjana', L.mean())
_, sgn, off = best[0]
# Resplendor: mediana (treu les estrelles) i desenfocament, reordenat a u = ascensió recta creixent
g = Image.fromarray(T.astype('uint8')).resize((1440, 720), Image.BOX)
g = g.filter(ImageFilter.MedianFilter(9))
G = np.asarray(g).astype(float)
G = np.concatenate([G[:, -120:], G, G[:, :120]], 1)
G = np.asarray(Image.fromarray(G.astype('uint8')).filter(ImageFilter.GaussianBlur(5))).astype(float)[:, 120:-120]
u = (np.arange(1024) + .5) / 1024 * 360
xs = (((sgn * u + off) % 360) / 360 * 1440).astype(int) % 1440
G = G[:, xs]
G = np.clip(G - np.percentile(G, 30), 0, None); G = G / np.percentile(G, 99.7) * 255
Image.fromarray(np.clip(G, 0, 255).astype('uint8')).resize((1024, 512), Image.BICUBIC).save('src/assets/tex/via-lactia.webp', quality=70, method=6)
