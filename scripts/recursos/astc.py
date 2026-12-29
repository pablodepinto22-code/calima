"""Comprime las texturas en ASTC, el formato que las gráficas de móvil leen sin descomprimir.
Ocupan entre 7 y 9 veces menos memoria gráfica que un JPG abierto, así que el móvil mueve menos datos y se calienta menos.

  pip install astc-encoder-py pillow numpy
  python scripts/recursos/astc.py [ruta...]      sin rutas: todas

Cada archivo lleva una cabecera (longitud y JSON) y después todos los niveles, ya volteados como los espera el juego.
"""
import json, os, struct, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
import astc_encoder as A

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'recursos')
DATOS = ('_n.jpg',)  # relieves y rugosidad: no son colores


def es_dato(r): return r.endswith(DATOS) or r.startswith('detalle/')
def bloque(r): return 5 if r.startswith('tex/cielo') or 'fachadas' in r or 'isla' in r else 6
def a_lineal(v): return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
def a_srgb(v): return np.where(v <= .0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-9), 1 / 2.4) - .055)


def mitad(a):
    h, w = a.shape[:2]
    if h > 1: a = (a[0:h // 2 * 2:2] + a[1:h // 2 * 2:2]) / 2
    if w > 1: a = (a[:, 0:w // 2 * 2:2] + a[:, 1:w // 2 * 2:2]) / 2
    return a


def comprime(r):
    im = Image.open(os.path.join(RAIZ, r)); alfa = im.mode == 'RGBA'; im = im.convert('RGBA'); b = bloque(r); dato = es_dato(r)
    a = np.asarray(im, dtype=np.float32)[::-1] / 255
    if not dato: a = np.concatenate([a_lineal(a[..., :3]), a[..., 3:]], -1)
    perfil = A.ASTCProfile.LDR if dato else A.ASTCProfile.LDR_SRGB
    ctx = A.ASTCContext(A.ASTCConfig(perfil, b, b, 1, 60))
    niveles, trozos, off = [], [], 0
    while True:
        h, w = a.shape[:2]; v = a if dato else np.concatenate([a_srgb(a[..., :3]), a[..., 3:]], -1)
        d = ctx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, np.ascontiguousarray(np.clip(v * 255 + .5, 0, 255).astype(np.uint8)).tobytes()), A.ASTCSwizzle.from_str('RGBA'))
        niveles.append([w, h, off, len(d)]); trozos.append(d); off += len(d)
        if w == 1 and h == 1: break
        a = mitad(a)
    cab = json.dumps({'b': b, 'alfa': alfa, 'niveles': niveles}, separators=(',', ':')).encode(); cab += b' ' * (-(len(cab) + 4) % 16)
    sale = os.path.join(RAIZ, 'astc', os.path.splitext(r)[0] + '.astc'); os.makedirs(os.path.dirname(sale), exist_ok=True)
    with open(sale, 'wb') as f: f.write(struct.pack('<I', len(cab))); f.write(cab); f.writelines(trozos)
    return r, off


if __name__ == '__main__':
    rutas = sys.argv[1:] or [f'{d}/{f}' for d in ('tex', 'plantas', 'detalle') for f in sorted(os.listdir(os.path.join(RAIZ, d))) if f.endswith(('.jpg', '.webp'))]
    total = 0
    with ProcessPoolExecutor(int(os.environ.get('HILOS', os.cpu_count()))) as P:
        for r, n in P.map(comprime, rutas): total += n; print(r, f'{n / 1e6:.2f} MB', flush=True)
    print(f'total {total / 1e6:.1f} MB')
