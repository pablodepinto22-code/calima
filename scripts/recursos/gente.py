#!/usr/bin/env python3
"""Personas: de la malla base, las variantes y los paquetes de recursos de MakeHuman (CC0 y CC-BY, ver CREDITOS.md) a lo que lee js/gente.js.
Uso: python3 -I gente.py carpeta_mpfb2 carpeta_paquetes salida_temporal   y después   node gente.mjs salida_temporal
mpfb2: la carpeta anny/data/mpfb2 del paquete `anny` de PyPI. Paquetes: los zip de static.makehumancommunity.org, cada uno en su carpeta."""
import glob, gzip, io, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import ImageDraw, Image, ImageFilter
MP, PK, SAL = sys.argv[1:4]
os.makedirs(SAL, exist_ok=True)
Image.MAX_IMAGE_PIXELS = None

# --- Malla base -----------------------------------------------------------------------
V, VT, GR, cur = [], [], {}, None
for l in open(MP + '/3dobjs/base.obj'):
    p = l.split()
    if not p: continue
    if p[0] == 'v': V.append([float(x) for x in p[1:4]])
    elif p[0] == 'vt': VT.append([float(x) for x in p[1:3]])
    elif p[0] == 'g': cur = p[1]
    elif p[0] == 'f': GR.setdefault(cur, []).append([tuple(int(q) - 1 for q in x.split('/')[:2]) for x in p[1:]])
V, VT = np.array(V), np.array(VT); N = len(V)
def blanco(nombre):
    d = np.zeros((N, 3)); f = f'{MP}/targets/{nombre}.target.gz'
    for l in gzip.open(f, 'rt'):
        p = l.split()
        if len(p) == 4 and p[0][0] != '#': d[int(p[0])] = [float(x) for x in p[1:]]
    return d
memo = {}
def T(n):
    if n not in memo: memo[n] = blanco(n)
    return memo[n]
def cuerpo(hombre=.5, edad=25, musculo=.5, peso=.5, raza=(1, 0, 0), detalles={}):
    P = V.copy(); viejo = max(0, min(1, (edad - 25) / 65)); G = {'male': hombre, 'female': 1 - hombre}; A = {'young': 1 - viejo, 'old': viejo}
    tres = lambda v, n: {'average' + n: 1 - abs(v - .5) * 2, 'max' + n: max(0, v - .5) * 2, 'min' + n: max(0, .5 - v) * 2}
    M, W, R = tres(musculo, 'muscle'), tres(peso, 'weight'), dict(zip(('caucasian', 'african', 'asian'), raza))
    for g, a in G.items():
        for e, b in A.items():
            for r, c in R.items():
                if a * b * c > .001: P += T(f'macrodetails/{r}-{g}-{e}') * a * b * c
            for m, c in M.items():
                for w, d in W.items():
                    if a * b * c * d > .001: P += T(f'macrodetails/universal-{g}-{e}-{m}-{w}') * a * b * c * d
    for n, k in detalles.items():
        for lado in (('l-', 'r-') if '*' in n else ('',)): P += T(n.replace('*', lado)) * k
    return P

# --- Quién es quién -------------------------------------------------------------------
cara = lambda **k: {{'nariz_ancha': 'nose/nose-scale-horiz-incr', 'nariz_fina': 'nose/nose-scale-horiz-decr', 'nariz_larga': 'nose/nose-scale-vert-incr', 'nariz_corta': 'nose/nose-scale-vert-decr', 'nariz_curva': 'nose/nose-curve-convex', 'nariz_sale': 'nose/nose-scale-depth-incr', 'nariz_poco': 'nose/nose-scale-depth-decr', 'aletas': 'nose/nose-flaring-incr', 'joroba': 'nose/nose-hump-incr',
    'menton': 'chin/chin-height-incr', 'menton_sale': 'chin/chin-prominent-incr', 'menton_ancho': 'chin/chin-width-incr', 'menton_fino': 'chin/chin-width-decr', 'quijada': 'chin/chin-bones-incr', 'pomulos': 'cheek/*cheek-bones-incr', 'mofletes': 'cheek/*cheek-volume-incr', 'chupada': 'cheek/*cheek-volume-decr',
    'cuadrada': 'head/head-square', 'ovalada': 'head/head-oval', 'redonda': 'head/head-round', 'rectangular': 'head/head-rectangular', 'triangular': 'head/head-invertedtriangular', 'gorda': 'head/head-fat-incr', 'flaca': 'head/head-fat-decr', 'arrugas': 'head/head-age-incr',
    'labios': 'mouth/mouth-lowerlip-volume-incr', 'labios2': 'mouth/mouth-upperlip-volume-incr', 'boca_ancha': 'mouth/mouth-scale-horiz-incr', 'boca_fina': 'mouth/mouth-scale-horiz-decr', 'ojos_grandes': 'eyes/*eye-scale-incr', 'ojos_chicos': 'eyes/*eye-scale-decr', 'bolsas': 'eyes/*eye-bag-incr', 'cejas_bajas': 'eyebrows/eyebrows-trans-down', 'cejas_angulo': 'eyebrows/eyebrows-angle-down', 'ceno': 'eyebrows/eyebrows-trans-forward', 'cuello_ancho': 'neck/neck-scale-horiz-incr', 'papada': 'neck/neck-double-incr'}[a]: b for a, b in k.items()}
