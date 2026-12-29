"""Biblioteca de materiales PBR: escaneados de Poly Haven (CC0) en una sola textura por capas.

uso: python3 -I pbr.py <carpeta_descargas>      cada material: `x_c.jpg` (color), `x_n.jpg` (normal GL) y `x_a.jpg` (oclusión, rugosidad, metal)
Salen recursos/tex/pbr_{c,n,m}.jpg (tiras verticales, para quien no lee ASTC) y recursos/astc/tex/pbr_{c,n}.astc (todas las capas de cada nivel, seguidas).
  c: color normalizado a claridad media .35, para que cada objeto lo tiña; en el alfa, la oclusión
  n: R,G = normal; B = rugosidad; alfa = metal
El orden de las capas es el de PBR en js/pbr.js.
"""
import json, os, struct, sys
import numpy as np
from PIL import Image
import astc_encoder as A

ENT, L = sys.argv[1], 512
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'recursos')
# (origen, saturación, relieve, metal: None = el suyo)
CAPAS = {
    'hormigon': ('concrete_wall_008', .7, 1.2, 0), 'pintura': ('green_metal_rust', 0, 1.6, 0), 'oxido': ('rust_coarse_01', 1, 1.3, .35), 'madera': ('brown_planks_03', .6, 1.2, 0),
    'ladrillo': ('red_brick_03', .9, 1.1, 0), 'canto': ('white_sandstone_bricks_03', .8, 1.1, 0), 'azulejo': ('long_white_tiles', .5, 1.0, 0), 'ondulada': ('box_profile_metal_sheet', 0, 1.0, .25),
    'revoco': ('white_plaster_02', .3, 1.3, 0), 'volcanica': ('volcanic_rock_tiles', .8, 1.1, 0), 'losa': ('granite_tile', .6, 1.2, 0), 'persiana': ('painted_metal_shutter', 0, 1.0, .35),
    'pino': ('pine_bark', .8, 1.2, 0), 'palmera': ('palm_tree_bark', .8, 1.0, 0), 'cuero': ('fabric_leather_02', 0, 1.2, 0),
}
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
srgb = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - .055)
def lee(k, q):
    im = np.asarray(Image.open(f'{ENT}/{k}_{q}.jpg').convert('RGB').resize((L, L), Image.LANCZOS), np.float32) / 255
    if k != 'fabric_leather_02': return im
    im = np.roll(im, -218, 1)[:, :460]; f = np.linspace(0, 1, 60)[None, :, None]; im = np.concatenate([im[:, 400:] * (1 - f) + im[:, :60] * f, im[:, 60:400]], 1)  # sin su costura, y con los bordes fundidos para que repita
    return np.asarray(Image.fromarray(np.uint8(im * 255 + .5)).resize((L, L), Image.LANCZOS), np.float32) / 255
C, N = [], []
for n, (k, sat, rel, metal) in CAPAS.items():
    c = lin(lee(k, 'c')); g = (c @ np.array([.2126, .7152, .0722]))[..., None]; c = g + (c - g) * sat
    if sat: t = c.mean((0, 1)); c = c / (t / t.mean()) ** .35  # el tono medio lo pone cada objeto; queda la variación
    # Aplana los cambios de luz lentos para que la repetición no se note
    q = np.asarray(Image.fromarray(np.uint8(np.clip(srgb(np.clip(c, 0, 1)), 0, 1) * 255)).resize((5, 5), Image.BOX).resize((L, L), Image.BICUBIC), np.float32) / 255; q = lin(q); c = c * (q.mean((0, 1), keepdims=True) / np.clip(q, .004, None)) ** .6
    c *= .35 / c.mean(); a = lee(k, 'a').copy(); a[..., 0] = np.clip(a[..., 0] / np.percentile(a[..., 0], 85), 0, 1); C.append(np.concatenate([np.clip(c, 0, 1), a[..., :1]], -1).astype(np.float32))
    v = lee(k, 'n') * 2 - 1; v[..., :2] *= rel; v /= np.linalg.norm(v, axis=2, keepdims=True)
    N.append(np.stack([v[..., 0] * .5 + .5, v[..., 1] * .5 + .5, a[..., 1], a[..., 2] if metal is None else np.full((L, L), metal, np.float32)], -1)); print(n, 'rug', round(float(a[..., 1].mean()), 2), 'oclusión', round(float(a[..., 0].mean()), 2), 'claro máx', round(float(np.percentile(c, 99.5)), 2))
C, N = np.stack(C)[:, ::-1], np.stack(N)[:, ::-1]  # boca abajo, como las lee la gráfica
b8 = lambda a: np.uint8(np.clip(a, 0, 1) * 255 + .5); tira = lambda a: a.reshape(-1, L, a.shape[-1])
Image.fromarray(tira(b8(srgb(C[..., :3])))).save(f'{RAIZ}/tex/pbr_c.jpg', quality=82, optimize=True)
Image.fromarray(tira(b8(N[..., :3]))).save(f'{RAIZ}/tex/pbr_n.jpg', quality=84, subsampling=0, optimize=True)
Image.fromarray(tira(b8(np.stack([C[..., 3], N[..., 3], C[..., 3] * 0], -1)))).save(f'{RAIZ}/tex/pbr_m.jpg', quality=70, optimize=True)


def comprime(a, dato, sale):
    ctx = A.ASTCContext(A.ASTCConfig(A.ASTCProfile.LDR if dato else A.ASTCProfile.LDR_SRGB, 6, 6, 1, 80)); niveles, trozos, off = [], [], 0
    while True:
        w = a.shape[1]; v = b8(a if dato else np.concatenate([srgb(a[..., :3]), a[..., 3:]], -1)); d = b''.join(ctx.compress(A.ASTCImage(A.ASTCType.U8, w, w, 1, np.ascontiguousarray(q).tobytes()), A.ASTCSwizzle.from_str('RGBA')) for q in v)
        niveles.append([w, w, off, len(d)]); trozos.append(d); off += len(d)
        if w == 1: break
        a = (a[:, ::2, ::2] + a[:, 1::2, ::2] + a[:, ::2, 1::2] + a[:, 1::2, 1::2]) / 4
    cab = json.dumps({'b': 6, 'capas': len(a), 'niveles': niveles}, separators=(',', ':')).encode(); cab += b' ' * (-(len(cab) + 4) % 16)
    with open(f'{RAIZ}/astc/tex/{sale}.astc', 'wb') as f: f.write(struct.pack('<I', len(cab))); f.write(cab); f.writelines(trozos)
    print(sale, f'{off / 1e6:.2f} MB')


comprime(C, False, 'pbr_c'); comprime(N, True, 'pbr_n')
