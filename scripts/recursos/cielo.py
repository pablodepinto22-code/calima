"""Convierte un cielo HDR (Poly Haven, CC0) en un JPG con la mitad superior. uso: cielo.py <hdr> <salida.jpg> [ancho]
Codificación: v = c / (1 + c), después sRGB. El juego la invierte para recuperar el rango dinámico."""
import re, sys
import numpy as np
from PIL import Image


def leer(f):
    b = open(f, 'rb').read(); m = re.search(rb'-Y (\d+) \+X (\d+)\n', b); h, w = int(m[1]), int(m[2]); p = m.end()
    o = np.zeros((h, w, 4), np.uint8); d = np.frombuffer(b, np.uint8)
    for y in range(h):
        p += 4
        for c in range(4):
            x = 0
            while x < w:
                n = int(d[p]); p += 1
                if n > 128:
                    n -= 128; o[y, x:x + n, c] = d[p]; p += 1
                else:
                    o[y, x:x + n, c] = d[p:p + n]; p += n
                x += n
    return (o[..., :3].astype(np.float32) + .5) * np.ldexp(1., o[..., 3].astype(int) - 136)[..., None].astype(np.float32)


ANCHO = int(sys.argv[3]) if len(sys.argv) > 3 else 4096
a = leer(sys.argv[1]); h, w, _ = a.shape
l = a @ np.array([.21, .72, .07]); k = np.unravel_index(l.argmax(), l.shape)
print('sol: elevación', round(90 - (k[0] + .5) / h * 180, 2), 'azimut u', round((k[1] + .5) / w, 4))
a = a[:h // 2 + 8]
a = a[:, :w]; v = a / (1 + a)
v = np.where(v <= .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055)
Image.fromarray(np.uint8(np.clip(v, 0, 1) * 255 + .5)).resize((ANCHO, ANCHO // 4), Image.LANCZOS).save(sys.argv[2], quality=86, subsampling=0, optimize=True)
print('horizonte medio', a[int(h * .46):int(h * .49)].mean((0, 1)), 'medio', a.mean((0, 1)))