MIXTA = (.62, .22, .16)
CUERPOS = {
    'guaci': dict(hombre=.22, edad=25, musculo=.52, peso=.44, raza=(.40, .45, .15), detalles=cara(ojos_grandes=.35, labios=.25, mofletes=.25, nariz_corta=.2)),
    'candelaria': dict(hombre=.06, edad=66, musculo=.45, peso=.72, raza=(.75, .15, .10), detalles=cara(mofletes=.4, papada=.3, nariz_ancha=.2, redonda=.4)),
    'yaiza': dict(hombre=.02, edad=27, musculo=.62, peso=.40, raza=(.75, .10, .15), detalles=cara(pomulos=.7, labios=.4, labios2=.35, menton_fino=.3, cejas_angulo=.6, ojos_grandes=.15, triangular=.3)),
    'doramas': dict(hombre=1, edad=46, musculo=.95, peso=.80, raza=(.70, .20, .10), detalles=cara(cuadrada=.6, quijada=.6, nariz_ancha=.6, joroba=.4, ceno=.6, cejas_bajas=.4, cuello_ancho=.6, ojos_chicos=.25)),
    'tino': dict(hombre=1, edad=52, musculo=.88, peso=.88, raza=(.85, .05, .10), detalles=cara(redonda=.5, mofletes=.4, nariz_ancha=.8, aletas=.4, papada=.4, cuello_ancho=.5, ceno=.3)),
    'nira': dict(hombre=.04, edad=31, musculo=.56, peso=.36, raza=(1, 0, 0), detalles=cara(pomulos=.8, chupada=.35, nariz_fina=.4, menton_fino=.2, rectangular=.3, cejas_angulo=.4)),
    'ubay': dict(hombre=.95, edad=29, musculo=.62, peso=.38, raza=(.60, .20, .20), detalles=cara(chupada=.5, pomulos=.5, triangular=.4, cejas_angulo=.6, ceno=.3, nariz_larga=.2)),
    'arminda': dict(hombre=.10, edad=48, musculo=.55, peso=.42, raza=(.85, .05, .10), detalles=cara(pomulos=.7, menton=.3, menton_sale=.2, chupada=.3, nariz_curva=.3, cejas_angulo=.5, rectangular=.3)),
    'bentor': dict(hombre=1, edad=64, musculo=.68, peso=.52, raza=(.90, .05, .05), detalles=cara(rectangular=.4, quijada=.4, nariz_larga=.3, ceno=.4, chupada=.2, bolsas=.2)),
    'fina': dict(hombre=.45, edad=25, musculo=.48, peso=.30, raza=MIXTA), 'curva': dict(hombre=.02, edad=25, musculo=.50, peso=.60, raza=MIXTA), 'media': dict(hombre=.92, edad=25, musculo=.56, peso=.48, raza=MIXTA),
    'fuerte': dict(hombre=1, edad=28, musculo=.95, peso=.58, raza=MIXTA), 'fuerte2': dict(hombre=.05, edad=26, musculo=.85, peso=.45, raza=MIXTA), 'grande': dict(hombre=.95, edad=32, musculo=.60, peso=.92, raza=MIXTA),
}
# Lo que el editor puede sumar a cualquier cuerpo
SUMAS = {'afilada': cara(triangular=.7, chupada=.6, pomulos=.6, menton_fino=.5), 'redonda': cara(redonda=.9, mofletes=.7, gorda=.3), 'cuadrada': cara(cuadrada=.9, quijada=.8, menton_ancho=.6),
    'nariz_pequena': cara(nariz_corta=.6, nariz_fina=.4, nariz_poco=.5), 'nariz_ancha': cara(nariz_ancha=1, aletas=.6), 'nariz_grande': cara(nariz_larga=.6, nariz_sale=.8, joroba=.5), 'labios': cara(labios=.5, labios2=.5), 'ojos': cara(ojos_grandes=.35)}
U = 'expression/units/caucasian/'
GESTOS = {'abre': {'mouth-open': 1}, 'sonrie': {'mouth-corner-puller': 1, 'mouth-retraction': .35}, 'triste': {'mouth-depression': 1, 'mouth-depression-retraction': .5}, 'cierra': {'eye-left-closure': 1, 'eye-right-closure': 1}, 'abiertos': {'eye-left-opened-up': 1, 'eye-right-opened-up': 1},
    'ceno': {'eyebrows-left-down': 1, 'eyebrows-right-down': 1, 'nose-compression': .4}, 'sube': {'eyebrows-left-up': 1, 'eyebrows-right-up': 1}, 'pena': {'eyebrows-left-inner-up': 1, 'eyebrows-right-inner-up': 1}, 'dientes': {'mouth-upward-retraction': .8, 'nose-left-elevation': .8, 'nose-right-elevation': .8, 'mouth-part-later': .5}, 'redonda': {'mouth-protusion': .8, 'mouth-pursing': .5}}

# --- Huesos ---------------------------------------------------------------------------
RIG = json.load(open(MP + '/rigs/standard/rig.game_engine.json')); RIG = RIG.get('bones', RIG)
PES = json.load(open(MP + '/rigs/standard/weights.game_engine.json'))['weights']
HU = [b for b in RIG if RIG[b]['head']['strategy'] == 'CUBE' and RIG[b]['head']['cube_name'] in GR]; PADRE = {b: RIG[b].get('parent') if RIG[b].get('parent') in HU else None for b in HU}
CUBO = {b: sorted({v for f in GR[RIG[b]['head']['cube_name']] for v, _ in f}) for b in HU if RIG[b]['head']['strategy'] == 'CUBE'}
punta = {b: sorted({v for f in GR[RIG[b]['tail']['cube_name']] for v, _ in f}) for b in HU if RIG[b]['tail']['strategy'] == 'CUBE' and RIG[b]['tail']['cube_name'] in GR}
D = np.zeros((N, len(HU)))
for j, b in enumerate(HU):
    for i, w in PES[b]: D[i, j] = w
