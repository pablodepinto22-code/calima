"""Fabrica los instrumentos de la banda sonora: recursos/musica.bin y musica.json.
Uso: python3 scripts/recursos/musica.py [carpeta]      Necesita numpy.
Todo se sintetiza aquí, sin grabaciones ajenas: cuerda pulsada (timple y guitarra), percusión, bajos, metales, coro y voces de sintetizador.
Las canciones, nota a nota, están en js/temas.js."""
import sys, json, os
import numpy as np
SALIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '../../recursos')
F = 32000; az = np.random.default_rng(25)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
seg = lambda d: np.arange(int(d * F)) / F
def eq(x, f): X = np.fft.rfft(x, len(x) * 2); return np.fft.irfft(X * f(np.fft.rfftfreq(len(x) * 2, 1 / F)))[:len(x)]
baja = lambda c, o=2: (lambda f: 1 / np.sqrt(1 + (f / c) ** (2 * o)))
alta = lambda c, o=2: (lambda f: (f / c) ** o / np.sqrt(1 + (f / c) ** (2 * o)))
banda = lambda c, q: (lambda f: 1 / np.sqrt(1 + (q * (f / c - c / np.maximum(f, 1))) ** 2))
ruido = lambda n: az.normal(0, 1, n)
def sala(x, d=.9, k=.18, tono=3800):                      # un poco de aire alrededor, ya metido en la muestra
    n = int(d * F); im = eq(ruido(n) * np.exp(-seg(d) * 5.5 / d), baja(tono, 1)); im /= np.sqrt((im ** 2).sum()); y = np.concatenate([x, np.zeros(n)]); N = len(y) * 2
    return y + k * np.fft.irfft(np.fft.rfft(y, N) * np.fft.rfft(im, N), N)[:len(y)]

BANCO, INDICE = [], {}
def guarda(nombre, x, pico=.9, nota=None, bucle=None):
    x = np.asarray(x, float); x = x - x.mean() if bucle else x; x = x / np.abs(x).max() * pico
    if not bucle:
        fin = len(x) - np.argmax(np.abs(x[::-1]) > .0022); x = x[:min(len(x), fin + 200)].copy(); k = min(len(x) // 4, int(F * .04)); x[-k:] *= np.linspace(1, 0, k) ** 2; x[:16] *= np.linspace(0, 1, 16)
    INDICE[nombre] = {'a': sum(len(b) for b in BANCO), 'n': len(x), **({'nota': nota} if nota else {}), **({'bucle': bucle} if bucle else {})}; BANCO.append((np.clip(x, -1, 1) * 32767).round().astype('<i2'))

# --- Percusión --------------------------------------------------------------------------------------
def golpe(f0, f1, cae, d, clic=.4, sat=1.6): t = seg(d); f = f1 + (f0 - f1) * np.exp(-t * cae); x = np.sin(2 * np.pi * np.cumsum(f) / F) * np.exp(-t * 5 / d); return np.tanh(x * sat) / np.tanh(sat) + clic * eq(ruido(len(t)), banda(3200, .7)) * np.exp(-t * 420)
guarda('bombo', golpe(190, 48, 34, .42), .95)
guarda('tambor', sala(golpe(150, 74, 20, .55, .25, 1.2) + .30 * eq(ruido(int(.55 * F)), banda(420, 1.2)) * np.exp(-seg(.55) * 26), .5, .20), .9)      # parche ancho, de mano
t = seg(.32); guarda('caja', sala(.75 * np.sin(2 * np.pi * np.cumsum(185 + 90 * np.exp(-t * 60)) / F) * np.exp(-t * 26) + .55 * eq(ruido(len(t)), lambda f: alta(900, 1)(f) * baja(9000, 2)(f)) * (np.exp(-t * 17) + .8 * np.exp(-t * 90)), .5, .16, 6000), .92)
t = seg(.30); x = eq(ruido(len(t)), banda(1500, .8)); e = sum(np.where(t >= q, np.exp(-np.maximum(0, t - q) * k), 0) for q, k in [(0, 260), (.011, 260), (.023, 260), (.034, 26)]); guarda('palma', sala(x * e, .6, .25, 5000), .85)
def plato(d, k, corte): t = seg(d); m = sum(np.sign(np.sin(2 * np.pi * f * t + p)) for f, p in zip([2057, 3041, 3693, 5219, 5417, 8003, 6737], range(7))) / 7; return eq(.6 * m + .75 * ruido(len(t)), alta(corte, 3)) * np.exp(-t * k)
guarda('charles', plato(.09, 62, 7600), .55); guarda('abierto', plato(.42, 9, 6800), .55); guarda('platillo', sala(plato(2.2, 2.1, 3600) + .4 * plato(2.2, 9, 1800), .6, .2, 9000), .8)
t = seg(.09); guarda('maraca', eq(ruido(len(t)), banda(6400, 1.2)) * np.minimum(1, t * 90) * np.exp(-t * 48), .5)
t = seg(.11); guarda('chacara', sala(sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in [(1180, 1, 70), (1730, .8, 85), (2960, .5, 120)]) + .5 * eq(ruido(len(t)), banda(2300, 1)) * np.exp(-t * 300), .35, .22, 5000), .8)   # chácaras: castañuelas grandes de madera
guarda('tom', sala(golpe(210, 96, 16, .5, .2, 1.3), .4, .15), .9)
t = seg(3.0); s = np.zeros(len(t)); paso = 1500
for i in range(0, len(t) - 3000, paso): u = i / len(t); s[i:i + 3000] += eq(ruido(3000), banda(500 + 6500 * u * u, 1.1)) * np.hanning(3000)
guarda('subida', s * (t / 3) ** 1.7, .6)
t = seg(2.4); guarda('impacto', sala(golpe(120, 32, 9, 2.4, .5, 2.2) + .5 * plato(2.4, 3.4, 2200), 1.4, .3, 2600), .95)

