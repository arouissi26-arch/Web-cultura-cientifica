# Simula un projector d'aula: negre aixecat (contrast 300:1 i llum de la sala) i colors menys vius.
# Ús: python3 scripts/projector.py sortida.jpg a.jpg b.jpg …
import sys
import numpy as np
from PIL import Image
def proj(im):
    a = np.asarray(im.convert('RGB')).astype(float) / 255
    l = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    g = (l @ [0.2126, 0.7152, 0.0722])[..., None]
    l = g + (l - g) * 0.72                       # gamut reduït
    l = (l + 1 / 300 + 0.03) / (1 + 1 / 300 + 0.03)  # negre del projector + llum que entra a l'aula
    return Image.fromarray((np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 1e-9) ** (1 / 2.4) - 0.055).clip(0, 1) * 255).astype('uint8'))
if __name__ == '__main__':
    fs = sys.argv[2:]; C = 3; w = 620; h = 349
    c = Image.new('RGB', (C * (w + 4), -(-len(fs) // C) * (h + 4)))
    for i, f in enumerate(fs): c.paste(proj(Image.open(f)).resize((w, h)), ((i % C) * (w + 4), (i // C) * (h + 4)))
    c.save(sys.argv[1], quality=86)