# Las piezas de ayuda sin peso toman el de la piel más cercana
con = D.sum(1) > .01; idx = np.where(con)[0]
for i in np.where(~con)[0]: D[i] = D[idx[np.argmin(((V[idx] - V[i]) ** 2).sum(1))]]
D /= D.sum(1, keepdims=True); orden = np.argsort(-D, 1)[:, :4]; pes4 = np.take_along_axis(D, orden, 1); pes4 /= pes4.sum(1, keepdims=True)
def gira(a, b):  # el giro más corto de a hacia b
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def eje(u, t): u = u / np.linalg.norm(u); K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
def postura(P):
    """Brazos caídos y dedos relajados: una matriz por hueso, y dónde queda cada articulación"""
    J = {b: P[CUBO[b]].mean(0) for b in CUBO}; F = {b: P[punta[b]].mean(0) for b in punta}; G = {}
    def pon(b, R):  # R: giro en el mundo alrededor de su articulación, ya movida por el padre
        g = G[PADRE[b]] if PADRE[b] in G else np.eye(4); j = J[b]; m = np.eye(4); q = g[:3, :3] @ j + g[:3, 3]; m[:3, :3] = R @ g[:3, :3]; m[:3, 3] = q - m[:3, :3] @ j; G[b] = m
    ya = lambda b, p: G[b][:3, :3] @ p + G[b][:3, 3]
    def baja(b):
        if b in G: return
        if PADRE[b]: baja(PADRE[b])
        s = b[-2:]; l = 1 if s == '_l' else -1; R = np.eye(3); q = G.get(PADRE[b], np.eye(4)); mov = lambda p: q[:3, :3] @ p + q[:3, 3]; n = b[:-2]
        if n == 'upperarm': R = gira(mov(J['lowerarm' + s]) - mov(J[b]), np.array([l * .12, -1, -.02]))
        # De pie como cualquiera: los pies bajo la cadera, una rodilla algo suelta y las puntas un poco hacia fuera
        elif n == 'thigh': R = gira(mov(J['calf' + s]) - mov(J[b]), np.array([l * .035, -1, .045 if l > 0 else .010]))
        elif n == 'calf': R = gira(mov(J['foot' + s]) - mov(J[b]), np.array([l * .020, -1, -.085 if l > 0 else -.045]))
        elif n == 'foot': R = eje(np.array([0, 1., 0]), l * .10) @ q[:3, :3].T
        elif n == 'lowerarm':
            R = gira(mov(J['hand' + s]) - mov(J[b]), np.array([l * .03, -1, .10])); m = lambda p: R @ (mov(p) - mov(J[b])); w, a, c = m(J['hand' + s]), m(J['index_01' + s]), m(J['pinky_01' + s]); e = w / np.linalg.norm(w); d = a - c; d -= e * (d @ e); d /= np.linalg.norm(d); o = np.array([-l * .25, 0, 1.]); o -= e * (o @ e); o /= np.linalg.norm(o); GI[s] = np.arctan2(np.cross(d, o) @ e, d @ o); R = eje(e, GI[s] * .5) @ R
        elif n == 'hand':
            w = mov(J[b]); e = mov(J['middle_01' + s]) - w; R = gira(e, np.array([-l * .04, -1, .06])); a, c = R @ (mov(J['index_01' + s]) - w), R @ (mov(J['pinky_01' + s]) - w); e = R @ e; e /= np.linalg.norm(e); d = a - c; d -= e * (d @ e); o = np.array([-l * .25, 0, 1.]); o -= e * (o @ e); d /= np.linalg.norm(d); o /= np.linalg.norm(o); R = eje(e, np.arctan2(np.cross(d, o) @ e, d @ o)) @ R
        elif n[:-3] in ('index', 'middle', 'ring', 'pinky'):
            k = {'index': .75, 'middle': 1, 'ring': 1.1, 'pinky': 1.15}[n[:-3]]; h = G['hand' + s]; m = lambda x: h[:3, :3] @ J[x + s]; ancho = m('index_01') - m('pinky_01'); R = eje(ancho, -l * k * {'01': .34, '02': .52, '03': .36}[n[-2:]])
        elif n[:-3] == 'thumb': h = G['hand' + s]; m = lambda x: h[:3, :3] @ J[x + s]; R = eje(m('index_01') - m('pinky_01'), -l * {'01': .06, '02': .16, '03': .22}[n[-2:]])
        pon(b, R)
    GI = {}
    for b in HU: baja(b)
    baja_y = min(J['foot' + s][1] - ya('foot' + s, J['foot' + s])[1] for s in ('_l', '_r'))  # con las piernas rectas se es algo más alto: los pies, al suelo
    for b in G: G[b][1, 3] += baja_y
    A = {b: ya(b, J[b]) for b in J}; return np.stack([G[b][:3] for b in HU]), A, J, baja_y

salida, trozos = {}, []
def guarda(n, a): a = np.ascontiguousarray(a); salida[n] = [sum(len(t) for t in trozos), str(a.dtype), list(a.shape)]; b = a.tobytes(); trozos.append(b + b'\0' * (-len(b) % 8))
PASO = 1 / 12000  # metros por unidad entera
zap = {}
cuerpos = {}
for n, k in CUERPOS.items():
    P = cuerpo(**k); piel = P[:13380]; y0, y1 = piel[:, 1].min(), piel[:, 1].max(); e = 1.76 / (y1 - y0); P = (P - [0, y0, 0]) * e; P[:, 1] += .024; P[:, 2] -= P[CUBO['spine_01']].mean(0)[2] * .6
    M, A, J, dy = postura(P); sube = np.array([0, dy, 0]); ojo = {s: P[sorted({v for f in GR[f'joint-{s}-eye'] for v, _ in f})].mean(0) + sube for s in 'lr'}; boca = P[sorted({v for f in GR['joint-mouth'] for v, _ in f})].mean(0) + sube
    guarda('c:' + n, np.round(P / PASO).astype(np.int16)); guarda('m:' + n, M.astype(np.float32))
    cuerpos[n] = {'e': e, 'cuello': A['neck_01'].tolist(), 'cabeza': A['head'].tolist(), 'cintura': A['spine_02'].tolist(), 'brazo': [A['upperarm_l'].tolist(), A['upperarm_r'].tolist()], 'ante': [A['lowerarm_l'].tolist(), A['lowerarm_r'].tolist()], 'mano': [A['hand_l'].tolist(), A['hand_r'].tolist()], 'dedo': A['index_01_r'].tolist(), 'yema': A['index_02_r'].tolist(), 'ojos': [ojo['l'].tolist(), ojo['r'].tolist()], 'boca': boca.tolist(), 'alto': float(P[:13380, 1].max() + dy)}
def escasa(n, d, e=.1045):
    i = np.where(np.abs(d).max(1) > 2e-4)[0]; guarda(n + ':i', i.astype(np.uint16)); guarda(n + ':d', np.round(d[i] * e / PASO).astype(np.int16))
for n, k in SUMAS.items(): escasa('s:' + n, sum(T(q.replace('*', l)) * w for q, w in k.items() for l in (('l-', 'r-') if '*' in q else ('',))))
for n, k in GESTOS.items(): escasa('g:' + n, sum(T(U + q) * w for q, w in k.items()))
guarda('hueso', orden.astype(np.uint8)); guarda('peso', np.round(pes4 * 255).astype(np.uint8))

