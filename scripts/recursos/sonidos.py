"""Prepara recursos/sonidos.bin y sonidos.json a partir de grabaciones CC0 (ver CREDITOS.md).
Uso: python3 -I sonidos.py carpeta_con_las_grabaciones carpeta_de_salida      Necesita numpy y ffmpeg.
Motores: el tren de explosiones se calcula para cada coche y régimen y se filtra con el timbre medido en un motor grabado.
Golpes y roturas: capas de grabaciones. Todo queda en PCM de 16 bits, un solo archivo, sin nada que descomprimir."""
import sys, json, subprocess, os
import numpy as np
ORIGEN, SALIDA = sys.argv[1], sys.argv[2]   # con un tercer argumento se hacen solo los motores, para probar
SM, SF = 24000, 32000                      # frecuencia de motores y de efectos
az = np.random.default_rng(2011)

def lee(ruta, sr=SF):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ORIGEN, ruta), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)

def eq(x, sr, f):
    X = np.fft.rfft(x); return np.fft.irfft(X * f(np.fft.rfftfreq(len(x), 1 / sr)), len(x))
baja = lambda c, o=2: (lambda f: 1 / np.sqrt(1 + (f / c) ** (2 * o)))
alta = lambda c, o=2: (lambda f: (f / c) ** o / np.sqrt(1 + (f / c) ** (2 * o)))
banda = lambda c, q: (lambda f: 1 / np.sqrt(1 + (q * (f / c - c / np.maximum(f, 1))) ** 2))

# --- Timbre del motor grabado: envolvente del espectro, sin sus armónicos --------------------------
def timbre():
    f = np.linspace(0, SM / 2, 2049); suma = 0
    for k in ('1_0', '2_0', '3_0', '4_0', '5_0'):
        x = np.tile(lee(f'crudo/loop_{k}.wav', SM), 4); m = np.abs(np.fft.rfft(x * np.hanning(len(x)))); g = np.fft.rfftfreq(len(x), 1 / SM)
        suma = suma + np.array([np.log(np.sqrt(np.mean(m[(g > v * .82 - 25) & (g < v * 1.22 + 25)] ** 2)) + 1e-9) for v in f])
    e = np.exp(suma / 5); e /= e[(f > 60) & (f < 400)].mean(); return f, e
FT, ET = timbre()

# cil: cilindros. ang: ángulo de cada explosión (720 = un ciclo). banco: tubo por el que sale. tubos: metros. dureza: cuánto rompe a tope
V8 = dict(ang=[0, 90, 180, 270, 360, 450, 540, 630], banco=[0, 1, 1, 0, 1, 0, 0, 1]); V8P = dict(ang=[k * 90 for k in range(8)], banco=[k % 2 for k in range(8)])
L4 = dict(ang=[0, 180, 360, 540], banco=[0] * 4); B4 = dict(ang=[0, 180, 360, 540], banco=[0, 1, 1, 0]); V6 = dict(ang=[k * 120 for k in range(6)], banco=[k % 2 for k in range(6)]); L5 = dict(ang=[k * 144 for k in range(5)], banco=[0] * 5)
COCHES = {
    'guirre': dict(V6, tubos=(1.55, 1.72), dureza=.62, admision=.55, silbo=.05, tono=1.0), 'perenquen': dict(B4, tubos=(1.35, 2.05), dureza=.80, admision=.42, silbo=.14, tono=.92),
    'malpais': dict(V8, tubos=(2.35, 2.62), dureza=.66, admision=.40, silbo=.0, tono=.72), 'cernicalo': dict(L4, tubos=(1.18, 1.18), dureza=.86, admision=.60, silbo=.06, tono=1.18),
    'tabaiba': dict(L5, tubos=(1.62, 1.62), dureza=.74, admision=.50, silbo=.12, tono=.95), 'alisio': dict(V8P, tubos=(1.05, 1.16), dureza=.92, admision=.72, silbo=.03, tono=1.28),
    'jameo': dict(V6, tubos=(1.28, 1.36), dureza=.78, admision=.66, silbo=.04, tono=1.12), 'mencey': dict(V8, tubos=(1.95, 2.10), dureza=.52, admision=.38, silbo=.05, tono=.84),
}
RPM = [1200, 2600, 4400, 6800]

