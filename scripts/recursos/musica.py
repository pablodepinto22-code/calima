"""Fabrica los instrumentos de la banda sonora: recursos/musica.bin y musica.json.
Uso: python3 scripts/recursos/musica.py [carpeta]      Necesita numpy.
Todo se sintetiza aquí, sin grabaciones ajenas: percusión electrónica/rock, bajos analógicos y Reese, guitarras distorsionadas, arpegios synthwave, metales cinematográficos y mantos nocturnos.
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
def sala(x, d=.65, k=.14, tono=3200):                      # reverberación corta de club/garaje nocturno
    n = int(d * F); im = eq(ruido(n) * np.exp(-seg(d) * 6.5 / d), baja(tono, 1)); im /= np.sqrt((im ** 2).sum()); y = np.concatenate([x, np.zeros(n)]); N = len(y) * 2
    return y + k * np.fft.irfft(np.fft.rfft(y, N) * np.fft.rfft(im, N), N)[:len(y)]

BANCO, INDICE = [], {}
def guarda(nombre, x, pico=.9, nota=None, bucle=None):
    x = np.asarray(x, float); x = x - x.mean() if bucle else x; x = x / np.abs(x).max() * pico
    if not bucle:
        fin = len(x) - np.argmax(np.abs(x[::-1]) > .0022); x = x[:min(len(x), fin + 200)].copy(); k = min(len(x) // 4, int(F * .03)); x[-k:] *= np.linspace(1, 0, k) ** 2; x[:12] *= np.linspace(0, 1, 12)
    INDICE[nombre] = {'a': sum(len(b) for b in BANCO), 'n': len(x), **({'nota': nota} if nota else {}), **({'bucle': bucle} if bucle else {})}; BANCO.append((np.clip(x, -1, 1) * 32767).round().astype('<i2'))

# --- Percusión moderna (synthwave / industrial / DnB) -----------------------------------------------
def golpe(f0, f1, cae, d, clic=.35, sat=2.1):
    t = seg(d); f = f1 + (f0 - f1) * np.exp(-t * cae)
    x = np.sin(2 * np.pi * np.cumsum(f) / F) * np.exp(-t * 5.8 / d)
    return np.tanh(x * sat) / np.tanh(sat) + clic * eq(ruido(len(t)), banda(2800, .8)) * np.exp(-t * 520)

guarda('bombo', golpe(175, 42, 42, .38, .32, 2.3), .96)
guarda('tambor', sala(golpe(135, 58, 22, .42, .22, 1.5), .35, .12), .88)
t = seg(.28)
guarda('caja', sala(.72 * np.sin(2 * np.pi * np.cumsum(210 + 115 * np.exp(-t * 75)) / F) * np.exp(-t * 28) + .68 * eq(ruido(len(t)), lambda f: alta(1150, 1)(f) * baja(7800, 2)(f)) * (np.exp(-t * 19) + .85 * np.exp(-t * 95)), .38, .16, 5200), .94)
t = seg(.24); x = eq(ruido(len(t)), banda(1650, .75)); e = sum(np.where(t >= q, np.exp(-np.maximum(0, t - q) * k), 0) for q, k in [(0, 290), (.009, 290), (.019, 290), (.029, 28)])
guarda('palma', sala(x * e, .40, .18, 4600), .84)
def plato(d, k, corte):
    t = seg(d); m = sum(np.sign(np.sin(2 * np.pi * f * t + p)) for f, p in zip([2411, 3583, 4271, 5659, 6311, 7919], range(6))) / 6
    return eq(.45 * m + .85 * ruido(len(t)), alta(corte, 3)) * np.exp(-t * k)
guarda('charles', plato(.07, 78, 8200), .52)
guarda('abierto', plato(.36, 11, 7200), .54)
guarda('platillo', sala(plato(2.0, 2.3, 4000) + .35 * plato(2.0, 9, 2200), .55, .18, 8500), .78)
t = seg(.08); guarda('maraca', eq(ruido(len(t)), alta(6800, 2)) * np.minimum(1, t * 110) * np.exp(-t * 58), .44)
# Rimshot electrónico seco (sustituye a las antiguas chácaras)
t = seg(.09); guarda('chacara', sala(.75 * np.sin(2 * np.pi * (860 * np.exp(-t * 28)) * t) * np.exp(-t * 70) + .55 * eq(ruido(len(t)), banda(2600, 1.4)) * np.exp(-t * 160), .25, .14, 4800), .78)
guarda('tom', sala(golpe(195, 80, 18, .42, .18, 1.5), .35, .14), .88)
t = seg(2.8); s = np.zeros(len(t)); paso = 1400
for i in range(0, len(t) - 2800, paso): u = i / len(t); s[i:i + 2800] += eq(ruido(2800), banda(350 + 5800 * u * u, 1.2)) * np.hanning(2800)
guarda('subida', s * (t / 2.8) ** 1.7, .58)
t = seg(2.2); guarda('impacto', sala(golpe(115, 30, 10, 2.2, .45, 2.4) + .45 * plato(2.2, 3.8, 2400), 1.2, .24, 2400), .95)

# --- Guitarras eléctricas con distorsión moderna (rock / industrial) --------------------------------
def cuerda(m, d, brillo, vida, pua=.15, dura=1.):
    f = hz(m); N = F / f; n = int(d * F); D = (1 - brillo) / 2; L = int(N - D); fr = N - D - L
    r = eq(ruido(L * 2), baja(min(10000, 2200 + 7500 * dura), 1))[:L + 2]; k = max(1, int(pua * L)); r = r - np.roll(r, k)
    b = np.zeros(n + L + 2); b[:L + 2] = r; g = .5 ** (1 / (f * vida)); a1, a2 = (1 + brillo) / 2 * g, (1 - brillo) / 2 * g
    for i in range(L + 2, n + L + 2): x0 = b[i - L] * (1 - fr) + b[i - L - 1] * fr; x1 = b[i - L - 1] * (1 - fr) + b[i - L - 2] * fr; b[i] = a1 * x0 + a2 * x1
    return b[L + 2:]

def electrica(m, d, corta):
    x = sum(cuerda(m + i, d, .38, .11 if corta else 1.5, .20, .8) * a for i, a in ((0, 1.0), (7, .82), (12, .52)))
    x /= max(1e-6, np.abs(x[:F // 10]).max()); t = seg(d); x *= np.exp(-t * (14 if corta else .95))
    y = np.tanh(eq(x, alta(95, 1)) * (8.5 if corta else 14.5))
    y = eq(y, lambda f: alta(75, 2)(f) * baja(3400, 3)(f) * (1 + .75 * np.exp(-((f - 1450) / 580) ** 2) - .30 * np.exp(-((f - 420) / 180) ** 2)))
    return y * (np.exp(-t * 8.5) if corta else np.exp(-t * .9))

for m in (38, 43, 48):
    guarda(f'muda{m}', electrica(m, .26, True), .84, m)
    guarda(f'guitarra{m}', sala(electrica(m, 1.65, False), .35, .09, 3000), .76, m)

# --- Sintetizadores analógicos: bajos Reese/sub, plucks oscuros y metales nocturnos -----------------
def suma(m, d, arm, cae, fase=lambda k: 0, desv=(0,), tope=7500):
    f = hz(m); t = seg(d)
    return sum(arm(k) * np.sin(2 * np.pi * f * k * 2 ** (c / 1200) * t + fase(k) + j * 1.1) * np.exp(-t * cae(k)) for j, c in enumerate(desv) for k in range(1, int(min(tope, F / 2.2) / f) + 1))

# timple -> pluck sintético oscuro y cálido (cero sonido folclórico agudo)
for m in (57, 62, 67, 72, 77, 82):
    d = .55; t = seg(d)
    x = suma(m, d, lambda k: (1 / k ** 1.15) * (1.1 if k % 2 else .65), lambda k: 6.5 + 2.4 * k, desv=(-7, 7), tope=4200)
    guarda(f'timple{m}', sala(eq(x * np.minimum(1, t * 500), baja(2800, 2)), .38, .14, 2800), .72, m)

# bajos: sub analógico gordo (bajo) y Reese / electro mordiente (rudo)
for m in (28, 34, 40, 46):
    d = .95; t = seg(d)
    x = suma(m, d, lambda k: (1 / k ** 1.05) * (1.15 if k <= 4 else .65), lambda k: 1.4 + .55 * k, desv=(-8, 8), tope=2400) + 1.15 * np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 1.3)
    guarda(f'bajo{m}', eq(np.tanh(x * 1.7), baja(1600, 2)) * np.minimum(1, t * 380), .90, m)
    x = suma(m, d, lambda k: 1 / k ** .88, lambda k: .85 + .14 * k, desv=(-15, -4, 5, 16), tope=4600) + .75 * np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 1.1)
    guarda(f'rudo{m}', eq(np.tanh(x * 2.1), lambda f: baja(2600, 2)(f) * (1 + .85 * np.exp(-((f - 620) / 240) ** 2))) * np.minimum(1, t * 320) * np.exp(-t * 1.0), .88, m)

# punteo: arpegio synthwave analógico con barrido rápido de filtro
for m in (55, 62, 69, 76):
    d = .55; t = seg(d)
    x = suma(m, d, lambda k: 1 / k ** .95, lambda k: 5.5 + 2.1 * k, desv=(-8, 0, 8), tope=5600)
    guarda(f'punteo{m}', sala(eq(x * np.minimum(1, t * 650), baja(3800, 2)), .42, .16, 3600), .76, m)

# metal: golpe de metal/brass oscuro cinematográfico
for m in (50, 57, 64):
    d = .60; t = seg(d)
    x = suma(m, d, lambda k: k ** -.78 * np.exp(-k * hz(m) / 4200), lambda k: .5 + 12 * abs(k * hz(m) / 4200 - .22), desv=(-12, -3, 4, 12), tope=5800)
    guarda(f'metal{m}', sala(eq(np.tanh(x * 1.35) * np.minimum(1, t * 70) * np.exp(-t * 4.2), baja(3600, 2)), .45, .18, 3400), .84, m)

# --- Mantos y lead synthwave (bucles limpios sin salto) ---------------------------------------------
def manto(m, d, arm, voces, vib=0.):
    n = int(d * F); t = np.arange(n) / F; y = np.zeros(n)
    for c, p in voces:
        f = round(hz(m) * 2 ** (c / 1200) * d) / d
        for k in range(1, int(7200 / f) + 1): y += arm(k, k * f) * np.sin(2 * np.pi * f * k * t + p * k + vib * k * np.sin(2 * np.pi * round(4.5 * d) / d * t))
    return y

for m in (48, 55, 62, 69):
    V = [(c, p) for c, p in zip((-14, -6, 0, 6, 14), (0, 1.9, 3.7, 1.1, 5.0))]
    # coro -> manto oscuro de cuerdas/sintetizador cinematográfico
    guarda(f'coro{m}', manto(m, 2.4, lambda k, f: (1 / k ** .92) / (1 + (f / 1650) ** 2.4), V, .03), .64, m, True)
    # manto -> pad analógico nocturno cálido
    guarda(f'manto{m}', manto(m, 2.4, lambda k, f: (1 / k ** 1.08) / (1 + (f / 1200) ** 2.4), V), .64, m, True)

# guia -> lead supersaw oscuro y suave (sin sonido chillón de flauta/chiptune)
for m in (60, 67, 74, 81):
    V = [(-11, 0), (-3, 1.4), (4, 2.8), (11, .7)]
    guarda(f'guia{m}', manto(m, 1.2, lambda k, f: (1 / k ** .92) / (1 + (f / 2600) ** 2.2), V, .05), .62, m, True)

os.makedirs(SALIDA, exist_ok=True); np.concatenate(BANCO).tofile(os.path.join(SALIDA, 'musica.bin')); json.dump({'f': F, 'pistas': INDICE}, open(os.path.join(SALIDA, 'musica.json'), 'w'), separators=(',', ':')); print(len(INDICE), 'instrumentos,', round(sum(len(b) for b in BANCO) * 2 / 1e6, 2), 'MB')