# --- Texturas: sitio de cada cosa en la lámina, en partes de 2048 ------------------------
SITIO = {'cara': (0, 0, 768, 1408), 'brazos': (0, 1408, 768, 268), 'manos': (0, 1676, 432, 200), 'dentro': (432, 1676, 192, 136), 'oreja': (624, 1676, 144, 100), 'ojo': (0, 1880, 168, 168), 'dientes': (168, 1880, 168, 168), 'pestana': (336, 1880, 168, 168), 'ceja': (504, 1880, 168, 168), 'liso': (672, 1880, 96, 168),
    'ropa': (768, 0, 1280, 1280), 'pelo': (768, 1280, 768, 768), 'zapato': (1536, 1280, 512, 512), 'barba': (1536, 1792, 512, 256)}
DE = {'cara': (.632, .178, 1., .858), 'brazos': (0, .02, .762, .285), 'manos': (.355, .800, .772, .992), 'dentro': (.752, .857, .932, .990), 'oreja': (0, .358, .158, .460)}  # de dónde sale cada trozo de piel, con la v hacia abajo
def lleva(uv, s, r=(0, 0, 1, 1), m=2):  # uv de la textura original a la lámina
    x, y, w, h = SITIO[s]; q = np.array(uv, float); u = (q[:, 0] - r[0]) / (r[2] - r[0]); v = ((1 - q[:, 1]) - r[1]) / (r[3] - r[1]); return np.stack([(x + m + np.clip(u, 0, 1) * (w - 2 * m)) / 2048, (y + m + np.clip(v, 0, 1) * (h - 2 * m)) / 2048], 1)
lin = lambda c: (np.asarray(c, float) / 255) ** 2.2
def junta(caras, uvs, zona=None):
    """Caras con (vértice, uv) a listas: vértices sin repetir, su uv, su zona y triángulos"""
    K, idx = {}, []
    for q, f in enumerate(caras):
        z = 0 if zona is None else zona[q]; r = [K.setdefault((a, b, z), len(K)) for a, b in f]
        for t in range(1, len(r) - 1): idx += [r[0], r[t], r[t + 1]]
    L = list(K); return np.array([a for a, _, _ in L]), np.array([uvs[b] for _, b, _ in L]), np.array([z for *_, z in L], np.uint8), np.array(idx, np.uint32)
partes = {}
def parte(n, refs, w, d, uv, z, idx, **info):
    guarda(f'p:{n}:r', refs.astype(np.uint16)); guarda(f'p:{n}:w', w.astype(np.float32)); guarda(f'p:{n}:d', d.astype(np.float32)); guarda(f'p:{n}:uv', np.round(uv * 65535).astype(np.uint16)); guarda(f'p:{n}:z', z); guarda(f'p:{n}:i', idx); partes[n] = info

# Piel que se ve: cabeza, cuello, escote, brazos y manos. El resto del cuerpo no se guarda
SU = {HU.index(b): b for b in HU}; dom = np.array([SU[i] for i in D.argmax(1)]); cu = VT.copy(); cu[:, 1] = 1 - cu[:, 1]
def trozo(f):
    c = np.mean([cu[t] for _, t in f], 0)
    for s, (a, b, x, y) in DE.items():
        if a <= c[0] <= x and b <= c[1] <= y and not (s == 'brazos' and c[0] > .762): return s
piel = {}
for f in GR['body']:
    s = trozo(f); d = [dom[v] for v, _ in f]
    if not s: continue
    if s == 'brazos':
        if any('lowerarm' in x or x.startswith('hand') for x in d): s = 'antebrazo'
        elif any('upperarm' in x for x in d): s = 'brazo'
        elif all(x in ('neck_01', 'head') or V[v][1] > 5.45 for (v, _), x in zip(f, d)): s = 'cuello'
        elif all(V[v][1] > 4.75 for v, _ in f): s = 'escote'
        else: continue
    piel.setdefault(s, []).append(f)
for s, F in piel.items():
    v, uv, z, i = junta(F, VT); o = 'brazos' if s in ('antebrazo', 'brazo', 'cuello', 'escote') else s; parte('piel:' + s, np.stack([v, v, v], 1), np.tile([1., 0, 0], (len(v), 1)), np.zeros((len(v), 3)), lleva(uv, o, DE[o]), z, i, reduce={'manos': .62, 'oreja': .6}.get(s, 1))