def motor(K, rpm, gas, r):
    ciclo = 120 / rpm; nc = max(8, int(round(1.35 / ciclo))); n = int(round(nc * ciclo * SM)); bancos = [np.zeros(n), np.zeros(n)]; lento = (1200 / rpm) ** .5; salta = rpm / 120 * len(K['ang']); t = np.arange(n) / SM; por = nc * ciclo
    nivel = [1 + .10 * np.sin(k * 2.4 + 1) for k in range(len(K['ang']))]                         # ningún cilindro empuja igual que otro
    for c in range(nc):
        for k, a in enumerate(K['ang']):
            t0 = (c + a / 720) * ciclo + r.normal(0, (.0011 if gas else .0024) * lento) * ciclo; f = nivel[k] * (1 + r.normal(0, (.04 if gas else .13) * lento)); f *= 1 if gas or r.random() > .07 * lento else r.choice([.3, 1.7])
            an = ciclo * (.017 if gas else .026) + .00016; u = (t - t0) % por; bancos[K['banco'][k]] += f * ((u / an) * np.exp(1 - u / an) - .52 * (u / (an * 2.6)) * np.exp(1 - u / (an * 2.6)))
    x = np.zeros(n); fr = np.fft.rfftfreq(n, 1 / SM)
    for b, L in zip(bancos, K['tubos']):                                                          # cada tubo devuelve la onda invertida y más sorda
        X = np.fft.rfft(b); ida = np.exp(-2j * np.pi * fr * (2 * L / 460)); x += np.fft.irfft(X / (1 + (.62 if gas else .5) * ida * baja(1500, 1)(fr)), n)
    x -= x.mean(); x /= np.sqrt((x ** 2).mean()); golpeo = np.abs(eq(x, SM, baja(240, 1))); golpeo /= golpeo.mean()
    tim = lambda f: np.interp(f / K['tono'], FT, ET) ** .55 * (1 + (f / 420) ** 1.35 * (1.0 if gas else .42)) / (1 + (f / (5200 if gas else 2300)) ** 3) * alta(min(170, salta * .62), 2)(f)
    y = eq(x, SM, tim); y /= np.sqrt((y ** 2).mean()); y = np.tanh(y * (.7 + 1.5 * K['dureza'] * (1 if gas else .35)) + .18) - np.tanh(.18); y /= np.sqrt((y ** 2).mean())
    aire = eq(r.normal(0, 1, n) * (.35 + .65 * golpeo), SM, lambda f: banda(620 + rpm * .19, .9)(f) + .4 * banda(2900, .8)(f)); aire /= np.sqrt((aire ** 2).mean()); y += aire * K['admision'] * (.20 + .30 * rpm / 7000) * (1 if gas else .30)
    orden = round(por * rpm / 60 * 7.0); y += .035 * np.sin(2 * np.pi * orden * t / por) * (rpm / 6800) + K['silbo'] * .3 * np.sin(2 * np.pi * round(por * rpm / 60 * 21) * t / por) * (1 if gas else .3)
    y = eq(y, SM, lambda f: alta(48, 2)(f) * baja(9000, 3)(f)); return y / np.sqrt((y ** 2).mean())