# --- Cuerda pulsada: una onda que da vueltas por la cuerda y se va apagando ----------------------------
def cuerda(m, d, brillo, vida, pua=.13, dura=1.):
    f = hz(m); N = F / f; n = int(d * F); D = (1 - brillo) / 2; L = int(N - D); fr = N - D - L; r = eq(ruido(L * 2), baja(min(12000, 2600 + 9000 * dura), 1))[:L + 2]; k = max(1, int(pua * L)); r = r - np.roll(r, k)
    b = np.zeros(n + L + 2); b[:L + 2] = r; g = .5 ** (1 / (f * vida)); a1, a2 = (1 + brillo) / 2 * g, (1 - brillo) / 2 * g
    for i in range(L + 2, n + L + 2): x0 = b[i - L] * (1 - fr) + b[i - L - 1] * fr; x1 = b[i - L - 1] * (1 - fr) + b[i - L - 2] * fr; b[i] = a1 * x0 + a2 * x1
    return b[L + 2:]
caja_t = lambda f: 1 + 1.6 * np.exp(-((f - 480) / 160) ** 2) + 1.1 * np.exp(-((f - 1150) / 300) ** 2)     # cuerpo pequeño de madera
for m in (57, 62, 67, 72, 77, 82): guarda(f'timple{m}', sala(eq(cuerda(m, 1.3, .55, .16 + .10 * (82 - m) / 25, .16), lambda f: caja_t(f) * alta(150, 2)(f)), .45, .13), .8, m)
def electrica(m, d, corta):
    x = sum(cuerda(m + i, d, .35, .10 if corta else 1.4, .21, .7) * a for i, a in ((0, 1), (7, .8), (12, .55))); x /= np.abs(x[:F // 10]).max(); t = seg(d); x *= np.exp(-t * (15 if corta else 1.0))
    y = np.tanh(eq(x, alta(110, 1)) * (7 if corta else 13)); y = eq(y, lambda f: alta(75, 2)(f) * baja(3300, 3)(f) * (1 + .8 * np.exp(-((f - 1500) / 600) ** 2) - .35 * np.exp(-((f - 480) / 200) ** 2))); return y * (np.exp(-t * 9) if corta else np.exp(-t * .9))
for m in (38, 43, 48): guarda(f'muda{m}', electrica(m, .28, True), .8, m); guarda(f'guitarra{m}', sala(electrica(m, 1.7, False), .4, .08), .72, m)

# --- Bajos, metales, punteo: armónicos que se apagan antes cuanto más agudos -------------------------------
def suma(m, d, arm, cae, fase=lambda k: 0, desv=(0,), tope=9000): f = hz(m); t = seg(d); return sum(arm(k) * np.sin(2 * np.pi * f * k * 2 ** (c / 1200) * t + fase(k) + j) * np.exp(-t * cae(k)) for j, c in enumerate(desv) for k in range(1, int(min(tope, F / 2.2) / f) + 1))
for m in (28, 34, 40, 46):
    d = .95; t = seg(d); x = suma(m, d, lambda k: 1 / k * (1.2 if k % 2 else .7), lambda k: 1.6 + .62 * k, tope=3800) + .9 * np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 1.8); guarda(f'bajo{m}', np.tanh(x * 1.5) * np.minimum(1, t * 400), .85, m)
    x = suma(m, d, lambda k: 1 / k ** .9, lambda k: .9 + .10 * k, desv=(-13, 0, 14), tope=5200); guarda(f'rudo{m}', eq(np.tanh(x * 1.7), lambda f: baja(2700, 2)(f) * (1 + .9 * np.exp(-((f - 700) / 260) ** 2))) * np.minimum(1, t * 300) * np.exp(-t * 1.1), .8, m)
for m in (55, 62, 69, 76): d = .7; guarda(f'punteo{m}', sala(suma(m, d, lambda k: 1 / k, lambda k: 5 + 1.5 * k, desv=(-5, 6)) * np.minimum(1, seg(d) * 700), .5, .18), .72, m)
for m in (50, 57, 64): d = .55; t = seg(d); guarda(f'metal{m}', sala(suma(m, d, lambda k: k ** -.75 * np.exp(-k * hz(m) / 5200), lambda k: .4 + 14 * abs(k * hz(m) / 5200 - .2), desv=(-9, 0, 8)) * np.minimum(1, t * 90) * np.exp(-t * 5), .5, .2), .8, m)

# --- Sonidos que se mantienen: el final empalma con el principio -------------------------------------------
def manto(m, d, arm, voces, vib=0.):
    n = int(d * F); t = np.arange(n) / F; y = np.zeros(n)
    for c, p in voces:
        f = round(hz(m) * 2 ** (c / 1200) * d) / d                                              # vueltas enteras: no hay salto al repetir
        for k in range(1, int(9000 / f) + 1): y += arm(k, k * f) * np.sin(2 * np.pi * f * k * t + p * k + vib * k * np.sin(2 * np.pi * round(5.2 * d) / d * t))
    return y
VOCAL = lambda f: .10 + np.exp(-((f - 620) / 190) ** 2) + .55 * np.exp(-((f - 1080) / 220) ** 2) + .16 * np.exp(-((f - 2600) / 420) ** 2)
for m in (48, 55, 62, 69): V = [(c, p) for c, p in zip((-11, -6, 0, 5, 12), (0, 2.1, 4, 1.2, 5.1))]; guarda(f'coro{m}', manto(m, 2.4, lambda k, f: k ** -.7 * VOCAL(f), V, .05), .6, m, True); guarda(f'manto{m}', manto(m, 2.4, lambda k, f: 1 / k / (1 + (f / 1500) ** 2), V), .6, m, True)
for m in (60, 67, 74, 81): guarda(f'guia{m}', manto(m, 1.2, lambda k, f: (1 / k if k % 2 else .55 / k) / (1 + (f / 4200) ** 2), [(-6, 0), (6, 1)], .10), .6, m, True)
os.makedirs(SALIDA, exist_ok=True); np.concatenate(BANCO).tofile(os.path.join(SALIDA, 'musica.bin')); json.dump({'f': F, 'pistas': INDICE}, open(os.path.join(SALIDA, 'musica.json'), 'w'), separators=(',', ':')); print(len(INDICE), 'instrumentos,', round(sum(len(b) for b in BANCO) * 2 / 1e6, 2), 'MB')