# --- Prendas, pelo y demás ---------------------------------------------------------------
def leer(d):
    m = glob.glob(f'{PK}/{d}/*.mhclo')[0]; R, W, F, esc, ob, en = [], [], [], {}, None, False
    for l in open(m, errors='ignore'):
        p = l.split()
        if not p or p[0][0] == '#': continue
        if p[0] == 'obj_file': ob = p[1]
        elif p[0] in ('x_scale', 'y_scale', 'z_scale'): esc[p[0][0]] = (int(p[1]), int(p[2]), float(p[3]))
        elif p[0] == 'verts': en = True
        elif p[0] in ('weights', 'delete_verts'): en = False
        elif en and p[0].lstrip('-').isdigit():
            if len(p) == 1: R.append([int(p[0])] * 3); W.append([1, 0, 0]); F.append([0, 0, 0])
            elif len(p) >= 9: R.append([int(x) for x in p[:3]]); W.append([float(x) for x in p[3:6]]); F.append([float(x) for x in p[6:9]])
    uv, C, v = [], [], 0; ruta = glob.glob(f'{PK}/{d}/{ob}')[0]
    for l in open(ruta, errors='ignore'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': v += 1
        elif p[0] == 'vt': uv.append([float(x) for x in p[1:3]])
        elif p[0] == 'f': C.append([(int(x.split('/')[0]) - 1, int(x.split('/')[1]) - 1) for x in p[1:]])
    assert v == len(R), (d, v, len(R)); R, W, F = np.array(R), np.array(W, float), np.array(F, float); assert R.max() < N, d
    return R, W, F, np.array(uv), C, [esc.get(k, (0, 0, 0)) for k in 'xyz']
def abrir(f, m='RGBA'):  # algunos PNG traen roto el perfil de color, que aquí no hace falta: solo se leen los trozos de la imagen
    b = open(glob.glob(f'{PK}/{f}')[0], 'rb').read(); o, p = [b[:8]], 8
    while p < len(b): n = int.from_bytes(b[p:p + 4], 'big') + 12; o += [b[p:p + n]] * (b[p + 4:p + 8] in (b'IHDR', b'PLTE', b'tRNS', b'IDAT', b'IEND')); p += n
    return Image.open(io.BytesIO(b''.join(o))).convert(m)
def caja(a, k):  # media de los vecinos a k puntos o menos
    for e in (0, 1): c = np.cumsum(np.pad(a, [(k + 1, k) if j == e else (0, 0) for j in range(a.ndim)], 'edge'), e, dtype=np.float64); n = a.shape[e]; a = ((np.take(c, range(2 * k + 1, 2 * k + 1 + n), e) - np.take(c, range(n), e)) / (2 * k + 1)).astype(np.float32)
    return a
def dilata(im, a, n=24):  # el color sigue más allá del borde, para que al reducir no se cuele el fondo
    q = np.asarray(im.convert('RGB')).astype(np.float32); w = (np.asarray(a) > 40).astype(np.float32); s = q * w[..., None]; t = w.copy()
    for k in (2, 6, n): b = caja(s, k); e = caja(t, k); v = (t < .5) & (e > .002); s[v] = b[v] / e[v][:, None]; t[v] = 1
    s[t < .5] = (q * w[..., None]).sum((0, 1)) / max(1, w.sum()); return Image.fromarray(s.clip(0, 255).astype(np.uint8))
COLA = ThreadPoolExecutor(3); espera = []
def guardaIm(im, n, q=86): espera.append(COLA.submit(im.save, f'{SAL}/{n}.webp', quality=q, method=4))
def trozosDe(C):  # a qué trozo suelto de la malla pertenece cada cara
    P = {}
    def raiz(v):
        while P.setdefault(v, v) != v: P[v] = P[P[v]]; v = P[v]
        return v
    for f in C:
        for v, _ in f[1:]: P[raiz(v)] = raiz(f[0][0])
    return [raiz(f[0][0]) for f in C]
naranja = lambda t, u: [1 if c[0] > 180 and c[2] < 90 else 0 for c in t]
def islas(C, zona, minimo=60):  # las manchas pequeñas de una zona dentro de otra (letreros) se van con la de alrededor
    for z in set(zona):
        K = [k for k in range(len(C)) if zona[k] == z]; T = trozosDe([C[k] for k in K]); n = {t: T.count(t) for t in set(T)}
        for k, t in zip(K, T):
            if n[t] < minimo: zona[k] = 0
    return zona
def alarga(R, W, F, uv, C, largo):  # la chaqueta con faldón: del borde de abajo salen seis filas más de tela
    T = trozosDe(C); tam = {t: T.count(t) for t in set(T)}; ch = max(tam, key=tam.get); z = [0 if t == ch else 1 if tam[t] < 400 else 2 for t in T]; P = np.array([W[v] @ V[R[v]] + F[v] for v in range(len(R))]); E = {}
    for f, t in zip(C, T):
        if t == ch:
            for a, b in zip(f, f[1:] + f[:1]): E.setdefault(tuple(sorted((a[0], b[0]))), []).append((a, b))
    borde = [L[0] for L in E.values() if len(L) == 1]; pie = min(P[a[0], 1] for a, _ in borde); borde = [(a, b) for a, b in borde if max(P[a[0], 1], P[b[0], 1]) < pie + .55 and abs(P[a[0], 1] - P[b[0], 1]) < .8 * np.hypot(*(P[a[0]] - P[b[0]])[[0, 2]]) + .02]
    esp = [(P[a, 0], P[a, 1], *uv[b]) for f, t in zip(C, T) if t == ch for a, b in f if P[a, 2] < -.3 and abs(P[a, 0]) < 1.2 and pie + 1.2 < P[a, 1] < pie + 4.2]; q = np.array(esp); MU = np.linalg.lstsq(np.c_[q[:, :2], np.ones(len(q))], q[:, 2:], rcond=None)[0].T; o0 = MU @ np.array([0, pie + 2.7, 1]); MU = MU[:, :2]; print('espalda', len(q), o0, MU.round(3).tolist())
    R, W, F, uv = list(R), list(W), list(F), [tuple(u) for u in uv]; N0 = {}; filas = 6
    def baja(p, k):  # con la tela lisa de la espalda
        if (p, k) in N0: return N0[p, k]
        d = largo * k / filas; w = P[p[0]]; h = np.array([w[0], 0, w[2] - .15]); h /= np.linalg.norm(h) or 1; arr = pie - w[1]; o = h * (.10 * d + .10 * min(1, d)) + np.array([0, arr * min(1, k / 2) - d if k else .06, 0]); R.append(R[p[0]]); W.append(W[p[0]]); F.append(F[p[0]] + o)
        ola = lambda x, m: abs((x + m) % (2 * m) - m); uv.append(tuple(o0 + MU @ np.array([ola(np.arctan2(w[0], w[2]) * 1.9, 1.05) - .5, ola(d, largo / 2) - 1.2]))); N0[p, k] = (len(R) - 1, len(uv) - 1); return N0[p, k]
    for a, b in borde:
        for k in range(filas): C.append([baja(b, k), baja(a, k), baja(a, k + 1), baja(b, k + 1)]); z.append(0)
    print('faldón', len(borde), 'bordes', 'pie', pie); return np.array(R), np.array(W, float), np.array(F, float), uv, C, z
def pieza(n, d, s, tex, zonas=None, quita=None, solo=None, dibuja=True, faldon=0, **info):
    R, W, F, uv, C, esc = leer(d); im = None if tex is None else abrir(f'{d}/{tex}'); zona = None
    if quita or solo:
        B = np.array([D[R[v]].T @ np.abs(W[v]) for v in range(len(R))]); br = np.array([max(((B[v, j], b) for j, b in enumerate(HU)))[1] for v in range(len(R))])
        C = [f for f in C if (not quita or not quita([br[v] for v, _ in f])) and (not solo or solo([br[v] for v, _ in f], np.mean([uv[t] for _, t in f], 0)))]
    if faldon: R, W, F, uv, C, zona = alarga(R, W, F, uv, C, faldon)
    media = {}
    if im is not None:
        a = np.asarray(im); H, Wd = a.shape[:2]; tono = np.array([a[int((1 - np.mean([uv[t][1] for _, t in f]) % 1) * (H - 1)), int(np.mean([uv[t][0] for _, t in f]) % 1 * (Wd - 1))] for f in C])
        if zonas and not faldon: zona = zonas(tono, np.array([np.mean([uv[t] for _, t in f], 0) for f in C]))
        if zonas and info.pop('enteros', False):
            T = trozosDe(C); V2 = {}
            for t, z in zip(T, zona): V2.setdefault(t, []).append(z)
            G2 = {t: 1 if len(L) < 400 else max(set(L), key=L.count) for t, L in V2.items()}; zona = [G2[t] for t in T]  # los trozos menudos son la camisa
        if s == 'ropa' and naranja in (zonas,): zona = islas(C, zona, 700)
        for z in set(zona if zona is not None else [0]): q = tono if zona is None else tono[np.array(zona) == z]; q = q[q[:, 3] > 128] if (q[:, 3] > 128).any() else q; media[int(z)] = lin(q[:, :3]).mean(0).round(4).tolist() if s != 'ropa' else [round(float((lin(q[:, :3].astype(float) @ [.3, .59, .11])).mean()), 4)] * 3
        if s == 'ropa':  # cada tela, a la misma claridad media: así el tinte la lleva a cualquier color
            g = np.asarray(im).astype(float); g[..., :3] = g[..., :3].mean(-1, keepdims=True); G3 = Image.new('F', im.size, 1.); dr = ImageDraw.Draw(G3)
            for f, q in zip(C, zona if zona is not None else [0] * len(C)): dr.polygon([(uv[t][0] % 1 * Wd, (1 - uv[t][1] % 1) * H) for _, t in f], fill=float(min(9, (.2159 / max(.0015, media[int(q)][0])) ** .4545)), outline=float(min(9, (.2159 / max(.0015, media[int(q)][0])) ** .4545)))
            g[..., :3] = 128 + (g[..., :3] * np.asarray(G3)[..., None] - 128) * .85; im = Image.fromarray(g.clip(0, 255).astype(np.uint8), 'RGBA'); media = {k: [.2159] * 3 for k in media}
    v, u, z, i = junta(C, uv, zona); parte(n, R[v], W[v], F[v], lleva(u, s), z, i, esc=esc, media=media, sitio=s, **info); print(n, len(v), 'vértices', len(i) // 3, 'triángulos', media)
    return im
def tela(im, d, ao=None, nm=None, q=1280, limpia=None):
    a = im.getchannel('A'); c = np.asarray(dilata(im, a)).astype(float)
    if limpia: h = round(c.shape[0] * (1 - limpia)); g = c[:h].mean(-1); m = caja(caja(np.maximum(g, np.percentile(g, 60)), 40), 40); k = (g < m * .90).astype(np.float32); k = (caja(k, 5) > .02)[..., None]; c[:h] = np.where(k, m[..., None] * .97, c[:h])
    if ao: c *= (.35 + .65 * np.asarray(abrir(f'{d}/{ao}', 'L').resize(im.size)) / 255.)[..., None]
    if nm: m = np.asarray(abrir(f'{d}/{nm}', 'RGB').resize(im.size, Image.BOX)) / 127.5 - 1; c *= (1 + (m[..., 0] * -.35 + m[..., 1] * .55) * .85).clip(.35, 1.6)[..., None]
    return Image.fromarray(c.clip(0, 255).astype(np.uint8)).convert('L').convert('RGB').resize((q, q), Image.LANCZOS)  # en gris: el color lo pone cada cual
def pelo(im, tam):  # rojo: claridad del mechón, repartida alrededor de su media. verde: dónde hay pelo
    a = im.getchannel('A'); g = np.asarray(dilata(im, a).convert('L')).astype(float); w = np.asarray(a) > 120; m = g[w].mean(); s = max(6, g[w].std()); g = 128 + (g - m) / s * 34; z = np.zeros_like(g); return Image.merge('RGB', [Image.fromarray(x.clip(0, 255).astype(np.uint8)) for x in (g, np.asarray(a).astype(float), z)]).resize(tam, Image.LANCZOS)
S = 'sys/clothes/'; brazoDe = lambda B: sum('arm' in b or b.startswith('hand') for b in B) * 2 > len(B)
# Chaqueta, camisa y vaqueros: cada tela es una zona, para teñirla aparte
def zonas5(t, u): return [2 if c[2] > c[0] * 1.35 and c[2] > 60 else 1 if c[0] > c[1] * 1.35 else 0 for c in t.astype(float)]
def zonas4(t, u): return [2 if v < .60 else 0 for c, (_, v) in zip(t.astype(float), u)]
im = pieza('cazadora', S + 'male_casualsuit05', 'ropa', 'male_casualsuit05_diffuse.png', zonas5, enteros=True); guardaIm(tela(im, S + 'male_casualsuit05', 'male_casualsuit05_ao.png', 'male_casualsuit05_normal.png'), 'ropa_cazadora')
pieza('chaleco', S + 'male_casualsuit05', 'ropa', 'male_casualsuit05_diffuse.png', zonas5, quita=brazoDe, enteros=True, lamina='ropa_cazadora')
im = pieza('camiseta', S + 'male_casualsuit06', 'ropa', 'male_casualsuit06_diffuse.png', zonas4); guardaIm(tela(im, S + 'male_casualsuit06', 'male_casualsuit06_ao.png', 'male_casualsuit06_normal.png', limpia=.60), 'ropa_camiseta')
im = pieza('peto', S + 'male_worksuit01', 'ropa', 'male_worksuit01_diffuse.png', lambda t, u: [1 if min(c[:3]) > 190 else 3 if max(c[:3]) < 60 else 0 for c in t]); guardaIm(tela(im, S + 'male_worksuit01', None, 'male_worksuit01_normal.png'), 'ropa_peto')
def liso(n, d, tex, nm, base, zonas, tam=1280, **k):  # telas lisas: se quedan el relieve y las zonas; los letreros del original, no
    im = pieza(n, d, 'ropa', tex, zonas, **k); r = np.random.default_rng(3); q = np.asarray(abrir(f'{d}/{nm}', 'RGB').resize((tam, tam), Image.LANCZOS)) / 127.5 - 1; q = caja(caja(q.astype(np.float32), 13), 13) * 1.9; c = 128 * (1 + (q[..., 0] * -.35 + q[..., 1] * .55) * .9).clip(.35, 1.6) + r.normal(0, 5, (tam, tam)); guardaIm(Image.fromarray(c.clip(0, 255).astype(np.uint8)).convert('RGB'), 'ropa_' + n); partes[n]['media'] = {str(z): [.2159] * 3 for z in range(4)}

liso('mono', 'suits03/clothes/elvs_racing_fire_suit_male1', 'racesuittex10.png', 'normals1.png', 128, naranja, reduce=.16); liso('monoF', 'suits03/clothes/elvs_racing_fire_suit_female1', 'femaleracetex1.png', 'femnormals1.png', 128, naranja, reduce=.20)
liso('sudadera', 'shirts02/clothes/elvs_hooded_sweat_jacket1', 'hoodietex1.png', 'normalshoodie.png', 128, None, reduce=.40)
pieza('abrigo', S + 'male_casualsuit05', 'ropa', 'male_casualsuit05_diffuse.png', zonas5, faldon=5.2, lamina='ropa_cazadora')
for n, d, t in (('bota', 'shoes03', 'shoes03_diffuse.png'), ('zapatilla', 'shoes05', 'shoes05_diffuse.png')): im = pieza(n, S + d, 'zapato', t, reduce=.6); guardaIm(dilata(im, im.getchannel('A')).resize((512, 512), Image.LANCZOS), 'zapato_' + n)
PEL = {'corto': ('sys/hair/short02', 'short02_diffuse.png'), 'afro': ('sys/hair/afro01', 'afro_diffuse.png'), 'flequillo': ('sys/hair/short03', 'short03_diffuse.png'), 'lado': ('sys/hair/short04', 'short04_diffuse.png'), 'coleta': ('sys/hair/ponytail01', 'ponytail01_diffuse.png'), 'bob': ('sys/hair/bob01', 'bob01_diffuse.png'), 'bob2': ('sys/hair/bob02', 'bob02_diffuse.png'), 'melena': ('sys/hair/long01', 'long01_diffuse.png'),
    'mono': ('hair02/hair/elvs_50s_updo', None), 'trenzas': ('hair02/hair/elvs_braided_rows', 'mh_cornrowstex1.png'), 'cresta': ('hair02/hair/elvs_maxwell_hair', 'maxhairtex6.png'), 'rastas': ('hair01/hair/cortu_shaggy_green_hair', 'shaggy_green_diff.png')}
for n, (d, t) in PEL.items():
    if not t: t = [l.split()[1] for l in open(glob.glob(f'{PK}/{d}/*.mhmat')[0], errors='ignore') if l.startswith('diffuseTexture')][0]
    im = pieza('pelo:' + n, d, 'pelo', t, reduce={'trenzas': .22, 'bob': .6}.get(n, 1)); guardaIm(pelo(im, (768, 768)), 'pelo_' + n)
for n, d, t in (('larga', 'rehmanpolanski_beard_viking', 'BeardViking.png'), ('bigote', 'rehmanpolanski_moustache_viking', 'MoustacheViking.png')): im = pieza('barba:' + n, 'bodyparts05/clothes/' + d, 'barba', t, reduce=.55); guardaIm(pelo(im, (512, 256)), 'barba_' + n)
im = pieza('ojo', 'sys/eyes/low-poly', 'ojo', None); im = pieza('dientes', 'sys/teeth/teeth_base', 'dientes', 'teeth.png', reduce=.21); q = np.asarray(dilata(im, im.getchannel('A'))).astype(float)[..., :3]; gris = ((q.max(-1) - q.min(-1)) < 34)[..., None]; q = np.where(gris, 178 + q.mean(-1, keepdims=True) * .28 * np.array([1, .97, .90]), q * .8); guardaIm(Image.fromarray(q.clip(0, 255).astype(np.uint8)).resize((168, 168), Image.LANCZOS), 'dientes', 92)  # sin huecos negros entre pieza y pieza: de lejos parecían colmillos
O = Image.new('RGB', (168 * 5, 168))
for k, c in enumerate(('brown', 'brownlight', 'green', 'blue', 'grey')): O.paste(abrir(f'sys/eyes/materials/{c}_eye.png', 'RGB').resize((168, 168), Image.LANCZOS), (168 * k, 0))
guardaIm(O, 'ojos', 92)
for n, k in (('fina', '002'), ('media', '001'), ('gruesa', '011')): im = pieza('ceja:' + n, f'sys/eyebrows/eyebrow{k}', 'ceja', f'eyebrow{k}.png'); guardaIm(pelo(im, (168, 168)), 'ceja_' + n, 92)
for n, k in (('corta', '01'), ('larga', '03')): im = pieza('pestana:' + n, f'sys/eyelashes/eyelashes{k}', 'pestana', f'eyelashes{k}.png'); guardaIm(pelo(im, (168, 168)), 'pestana_' + n, 92)

# --- Piel ---------------------------------------------------------------------------------
PIEL = {'ella': 'young_caucasian_female', 'el': 'young_caucasian_male', 'ella2': 'middleage_caucasian_female', 'el2': 'middleage_caucasian_male', 'ella3': 'old_caucasian_female', 'el3': 'old_caucasian_male', 'ella4': 'young_african_female', 'el4': 'young_african_male'}; pieles = {}
for n, d in PIEL.items():
    im = Image.open(glob.glob(f'{PK}/sys/skins/{d}/*diffuse*.png')[0]).convert('RGB'); L = Image.new('RGB', (768, 1880)); W = im.size[0]
    for s, (a, b, x, y) in DE.items(): X, Y, w, h = SITIO[s]; L.paste(im.crop((round(a * W), round(b * W), round(x * W), round(y * W))).resize((w, h), Image.LANCZOS), (X, Y))
    guardaIm(L, 'piel_' + n, 88); q = np.asarray(im); u = [cu[t] for f in piel['cara'] for v, t in f if V[v][2] > .9 and 5.9 < V[v][1] < 7.3 and abs(V[v][0]) < .6]; pieles[n] = lin(np.array([q[int(b * (W - 1)), int(a * (W - 1))] for a, b in u])).mean(0).round(4).tolist()
# Máscaras de la cara: se calculan con la posición de cada punto en la cabeza
mw, mh = 384, 704; P3 = np.full((mh, mw, 3), np.nan); a0, b0, a1, b1 = DE['cara']
for f in piel['cara']:
    for t in range(1, len(f) - 1):
        T3 = [f[0], f[t], f[t + 1]]; q = np.array([[(cu[k][0] - a0) / (a1 - a0) * mw, (cu[k][1] - b0) / (b1 - b0) * mh] for _, k in T3]); p = np.array([V[v] for v, _ in T3]); x0, y0 = np.floor(q.min(0) - 1).astype(int).clip(0); x1, y1 = np.ceil(q.max(0) + 1).astype(int); X, Y = np.meshgrid(np.arange(x0, min(mw, x1 + 1)) + .5, np.arange(y0, min(mh, y1 + 1)) + .5); A = np.array([q[1] - q[0], q[2] - q[0]]).T; de = np.linalg.det(A)
        if abs(de) < 1e-9: continue
        s = np.linalg.inv(A) @ np.stack([X.ravel() - q[0][0], Y.ravel() - q[0][1]]); d = (s[0] > -.08) & (s[1] > -.08) & (s.sum(0) < 1.08); yy, xx = Y.ravel()[d].astype(int), X.ravel()[d].astype(int); P3[yy, xx] = p[0] + s[0][d][:, None] * (p[1] - p[0]) + s[1][d][:, None] * (p[2] - p[0])
ojoI = V[sorted({v for f in GR['joint-l-eye'] for v, _ in f})].mean(0); bo = V[sorted({v for f in GR['joint-mouth'] for v, _ in f})].mean(0); alto = V[:13380, 1].max(); print('ojo', ojoI, 'boca', bo, 'alto', alto)
x, y, z = np.nan_to_num(P3, nan=-99).transpose(2, 0, 1); X = np.abs(x); su = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(((v - a) / (b - a)).clip(0, 1)); gau = lambda v, s: np.exp(-.5 * (v / s) ** 2); rng = np.random.default_rng(5); ey, bz = ojoI[1], bo[1]; delante = su(.3, .8, z)
azul = lambda k: caja(caja(rng.random((mh, mw)).astype(np.float32), max(1, round(k))), max(1, round(k)))
def norma(a): return (a - a.mean()) / a.std()
grano = norma(azul(.7)); lento = norma(azul(9)); frente = ey + .62 - .10 * su(.2, .7, X); lineaP = np.where(z > .35, frente - su(.50, .74, X) * .52 , ey - .15 - su(.35, -.6, z) * .55)
labio = np.asarray(Image.open(MP + '/textures/mpfb_lips.jpg').convert('L')); parp = np.asarray(Image.open(MP + '/textures/mpfb_eyelids.jpg').convert('L'))
def mia(a, k): W = a.shape[0]; q = Image.fromarray(a).crop((round(a0 * W), round(b0 * W), round(a1 * W), round(b1 * W))).resize((mw, mh), Image.LANCZOS).filter(ImageFilter.GaussianBlur(k)); q = np.asarray(q).astype(float) / 255; return q if q.mean() < .5 else 1 - q
barbaZ = su(bz - .02, bz - .26, y - X * .30) * su(-.25, .1, z) * (1 - gau(x, .17) * gau(y - bz + .02, .075)) * su(alto - 2.55, alto - 2.40, y); big = gau(y - (bz + .070), .026) * su(.27, .17, X) * delante; barbaZ = np.maximum(barbaZ, big)
def raya(P, g):  # trazo por puntos (x, y) de la cara
    d = np.full(x.shape, 9.)
    for (a, b), (c, e) in zip(P, P[1:]): vx, vy = c - a, e - b; t = (((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy)).clip(0, 1); d = np.minimum(d, np.hypot(x - a - vx * t, y - b - vy * t))
    return su(g, g * .55, d) * delante
ex = ojoI[0]; MASC = {'labios': mia(labio, 1.2), 'parpado': mia(parp, 2.2), 'cuero': su(lineaP - .03, lineaP + .07, y) * (.90 + .10 * grano.clip(-1.5, 1)), 'barba': barbaZ.clip(0, 1) * (.93 + .07 * grano.clip(-1.5, 1)), 'pecas': (norma(azul(1.5)) > 1.35 + .8 * (X / .8) ** 2) * gau(y - ey + .27, .16) * su(.85, .6, X) * delante * .75,
    'cicatriz': raya([(ex - .04, ey + .42), (ex + .02, ey + .16), (ex + .05, ey - .20), (ex + .10, ey - .42)], .022), 'tizne': (raya([(-.62, ey - .22), (-.46, ey - .36), (-.34, ey - .44)], .10) + raya([(.24, ey + .42), (.46, ey + .36)], .08)).clip(0, 1) * (.6 + .3 * (lento > -.2)) * (.7 + .3 * (grano > -.3)), 'tirita': raya([(-.16, ey - .10), (.16, ey - .10)], .075), 'pintura': raya([(-.80, ey - .30), (-.22, ey - .24)], .062) + raya([(.80, ey - .30), (.22, ey - .24)], .062), 'rubor': gau(X - .52, .17) * gau(y - ey + .34, .14) * delante * .6}
hoja = Image.new('L', (mw * 5, mh * 2))
for k, (n, a) in enumerate(MASC.items()): hoja.paste(Image.fromarray((np.nan_to_num(a).clip(0, 1) * 255).astype(np.uint8)), (k % 5 * mw, k // 5 * mh))
[e.result() for e in espera]; hoja.save(f'{SAL}/mascaras.png')
json.dump({'salida': salida, 'cuerpos': cuerpos, 'partes': partes, 'huesos': HU, 'paso': PASO, 'sitio': SITIO, 'pieles': pieles, 'mascaras': list(MASC), 'gestos': list(GESTOS), 'n': N}, open(SAL + '/gente.json', 'w')); open(SAL + '/gente.crudo', 'wb').write(b''.join(trozos)); print('listo', sum(map(len, trozos)))