BANCO, INDICE = [], {}
def guarda(nombre, x, sr, bucle=False, rms=None, pico=None):
    x = np.asarray(x, float)
    if rms: x = x * rms / np.sqrt((x ** 2).mean())
    if pico: x = x * pico / np.abs(x).max()
    m = np.abs(x).max()
    if m > .98: x = np.tanh(x / m * 1.4) / np.tanh(1.4) * .98
    if not bucle: k = min(len(x) // 4, int(sr * .03)); x[-k:] *= np.linspace(1, 0, k) ** 2; x[:24] *= np.linspace(0, 1, 24)
    INDICE[nombre] = [sum(len(b) for b in BANCO), len(x), sr]; BANCO.append((np.clip(x, -1, 1) * 32767).round().astype('<i2'))

for id, K in COCHES.items():
    for rpm in RPM:
        for gas in (1, 0):
            r = np.random.default_rng(rpm + gas * 7 + sum(map(ord, id))); guarda(f'{id}_{rpm}_{"si" if gas else "no"}', motor(K, rpm, gas, r), SM, True, rms=.21)

def escribe(): os.makedirs(SALIDA, exist_ok=True); np.concatenate(BANCO).tofile(os.path.join(SALIDA, 'sonidos.bin')); json.dump({'rpm': RPM, 'pistas': INDICE}, open(os.path.join(SALIDA, 'sonidos.json'), 'w'), separators=(',', ':'))
if len(sys.argv) > 3: escribe(); sys.exit()

# --- Golpes: cuerpo grave, chapa, cristal y restos -----------------------------------------------
R = 'ext/sfx_breaking_and_falling/bfh1_'
def cambia(x, k): i = np.arange(0, len(x) - 1, k); return np.interp(i, np.arange(len(x)), x)      # k < 1: más grave y largo
def ataque(x): b = np.abs(x); i = np.argmax(b > b.max() * .12); return x[max(0, i - 60):]
def pon(n, *capas):
    y = np.zeros(int(n * SF))
    for ruta, t, g, k in capas:
        x = ataque(lee(ruta) if isinstance(ruta, str) else ruta); x = cambia(x / np.abs(x).max(), k); a = int(t * SF); m = min(len(x), len(y) - a); y[a:a + m] += x[:m] * g
    return y
def denso(n, *capas): x = eq(pon(n, *capas), SF, lambda f: (1 + 1.6 * f / (f + 700)) * alta(45, 1)(f)); return np.tanh(x / np.abs(x).max() * 2.6)   # más cuerpo en los medios: el altavoz de un móvil no da graves
def grave(f0, f1, d): t = np.arange(int(d * SF)) / SF; f = f1 + (f0 - f1) * np.exp(-t * 16); return np.sin(2 * np.pi * np.cumsum(f) / SF) * np.exp(-t * 4.2 / d) * np.minimum(1, t * 500)
metal = lambda k: f'{R}metal_hit_0{k}.ogg'; cae = lambda k: f'{R}metal_falling_0{k}.ogg'; duro = lambda k: f'{R}hit_{k:02d}.ogg'
for v, (a, b, c) in enumerate([(2, 7, 3), (4, 2, 5), (5, 6, 3)]):
    guarda(f'roce{v}', pon(.45, (metal(a), 0, .7, .9), (duro([12, 8, 1][v]), 0, .5, .8), (grave(120, 60, .16), 0, .45, 1)), SF, pico=.8)
    guarda(f'golpe{v}', denso(.95, (grave(125, 52, .26), 0, .55, 1), (duro(b), 0, .7, .85), (metal(a), .004, 1, .72), (cae(c), .02, .55, .78), ('crudo/bong1.wav', .006, .22, .55 + v * .06), (f'{R}misc_0{v + 1}.ogg', .10, .28, .9)), SF, pico=.95)
    guarda(f'choque{v}', denso(1.9, (grave(110, 40, .42), 0, .60, 1), (duro(7), 0, .7, .75), (metal(b if b < 7 else 4), .002, 1, .60), (cae(2), .012, 1.1, .68 + v * .06), ('crudo/qubodup-crash.ogg', .01, .7, .7), ('crudo/bong1.wav', .01, .4, .42 + v * .05), (f'{R}glass_breaking_0{[1, 4, 6][v]}.ogg', .05, .50, .85), ('crudo/glass_breaking.wav', .07, .30, .8), (cae(1), .35, .34, .8), (f'{R}glass_falling_02.ogg', .42, .22, .9), (f'{R}falling_0{4 + v}.ogg', .30, .30, .8)), SF, pico=.97)
guarda('aterriza', pon(.6, (grave(80, 38, .30), 0, 1, 1), (duro(2), 0, .8, .7), (metal(5), .012, .45, .7), ('ext/car_sound_effects_pack/Car_Trunk_Open.ogg' if os.path.exists(os.path.join(ORIGEN, 'ext/car_sound_effects_pack/Car_Trunk_Open.ogg')) else duro(3), .03, .3, .7)), SF, pico=.9)
ROMPE = {
    'madera': [('wood_breaking_01', 'wood_hit_02', 'wood_falling_01'), ('wood_breaking_03', 'wood_hit_01', 'wood_falling_02'), ('wood_breaking_04', 'wood_hit_03', 'wood_falling_01')], 'metal': [('metal_falling_02', 'metal_hit_02', 'metal_falling_01'), ('metal_falling_05', 'metal_hit_04', 'metal_falling_03'), ('metal_falling_04', 'metal_hit_05', 'metal_falling_01')],
    'goma': [('hit_02', 'wood_hit_02', 'hit_03'), ('hit_07', 'wood_hit_02', 'hit_05')], 'tela': [('misc_01', 'hit_03', 'misc_06'), ('misc_06', 'hit_05', 'misc_01')], 'paja': [('breaking_02', 'hit_02', 'misc_01'), ('breaking_03', 'hit_02', 'misc_06')],
    'piedra': [('rock_breaking_01', 'rock_falling_02', 'rock_falling_01'), ('rock_breaking_03', 'hit_06', 'rock_falling_09'), ('rock_breaking_02', 'rock_falling_02', 'rock_falling_03')], 'fruta': [('misc_03', 'hit_02', 'rock_falling_02'), ('misc_05', 'hit_02', 'misc_03')], 'cristal': [('glass_breaking_01', 'glass_hit_01', 'glass_falling_02'), ('glass_breaking_03', 'glass_hit_02', 'glass_falling_04')],
}
for clase, L in ROMPE.items():
    for v, (a, b, c) in enumerate(L): guarda(f'{clase}{v}', pon(1.05, (f'{R}{a}.ogg', 0, .9, .92), (f'{R}{b}.ogg', 0, .7, .8), (f'{R}{c}.ogg', .16, .38, 1)), SF, pico=.88)
guarda('derrumbe', pon(3.6, (grave(70, 28, 1.6), .1, .9, 1), *[(f'{R}{a}.ogg', t, g, k) for a, t, g, k in [('metal_falling_01', 0, .6, .5), ('wood_breaking_03', .12, .6, .6), ('metal_falling_02', .35, .9, .45), ('hit_07', .55, 1, .5), ('falling_04', .7, .8, .6), ('rock_falling_01', .95, .7, .6), ('metal_hit_02', 1.05, 1, .45), ('wood_falling_02', 1.3, .6, .7), ('metal_falling_02', 1.5, .8, .6), ('falling_05', 1.8, .6, .7), ('metal_falling_01', 2.1, .5, .7), ('glass_falling_02', 2.3, .3, .8), ('rock_falling_03', 2.6, .4, .8)]]), SF, pico=.95)

# --- Goma, roce contra el muro, grava, aire y petardeos ---------------------------------------------
def goma(tono, r):                                                                                 # la goma se agarra y se suelta: tono que tiembla, con aspereza
    n = SF * 2; t = np.arange(n) / SF; lento = eq(r.normal(0, 1, n), SF, lambda f: np.exp(-(f / 9) ** 2)); lento /= np.abs(lento).max(); fino = eq(r.normal(0, 1, n), SF, lambda f: np.exp(-(f / 70) ** 2)); fino /= np.abs(fino).max()
    d = tono * (1 + .035 * lento + .018 * fino); fase = np.cumsum(d) / SF; fase *= round(fase[-1]) / fase[-1]; y = sum(a * np.sin(2 * np.pi * k * fase + p) for k, a, p in [(1, 1, 0), (2, .46, 1), (3, .20, 2), (4, .10, .4)]) * (.72 + .28 * lento) * (.7 + .3 * np.abs(fino))
    s = eq(r.normal(0, 1, n), SF, banda(tono * 1.5, 1.4)); return y + s / np.sqrt((s ** 2).mean()) * .62
guarda('chirrido0', goma(760, az), SF, True, rms=.18); guarda('chirrido1', goma(1090, az), SF, True, rms=.18)
n = SF * 2; roce = np.zeros(n)
for _ in range(260): x = lee(metal(int(az.integers(1, 7)))) if _ < 6 else x; x = ataque(x); g = cambia(x / np.abs(x).max(), az.uniform(.6, 1.5))[:int(az.uniform(.02, .10) * SF)]; g = g * np.hanning(len(g)); i = (int(az.integers(0, n)) + np.arange(len(g))) % n; roce[i] += g * az.uniform(.3, 1)
s = eq(az.normal(0, 1, n), SF, lambda f: banda(2300, 1.1)(f) + .5 * banda(620, 1.5)(f)); guarda('muro', roce / np.sqrt((roce ** 2).mean()) + s / np.sqrt((s ** 2).mean()) * .8, SF, True, rms=.17)
grava = eq(az.normal(0, 1, n), SF, lambda f: banda(320, .8)(f)) ; grava /= np.sqrt((grava ** 2).mean())
for _ in range(420): i = int(az.integers(0, n)); m = int(az.uniform(60, 300)); g = az.normal(0, 1, m) * np.exp(-np.arange(m) / m * 5); grava[(i + np.arange(m)) % n] += g * az.uniform(.5, 3)
guarda('grava', eq(grava, SF, baja(4200, 1)), SF, True, rms=.16)
def soplo(d, f0, f1, r): m = int(d * SF); t = np.arange(m) / SF; x = r.normal(0, 1, m); y = np.zeros(m); q = 12; cent = np.geomspace(f0, f1, q); B2 = [eq(x, SF, banda(c, 1.6)) for c in cent]; u = np.clip(t / d * (q - 1), 0, q - 1.001); k = u.astype(int); w = u - k; M = np.array(B2); y = M[k, np.arange(m)] * (1 - w) + M[k + 1, np.arange(m)] * w; return y * np.minimum(1, t * 90) * np.exp(-t * 3.2 / d)
for v in range(2): a = soplo(.42, 5200 - v * 900, 1500, az); t = np.arange(len(a)) / SF; a *= 1 + .55 * np.sin(2 * np.pi * (31 - v * 6) * t) * np.exp(-t * 5); guarda(f'valvula{v}', a, SF, pico=.8)
for v in range(4):
    y = np.zeros(int(.36 * SF)); t0 = 0
    for k in range(1 + v % 3): m = int(.13 * SF); t = np.arange(m) / SF; b = az.normal(0, 1, m) * np.exp(-t * 60) * .8 + grave(210 - 20 * v, 70, .13)[:m] * 1.1; a = int(t0 * SF); m = min(m, len(y) - a); y[a:a + m] += b[:m] * az.uniform(.6, 1); t0 += az.uniform(.045, .085)
    guarda(f'petardo{v}', eq(np.tanh(y * 1.8), SF, lambda f: baja(3800, 1)(f) * alta(45, 1)(f)), SF, pico=.9)
guarda('cambio', pon(.22, (metal(4), 0, .8, 1.25), (duro(8), 0, .5, 1.1), (grave(130, 70, .08), 0, .5, 1)), SF, pico=.7)
guarda('chapuzon', pon(1.5, ('ext/100-CC0-SFX_0/splash_02.ogg', 0, 1, .7), ('ext/100-CC0-SFX_0/splash_01.ogg', .08, .7, .85), (grave(90, 40, .3), 0, .6, 1)), SF, pico=.9); guarda('toque', pon(.16, ('ext/sfx_100_v2/sfx100v2_switch_01.ogg', 0, 1, 1.05)), SF, pico=.6)
arr = [p for p in ('ext/car_sound_effects_pack/Car_Engine_Start_Up.ogg',) if os.path.exists(os.path.join(ORIGEN, p))] or ['crudo/engine_start_up_01.wav']; guarda('arranque', eq(lee(arr[0]), SF, alta(50, 1)), SF, pico=.8)

escribe()
print(len(INDICE), 'pistas,', round(sum(len(b) for b in BANCO) * 2 / 1e6, 2), 'MB')
