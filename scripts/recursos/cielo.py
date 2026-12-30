"""Convierte un cielo HDR (Poly Haven, CC0) en un JPG con la mitad superior. uso: cielo.py <hdr> <salida.jpg> [ancho] [volumen[=medio,fino,frio,calor]] [limpia[=amarillo,azul,piso,alza]]
Codificación: v = c / (1 + c), después sRGB. El juego la invierte para recuperar el rango dinámico.
Con `volumen`, las nubes ganan cuerpo (panza lavanda, borde claro), lo cercano al sol no se quema y el horizonte se enciende por debajo de ellas.
Con `limpia`, la luz del sol sale blanca y lila en vez de amarilla, los claros más azules y la panza de las nubes menos negra."""
import re, sys
import numpy as np
from PIL import Image

LUZ = np.array([.21, .72, .07], np.float32)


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


def difuminar(x, s):
    """Gaussiana de s píxeles: da la vuelta en horizontal y se refleja en vertical"""
    m = min(int(s * 4) + 1, x.shape[0] - 1); y = np.concatenate([x[m:0:-1], x, x[-2:-m - 2:-1]], 0)
    fy, fx = np.fft.fftfreq(y.shape[0])[:, None], np.fft.rfftfreq(y.shape[1])[None, :]
    return np.fft.irfft2(np.fft.rfft2(y) * np.exp(-2 * (np.pi * s) ** 2 * (fx * fx + fy * fy)), y.shape)[m:m + x.shape[0]].astype(np.float32)


def volumen(a, sol, medio=3.2, fino=1.6, frio=.40, calor=.14, tope=0., aprieta=.3, brillo=.9, franja=10.):
    """a: mitad de arriba. sol: (fila, columna). medio y fino: cuánto se exagera el relieve de unos 9 y 1 grados. tope y aprieta: a partir de qué luz (log2) se
    comprime lo grande, y cuánto. frio y calor: tinte lavanda de la panza y crema de la cresta. brillo y franja: pasos de luz que gana el horizonte y hasta cuántos grados"""
    h, w, _ = a.shape; g = w / 360; el = np.radians(90 - (np.arange(h) + .5) / g)[:, None]; az = np.radians((np.arange(w) + .5) / g)[None, :]; es, zs = np.radians(90 - (sol[0] + .5) / g), np.radians((sol[1] + .5) / g)
    lejos = np.degrees(np.arccos(np.clip(np.sin(el) * np.sin(es) + np.cos(el) * np.cos(es) * np.cos(az - zs), -1, 1))); k = np.clip((lejos - 6) / 16, 0, 1)
    l = np.log2(a @ LUZ + 1e-3); b1, b2 = difuminar(l, 1.1 * g), difuminar(l, 9. * g); base = np.where(b2 > tope, tope + (b2 - tope) * aprieta, b2); base += (b2 - base) * np.clip((7 - lejos) / 5, 0, 1)
    bajo = np.exp(-(np.degrees(el) / franja) ** 2) * np.clip((lejos - 8) / 20, 0, 1); n = base + (b1 - b2) * (1 + (medio - 1) * k) + (l - b1) * (1 + (fino - 1) * k) + brillo * bajo
    c = a * (2 ** (n - l))[..., None]; r = (b1 - b2) * medio / .9; panza, cresta = np.clip(-r, 0, 1) * k * frio, np.clip(r, 0, 1) * k
    c = c * (1 - panza[..., None]) + (c @ LUZ)[..., None] * np.array([.93, .95, 1.20], np.float32) * panza[..., None]
    return c * (1 + cresta[..., None] * np.array([calor, 0, -1.2 * calor], np.float32)) * (1 + bajo[..., None] * np.array([.07, 0, -.05], np.float32))


def limpia(a, sol, amarillo=.40, azul=1.35, piso=-.9, alza=.45):
    """amarillo y azul: cuánto queda del color de lo cálido y de lo frío. piso y alza: por debajo de qué luz (log2) se aclara lo oscuro, y con qué pendiente"""
    l = np.maximum(a @ LUZ, 1e-4); t = a / l[..., None] - 1; calido = np.clip((t[..., 0] - t[..., 2]) * 4 + .5, 0, 1)[..., None]
    t = t * (azul + (amarillo - azul) * calido) + calido * np.array([.015, -.018, .045], np.float32); n = np.log2(l); n = np.where(n < piso, piso + (n - piso) * alza, n)
    t = np.maximum(1 + t, .05); return t / (t @ LUZ)[..., None] * (2 ** n)[..., None]


ANCHO = int(sys.argv[3]) if len(sys.argv) > 3 else 4096
a = leer(sys.argv[1]); h, w, _ = a.shape
l = a @ LUZ; k = np.unravel_index(l.argmax(), l.shape)
print('sol: elevación', round(90 - (k[0] + .5) / h * 180, 2), 'azimut u', round((k[1] + .5) / w, 4))
a = a[:h // 2 + 8]
for x in sys.argv[4:]:
    a = {'volumen': volumen, 'limpia': limpia}[x.split('=')[0]](a, k, *map(float, x.split('=')[1].split(',') if '=' in x else []))
v = a / (1 + a)
v = np.where(v <= .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-6) ** (1 / 2.4) - .055)
Image.fromarray(np.uint8(np.clip(v, 0, 1) * 255 + .5)).resize((ANCHO, ANCHO // 4), Image.LANCZOS).save(sys.argv[2], quality=86, subsampling=0, optimize=True)
print('horizonte medio', a[int(h * .46):int(h * .49)].mean((0, 1)), 'medio', a.mean((0, 1)))
