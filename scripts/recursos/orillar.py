# Muerde con hojas sueltas las copas que no cabían en su recuadro y salían cortadas con una recta.
# Uso: python3 scripts/recursos/orillar.py   (necesita Pillow y numpy). Cambia recursos/plantas/*_laminas.webp; después hay que repetir siluetas.py y astc.py.
import os
import numpy as np
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'recursos', 'plantas')
VISTAS, ESPECIES, HONDO = 8, 5, 46
azar = np.random.default_rng(57)

def manchas(h, w, lado):
    """Ruido de manchas del tamaño de una rama con hojas, repartido por igual entre 0 y 1"""
    g = Image.fromarray(azar.random((h // lado + 2, w // lado + 2)).astype(np.float32)); n = np.asarray(g.resize((w, h), Image.BICUBIC)); o = n.ravel().argsort().argsort(); return (o / o.size).reshape(h, w)

def suave(v, r):
    x = np.arange(-3 * r, 3 * r + 1); g = np.exp(-(x / r) ** 2 / 2); return np.convolve(v, g / g.sum(), 'same')

for k in ('pinar', 'niebla', 'malpais'):
    f = os.path.join(RAIZ, k + '_laminas.webp'); a = np.asarray(Image.open(f).convert('RGBA')).copy(); h, w = a.shape[0] // ESPECIES, a.shape[1] // VISTAS; tocadas = 0
    for e in range(ESPECIES):
        for v in range(VISTAS):
            c = a[e * h:(e + 1) * h, v * w:(v + 1) * w]; al = c[:, :, 3].astype(float) / 255
            for lado in (0, 1):
                m = al if lado == 0 else al[:, ::-1]
                corte = suave((m[:, :2].max(1) > .3).astype(float), 14)  # a qué alturas llega la copa al borde
                if corte.max() < .08: continue
                d = np.arange(w)[None, :] / HONDO; n = .55 * manchas(h, w, 9) + .45 * manchas(h, w, 4)
                queda = np.clip((d - n * np.clip(corte * 2.2, 0, 1)[:, None]) * 7 + .5, 0, 1); m *= queda; tocadas += 1
            c[:, :, 3] = np.round(al * 255)
    if tocadas: Image.fromarray(a, 'RGBA').save(f, quality=90, alpha_quality=92, exact=True, method=6)
    print(k, 'copas arregladas:', tocadas)
