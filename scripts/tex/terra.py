#!/usr/bin/env python3
"""Mapes de la Terra (NASA Blue Marble, núvols, llums de nit i màscara d'oceà) → WebP.

Ús: python3 -I scripts/tex/terra.py <carpeta amb els JPG originals>
Origen: paquet npm earth-visualization 1.1.0 (MIT), que redistribueix imatges de la NASA
(domini públic). science.nasa.gov no era accessible des de l'entorn on es va fer.
Sortida: terra-dia.webp (color) i terra-capes.webp (R = núvols, G = llums de nit, B = oceà).
"""
import sys
from PIL import Image

src = sys.argv[1].rstrip('/')
out = 'src/assets/tex'
SIZE = (2048, 1024)


def load(name, mode):
    return Image.open(f'{src}/{name}').convert(mode).resize(SIZE, Image.LANCZOS)


load('earth_color_4096x2048.jpg', 'RGB').save(f'{out}/terra-dia.webp', quality=82, method=6)
Image.merge('RGB', [
    load('earth_clouds_4096x2048.jpg', 'L'),
    load('earth_nightlights_2048x1024.jpg', 'L'),
    load('specular_map_2048x1024.jpg', 'L'),
]).save(f'{out}/terra-capes.webp', quality=80, method=6)
