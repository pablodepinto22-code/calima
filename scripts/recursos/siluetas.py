# Contorno de cada árbol en sus ocho vistas, para que la lámina de lejos no gaste gráfica en el aire que rodea a la copa.
# Uso: python3 scripts/recursos/siluetas.py   (necesita Pillow y numpy). Escribe js/siluetas.js. Hay que repetirlo si cambian las láminas de recursos/plantas.
import base64, os
import numpy as np
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
FILAS, VISTAS, ESPECIES, MARGEN = 7, 8, 5, .022

def contorno(u):
    """Medio ancho a cada lado del eje en FILAS alturas, de abajo arriba. Las rectas que los unen dejan dentro toda la hoja."""
    alto, ancho = u.shape; sale = []
    for lado in (0, 1):
        ext = np.full(alto, -.5)
        for y in range(alto):
            xs = np.nonzero(u[alto - 1 - y])[0]
            if len(xs): ext[y] = (.5 - xs[0] / ancho) if lado == 0 else ((xs[-1] + 1) / ancho - .5)
        v = np.full(FILAS, -.5)
        for i in range(FILAS - 1):
            a, b = int(i / (FILAS - 1) * alto), int((i + 1) / (FILAS - 1) * alto); m = ext[a:b].max(); v[i] = max(v[i], m); v[i + 1] = max(v[i + 1], m)
        sale.append(v)
    vacia = sale[0] + sale[1] < 0
    for v in sale: v[vacia] = 0; v[~vacia] += MARGEN
    return np.clip(np.stack(sale, 1), -.5, .5)

def paisaje(k):
    a = np.asarray(Image.open(os.path.join(RAIZ, 'recursos', 'plantas', k + '_laminas.webp')).convert('RGBA'))[:, :, 3] / 255; h, w = a.shape[0] // ESPECIES, a.shape[1] // VISTAS
    d = np.stack([contorno(a[e * h:(e + 1) * h, v * w:(v + 1) * w] > .10) for e in range(ESPECIES) for v in range(VISTAS)])
    print(k, 'queda el %d %% de la lámina' % (100 * (d.sum(2)[:, 1:] + d.sum(2)[:, :-1]).mean() / 2)); return base64.b64encode(np.round((d + .5) * 255).astype(np.uint8).tobytes()).decode()

L = {k: paisaje(k) for k in ('pinar', 'niebla', 'malpais')}
with open(os.path.join(RAIZ, 'js', 'siluetas.js'), 'w', encoding='utf-8') as f:
    f.write('// Hecho con scripts/recursos/siluetas.py: no se edita a mano. Contorno de cada árbol lejano: %d especies x %d vistas x %d alturas x 2 lados, un octeto por medida (0: -0,5; 255: 0,5)\n' % (ESPECIES, VISTAS, FILAS))
    f.write('export const FILAS = %d, VISTAS = %d;\nexport const SILUETAS = {\n%s};\n' % (FILAS, VISTAS, ''.join("  %s: '%s',\n" % q for q in L.items())))
