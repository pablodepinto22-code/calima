"""Empaqueta los materiales de Poly Haven (CC0) para el juego.

uso: python3 texturas.py <carpeta_descargas> <carpeta_salida>
Cada material sale en dos JPG: `x_c.jpg` (color, con la oclusión integrada) y `x_n.jpg` (R,G = normal; B = rugosidad).
"""
import sys
import numpy as np
from PIL import Image

ENT, SAL = sys.argv[1], sys.argv[2]
# salida: (origen, tamaño, saturación, brillo medio lineal objetivo o None, relieve)
MATERIALES = {
    'asfalto': ('asphalt_02', 1024, .55, .105, 1.0), 'asfalto2': ('asphalt_04', 1024, .55, .135, 1.0),
    'hierba': ('leafy_grass', 1024, 1.0, None, 1.1), 'bosque': ('forrest_ground_01', 1024, .95, None, 1.1),
    'roca': ('rock_face_03', 1024, .80, .125, 1.2), 'grava': ('gravel_floor_02', 512, .8, None, 1.0),
    'hormigon': ('concrete_wall_008', 1024, .7, .33, 1.0), 'revoco': ('white_plaster_02', 1024, .25, .62, 1.0),
    'tejas': ('clay_roof_tiles_02', 1024, .9, None, 1.0), 'acera': ('concrete_pavement', 1024, .8, .24, 1.0),
    'pino': ('pine_bark', 512, .9, None, 1.2), 'palma': ('palm_tree_bark', 512, .9, None, 1.0),
}
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
srgb = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - .055)


def leer(origen, k, t):
    im = Image.open(f'{ENT}/ph/{origen}_{k}.jpg').convert('RGB').resize((t, t), Image.LANCZOS)
    return np.asarray(im, np.float32) / 255


for nombre, (origen, t, sat, brillo, relieve) in MATERIALES.items():
    c = lin(leer(origen, 'c', t)); gris = (c @ np.array([.2126, .7152, .0722]))[..., None]
    c = gris + (c - gris) * sat
    try:
        c *= .35 + .65 * leer(origen, 'a', t)[..., :1]
    except FileNotFoundError:
        pass
    # Aplana los cambios de luz lentos para que la repetición no se note
    baja = np.asarray(Image.fromarray(np.uint8(np.clip(srgb(np.clip(c, 0, 1)), 0, 1) * 255)).resize((6, 6), Image.BOX).resize((t, t), Image.BICUBIC), np.float32) / 255
    baja = lin(baja); media = baja.mean((0, 1), keepdims=True)
    c = c * (media / np.clip(baja, .004, None)) ** .75
    if brillo:
        c *= brillo / c.mean()
    Image.fromarray(np.uint8(np.clip(srgb(np.clip(c, 0, 1)), 0, 1) * 255)).save(f'{SAL}/{nombre}_c.jpg', quality=84, optimize=True)
    n = leer(origen, 'n', t) * 2 - 1
    n[..., :2] *= relieve
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    r = leer(origen, 'r', t)[..., 0]
    Image.fromarray(np.uint8(np.clip(np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, r], 2), 0, 1) * 255)).save(f'{SAL}/{nombre}_n.jpg', quality=84, subsampling=0, optimize=True)
    print(nombre, 'brillo', round(float(c.mean()), 3), 'rug', round(float(r.mean()), 2))
