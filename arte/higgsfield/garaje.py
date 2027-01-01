"""Rebufo · geometría construida en Higgsfield 3D Jutsu.
Reproducción para una escena vacía en Blender, escala en metros.
"""

import math
import random
from math import sin, cos, pi, sqrt, exp
from pathlib import Path

import bpy
from mathutils import Vector

if len(bpy.context.scene.objects):
    raise RuntimeError(
        "Empieza con una escena vacía para conservar los objetos existentes."
    )


s = bpy.context.scene
O = bpy.data.objects
P = None


def obj(name, d=None, p=(0, 0, 0), rot=(0, 0, 0)):
    o = O.new(name, d)
    s.collection.objects.link(o)
    o.parent = P
    o.location = p
    o.rotation_euler = rot
    return o


def mesh(name, v, f, m=None, smooth=True, bev=0):
    d = bpy.data.meshes.new(name)
    d.from_pydata(v, [], f)
    d.update()
    o = obj(name, d)
    if m:
        d.materials.append(m)
    if smooth:
        d.shade_smooth()
    if bev:
        b = o.modifiers.new("Radio", "BEVEL")
        b.width = bev
        b.segments = 3
        b.harden_normals = True
        o.modifiers.new("Normales", "WEIGHTED_NORMAL")
    return o


def grid(name, rows, m=None, ring=False, cap=False, flip=False):
    n = len(rows[0])
    faces = []
    for j in range(len(rows) - 1):
        for i in range(n if ring else n - 1):
            a = j * n + i
            b = j * n + (i + 1) % n
            faces.append((a, b, b + n, a + n))
    if cap:
        faces.extend(
            [list(reversed(range(n))), list(range(n * (len(rows) - 1), len(rows) * n))]
        )
    return mesh(
        name,
        [v for r in rows for v in r],
        [f[::-1] for f in faces] if flip else faces,
        m,
    )


def angles(n):
    return [i * 2 * pi / n for i in range(n)]


def oval(name, p, r, m=None, N=32, M=18):
    return grid(
        name,
        [
            [
                (
                    p[0] + r[0] * cos(a) * cos(b),
                    p[1] + r[1] * sin(a) * cos(b),
                    p[2] + r[2] * sin(b),
                )
                for a in angles(N)
            ]
            for b in [(j / M - 0.5) * 3.14 for j in range(M + 1)]
        ],
        m,
        True,
        True,
    )


def box(name, p, d, m=None, b=0, rot=(0, 0, 0)):
    v = [
        (a * d[0] / 2, c * d[1] / 2, t * d[2] / 2)
        for t in (-1, 1)
        for a, c in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    o = mesh(
        name,
        v,
        [(3, 2, 1, 0), (4, 5, 6, 7)]
        + [(i, (i + 1) % 4, (i + 1) % 4 + 4, i + 4) for i in range(4)],
        m,
        False,
        b,
    )
    o.location = p
    o.rotation_euler = rot
    return o


def look(o, p):
    o.rotation_euler = (Vector(p) - o.location).to_track_quat("-Z", "Y").to_euler()


def lamp(name, p, w, c, r):
    l = bpy.data.lights.new(name, "POINT")
    l.energy = w
    l.color = c
    l.shadow_soft_size = r
    return obj(name, l, p)


def interp(L, y):
    i = 0
    while i < len(L) - 2 and y > L[i + 1][0]:
        i += 1
    a, b, c, d = L[max(i - 1, 0)], L[i], L[i + 1], L[min(i + 2, len(L) - 1)]
    h = c[0] - b[0]
    t = max(0, min(1, (y - b[0]) / h))
    return [
        b[k]
        + (c[k] - b[k]) * t * t * (3 - 2 * t)
        + h
        * t
        * (1 - t)
        * ((1 - t) * (c[k] - a[k]) / (c[0] - a[0]) - t * (d[k] - b[k]) / (d[0] - b[0]))
        for k in range(1, len(a))
    ]


cars = [
    ("Siroco_RS", -1.81, 0, -0.63, 2.03, 0.977, 1.308, 1.25, 0.331),
    ("Nacar_R", 1.96, 1.16, -0.51, 2.22, 1.045, 1.191, 1.41, 0.354),
]
drivers = [("Bentor", 0.24, -1.27, -0.16), ("Polvo", 0.96, -1.1, 0.19)]

s.world = bpy.data.worlds.new("Estudio")
s.world.color = (0.22, 0.25, 0.3)
s.render.resolution_percentage = 100
s.render.resolution_x = 1920
s.render.resolution_y = 800
cam = obj("CAM_main", bpy.data.cameras.new("Garaje"), (0, -12.1, 2.33))
cam.data.lens = 54
s.camera = cam
look(cam, (-0.05, 0, 0.79))
lamp("LGT_key", (-3, -4, 5), 1700, (1, 0.86, 0.72), 2)
lamp("LGT_fill", (4, -2, 3), 900, (0.7, 0.84, 1), 1.6)
box("ENV_floor", (0, 0, -0.051), (36, 36, 0.1))
for name, x, y, a, *dims in cars + drivers:
    obj(name, None, (x, y, 0), (0, 0, a))


def mat(name, c, r=0.42, metal=0, emit=0, coat=0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*c, 1)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF").inputs
    for k, v in [
        ("Base Color", (*c, 1)),
        ("Roughness", r),
        ("Metallic", metal),
        ("Coat Weight", coat),
        ("Coat Roughness", 0.15),
        ("Emission Color", (*c, 1)),
        ("Emission Strength", emit),
    ]:
        p[k].default_value = v
    return m


def tube(name, paths, r, m, N=7):
    vs = []
    fs = []
    for pts in paths:
        pts = [Vector(p) for p in pts]
        u = None
        for i, p in enumerate(pts):
            t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            u = (
                t.orthogonal().normalized()
                if u is None
                else (u - t * u.dot(t)).normalized()
            )
            v = t.cross(u)
            j = len(vs)
            vs.extend([p + r * (cos(a) * u + sin(a) * v) for a in angles(N)])
            if i:
                fs.extend(
                    [
                        (j - N + k, j - N + (k + 1) % N, j + (k + 1) % N, j + k)
                        for k in range(N)
                    ]
                )
            else:
                fs.append(list(reversed(range(j, j + N))))
        fs.append(list(range(j, j + N)))
    return mesh(name, vs, fs, m)


def line(name, pts, r, m, N=7):
    return tube(name, [pts], r, m, N)


def seq(a, b, n=24):
    return [a + i * (b - a) / n for i in range(n + 1)]


def signpow(t, p):
    return math.copysign(abs(t) ** p, t)


def loft(name, profile, m, N=48, M=40, f=1, disp=None):
    rows = []
    for z in seq(profile[0][0], profile[-1][0], M):
        x, y, w, d = interp(profile, z)
        row = []
        for a in angles(N):
            h = disp(a, z) if disp else 0
            row.append(
                (x + (w + h) * signpow(sin(a), f), y - (d + h) * signpow(cos(a), f), z)
            )
        rows.append(row)
    return grid(name, rows, m, True, True)


black = mat("Grafito", (0.013, 0.018, 0.024), 0.34, 0.26)
rubber = mat("Caucho", (0.021, 0.023, 0.028), 0.59)
void = mat("Sombra", (0.004, 0.006, 0.009), 0.6)
alloy = mat("Aluminio", (0.55, 0.59, 0.63), 0.24, 0.82)
steel = mat("Acero", (0.14, 0.16, 0.19), 0.29, 0.75)
gold = mat("Cobre", (0.86, 0.34, 0.063), 0.28, 0.6)
red = mat("Bermellon", (0.64, 0.027, 0.014), 0.31, 0.27)
led = mat("Diodos", (0.62, 0.85, 1), 0.2, 0.1, 4)
tail = mat("Rubí", (0.95, 0.015, 0.006), 0.22, 0.19, 2)
glass = mat("Cristal ahumado", (0.014, 0.032, 0.048), 0.132, 0.46, 0, 0.4)
blue = mat("Azul atlántico", (0.018, 0.18, 0.43), 0.24, 0.48, 0, 0.6)
pearl = mat("Nácar", (0.79, 0.8, 0.76), 0.24, 0.29, 0, 0.57)


# Se comparte la geometría de cada rueda y se conserva un pivote por esquina.
def wheels(name, w, wb, r, gt):
    global P
    body = P
    for ax in [-1, 1]:
        for side in [-1, 1]:
            P = body
            P = obj(
                name + (".F" if ax < 0 else ".R") + ("L" if side < 0 else "R"),
                None,
                (side * (w - 0.145), ax * wb, r),
                (0, 0, pi if side < 0 else 0),
            )
            if ax == side == -1:

                def tire(n, prof, m, N=80):
                    return grid(
                        n,
                        [
                            [(x, sin(a) * rad, cos(a) * rad) for a in angles(N)]
                            for x, rad in prof
                        ],
                        m,
                        True,
                        flip=True,
                    )

                b = r * 0.73
                tire(
                    "Neumático",
                    [
                        (-0.10, b),
                        (-0.116, b + 0.014),
                        (-0.117, r - 0.029),
                        (-0.106, r - 0.009),
                        (-0.093, r),
                        (0.092, r),
                        (0.105, r - 0.007),
                        (0.116, r - 0.028),
                        (0.118, b + 0.023),
                        (0.112, b),
                        (0.102, b - 0.005),
                        (-0.1, b),
                    ],
                    rubber,
                )
                for t in [-0.058, 0, 0.058]:
                    tire(
                        "Canal",
                        [(t - 0.004, r + 0.0003), (t + 0.004, r + 0.0003)],
                        void,
                    )
                tire(
                    "Flanco",
                    [(0.117, b + 0.018), (0.12, b + 0.021), (0.119, b + 0.024)],
                    steel,
                )
                tire(
                    "Aro",
                    [
                        (-0.11, b - 0.013),
                        (0.103, b - 0.013),
                        (0.114, b - 0.009),
                        (0.115, b),
                        (0.104, b + 0.003),
                        (-0.11, b),
                        (-0.11, b - 0.013),
                    ],
                    alloy,
                )
                tire(
                    "Disco",
                    [
                        (0.018, 0.001),
                        (0.018, b - 0.032),
                        (0.04, b - 0.032),
                        (0.04, 0.001),
                    ],
                    steel,
                )
                tire(
                    "Buje",
                    [
                        (0.041, 0.001),
                        (0.041, 0.065),
                        (0.101, 0.065),
                        (0.107, 0.046),
                        (0.107, 0.001),
                    ],
                    black,
                )
                tire(
                    "Cierre", [(0.098, 0.03), (0.116, 0.032), (0.118, 0.001)], gold, 10
                )
                box(
                    "Pinza", (0.06, -b * 0.69, 0.006), (0.046, 0.077, 0.194), red, 0.017
                )
                groups = [[], [], []]
                for a in angles(10 if gt else 7):
                    for d in (-1, 1):
                        pts = [
                            (0.09, 0.048, 0),
                            (0.091, 0.126, d * 0.09),
                            (0.107, b - 0.008, d * 0.215 + 0.06),
                        ]
                        groups[0].append(
                            [(x, t * sin(a + da), t * cos(a + da)) for x, t, da in pts]
                        )
                for a in angles(32):
                    for rad in [b - 0.052, b - 0.073]:
                        groups[1].append(
                            [
                                (0.04, rad * sin(a), rad * cos(a)),
                                (0.042, rad * sin(a), rad * cos(a)),
                            ]
                        )
                for a in angles(5):
                    groups[2].append(
                        [
                            (0.1, 0.048 * sin(a), 0.048 * cos(a)),
                            (0.11, 0.048 * sin(a), 0.048 * cos(a)),
                        ]
                    )
                for i, (l, m, t) in enumerate(
                    zip(
                        groups,
                        [steel if gt else alloy, void, alloy],
                        [0.012, 0.004, 0.007],
                    )
                ):
                    tube(["Radios", "Taladros", "Pernos"][i], l, t, m, 8)
                master = list(P.children)
            else:
                for o in master:
                    obj(o.name, o.data, o.location, o.rotation_euler)
    P = body


s.objects["ENV_floor"].data.materials.append(
    mat("Suelo de pizarra", (0.052, 0.063, 0.078), 0.36, 0.18)
)
for name, x, y, a, L, w, h, wb, r in cars:
    P = O[name]
    gt = name == "Nacar_R"
    paint = pearl if gt else blue
    accent = red if gt else gold
    wheels(name, w, wb, r, gt)

    def width(t):
        return (
            w
            - 0.049 * (1 - exp(-(((abs(t) - wb) / 0.62) ** 2)))
            - 0.112 * max(0, (abs(t) - L + 0.4) / 0.4) ** 2
        )

    def belt(t):
        return interp(
            [
                (-L, 0.603 if gt else 0.709),
                (-wb, 0.803 if gt else 0.811),
                (-0.74, 0.833),
                (0, 0.842),
                (0.7, 0.873),
                (wb, 0.935),
                (L, 0.819),
            ],
            t,
        )[0]

    def arch(t):
        a = abs(abs(t) - wb)
        return (0.115 if gt else 0.14) + max(0, min(1, (r + 0.052 - a) / 0.028)) * (
            r - (0.115 if gt else 0.14) + sqrt(max(0, (r + 0.044) ** 2 - a * a))
        )

    def sideX(t, z):
        f = max(0, min(1, (z - arch(t)) / (belt(t) - arch(t))))
        return width(t) - 0.044 * (1 - f) ** 2 + 0.008 * sin(pi * f)

    def top(t, u):
        return (
            belt(t)
            + 0.031 * (1 - u * u)
            + (0.055 if gt else 0.022)
            * exp(-(((abs(u) - 0.79) / 0.146) ** 2) - ((t + wb) / 0.69) ** 2)
            - 0.024 * exp(-(((abs(u) - 0.4) / 0.117) ** 2) - ((t + wb) / 0.65) ** 4)
        )

    rows = []
    for t in seq(-L, L, 280):
        z = arch(t)
        side = [(sideX(t, k), t, k) for k in seq(z, belt(t) - 0.029, 9)]
        side = (
            [(0.64, t, 0.115), (0.64, t, z + 0.012), (sideX(t, z) - 0.024, t, z)]
            + side
            + [(width(t) - 0.009, t, belt(t) - 0.006)]
        )
        row = (
            [(-u, v, q) for u, v, q in side]
            + [(width(t) * u, t, top(t, u)) for u in seq(-0.963, 0.963, 48)]
            + side[::-1]
        )
        rows.append(row)
    shell = grid("Carrocería " + name, rows, paint, True, True)
    for f in list(shell.data.polygons)[-2:]:
        f.use_smooth = False
    box("Fondo plano", (0, 0, 0.135), (1.34, 2 * L - 0.08, 0.067), black, 0.025)
    for j in [-1, 1]:
        for k in [-1, 1]:
            pp = []
            for t in seq(k * wb - r - 0.049, k * wb + r + 0.049, 108):
                z = arch(t)
                pp.append((j * sideX(t, z), t, z + 0.003))
            line("Borde de aleta", pp, 0.012, black if gt else paint)
        box(
            "Talonera",
            (j * (w - 0.083), 0, 0.136),
            (0.11, 2 * (wb - r - 0.047), 0.073),
            black,
            0.014,
        )

        def flank(t, z, d=0.006):
            return (j * (sideX(t, z) + d), t, z)

        line(
            "Junta de puerta",
            [
                flank(t, z)
                for t, z in [
                    (-0.76, 0.81),
                    (-0.81, 0.68),
                    (-0.77, 0.32),
                    (-0.69, 0.25),
                    (0.59, 0.25),
                    (0.69, 0.31),
                    (0.74, 0.67),
                    (0.65, 0.85),
                ]
            ],
            0.004,
            void,
        )
        line(
            "Maneta",
            [flank(0.42, 0.748, 0.017), flank(0.59, 0.75, 0.017)],
            0.013,
            black,
        )
        for ii in range(2):
            line(
                "Filete lateral",
                [
                    flank(
                        t, 0.31 + 0.045 * ii + 0.05 * t + 0.23 * (t + 0.44) ** 2, 0.007
                    )
                    for t in seq(-0.8, 0.89)
                ],
                0.015 if ii else 0.007,
                accent if not ii else black,
            )
    start, apex, rear, end = (
        (-0.86, 0.015, 0.81, 1.77) if gt else (-1.015, -0.335, 0.99, 1.83)
    )

    def cabin(t):
        f = interp(
            [
                (start, 0.003),
                (apex - 0.109, 0.952),
                (apex, 1),
                (0.4, 1),
                (rear, 0.924),
                (end, 0.003),
            ],
            t,
        )[0]
        return max(0.003, f) * (h - belt(t) - 0.031)

    def roof(t, u, off=0):
        hh = cabin(t)
        return (
            u * (0.779 - 0.29 * hh),
            t,
            belt(t) + 0.031 + hh * (1 - 0.097 * u * u) - 0.015 * u * u + off,
        )

    def window(t, u, j, d=0):
        rx, _, rz = roof(t, 1)
        return (
            j * ((1 - u) * 0.818 + u * rx + d),
            t,
            (1 - u) * (belt(t) + 0.014) + u * rz,
        )

    grid(
        "Luna y techo",
        [[roof(t, u) for u in seq(-1, 1, 24)] for t in seq(start, end, 88)],
        glass,
    )
    grid(
        "Panel de techo",
        [[roof(t, u, 0.005) for u in seq(-1, 1, 22)] for t in seq(apex, rear)],
        black if gt else paint,
    )
    for t in [apex, rear, start + 0.027, end - 0.03]:
        line("Junta de luna", [roof(t, u, 0.002) for u in seq(-1, 1)], 0.014, black)
    for j in [-1, 1]:
        grid(
            "Ventanilla",
            [[window(t, u, j) for u in seq(0, 1, 6)] for t in seq(start, end, 80)],
            glass,
            flip=j == 1,
        )
        line(
            "Arco superior",
            [roof(t, j, 0.002) for t in seq(start, end, 90)],
            0.022,
            paint,
        )
        line(
            "Vierteaguas", [window(t, 0, j) for t in seq(start, end, 64)], 0.013, steel
        )
        for lo, hi in [
            (start + 0.02, apex - 0.045),
            (0.465, 0.406),
            (end - 0.33, rear - 0.025),
        ]:
            line(
                "Pilar",
                [window(lo + (hi - lo) * u, u, j, 0.009) for u in seq(0, 1)],
                0.038 if lo > 0.8 else 0.023,
                black if lo == 0.465 else paint,
            )
        grid(
            "Contrafuerte",
            [
                [window(t, u, j, 0.008) for u in seq(0, 1, 5)]
                for t in seq(rear + 0.027, end)
            ],
            paint,
            flip=j == 1,
        )
        line(
            "Pie de retrovisor",
            [(j * 0.806, -0.598, 0.858), (j * 0.983, -0.523, 0.965)],
            0.021,
            black,
        )
        oval("Espejo", (j * 1.012, -0.534, 0.966), (0.108, 0.083, 0.05), paint)
        oval("Lente", (j * 1.012, -0.481, 0.966), (0.09, 0.044, 0.042), steel)
    for j in [-1, 1]:
        line(
            "Cierre capó",
            [
                (j * u * width(t), t, top(t, u) + 0.002)
                for t in seq(-L + 0.063, start - 0.02)
                for u in [0.56 + 0.1 * (t + L)]
            ],
            0.004,
            black,
        )
        for t in seq(-1.601, -1.272, 3):
            u = 0.405
            line(
                "Lama capó",
                [
                    (j * k * width(t), t, top(t, k) + 0.003)
                    for k in seq(u - 0.116, u + 0.116, 10)
                ],
                0.014,
                black,
            )

    def panel(n, x, z, W, H, m, border, back=-1, slant=0, depth=0.03, taper=0):
        def loop(scale, d):
            pts = []
            for a in angles(48):
                u = signpow(cos(a), 0.44)
                v = signpow(sin(a), 0.44)
                pts.append(
                    (
                        x + scale * u * W * (1 + v * taper),
                        back * (L + d),
                        z + scale * (v * H + slant * u),
                    )
                )
            return pts

        grid(
            n,
            [
                loop(1, 0.0005),
                loop(0.955, depth),
                loop(0.893, depth),
                loop(0.854, 0.004),
            ],
            border,
            True,
            flip=back == 1,
        )
        mesh(
            n + " interior", loop(0.894, 0.005), [list(range(48))[::(-back)]], m, False
        )

    panel(
        "Entrada central",
        0,
        0.312 if gt else 0.339,
        0.466 if gt else 0.492,
        0.139 if gt else 0.147,
        void,
        black,
        taper=-0.12 if gt else 0.065,
    )
    for z in seq(0.226, 0.412, 5):
        box("Rejilla", (0, -L - 0.012, z), (0.78, 0.017, 0.009), steel, 0.003)
    for k in [-1, 1]:
        panel(
            "Toma lateral",
            k * 0.653,
            0.314,
            0.144,
            0.139,
            void,
            black,
            slant=0.024 * k,
            taper=-0.09,
        )
        for z in [0.26, 0.31, 0.36]:
            box(
                "Aleta", (k * 0.653, -L - 0.016, z), (0.224, 0.018, 0.009), steel, 0.003
            )
        xx = 0.622 * k
        zz = 0.521 if gt else 0.605
        sl = k * (0.045 if gt else 0.012)
        panel(
            "Faro",
            xx,
            zz,
            0.173,
            0.055 if gt else 0.071,
            black,
            steel,
            slant=sl,
            depth=0.019,
        )
        for t in [-0.073, 0.033]:
            oval(
                "Proyector",
                (xx + k * t, -L - 0.015, zz + sl * k * t / 0.173),
                (0.031, 0.012, 0.028),
                alloy,
            )
            oval(
                "Xenón",
                (xx + k * t, -L - 0.026, zz + sl * k * t / 0.173),
                (0.019, 0.007, 0.018),
                led,
            )
        line(
            "Luz diurna",
            [
                (xx + k * u, -L - 0.026, zz + sl * k * u / 0.173 + v)
                for u, v in [
                    (-0.139, 0.031),
                    (0.119, 0.031),
                    (0.149, 0.018),
                    (0.148, -0.02),
                ]
            ],
            0.006,
            led,
        )
        if not gt:
            oval(
                "Antiniebla", (0.65 * k, -L - 0.032, 0.307), (0.049, 0.021, 0.049), gold
            )
        panel("Piloto trasero", k * 0.504, 0.675, 0.283, 0.073, black, steel, 1)
        for z in [0.648, 0.698]:
            line(
                "Luz de freno",
                [(k * 0.272, L + 0.024, z), (k * 0.739, L + 0.024, z)],
                0.012,
                tail,
            )
        for dx in [0.547, 0.696] if gt else [0.64]:
            line(
                "Escape",
                [(dx * k, L - 0.02, 0.241), (dx * k, L + 0.059, 0.241)],
                0.062,
                alloy,
                24,
            )
            line(
                "Escape interior",
                [(dx * k, L + 0.058, 0.241), (dx * k, L + 0.061, 0.241)],
                0.049,
                void,
                24,
            )
        line(
            "Soporte alerón",
            [(k * 0.5, 1.61, 0.91), (k * 0.5, 1.746, 1.06 if gt else 1.15)],
            0.024,
            black,
        )
    box("Splitter", (0, -L + 0.054, 0.12), (w * 1.91, 0.263, 0.041), black, 0.018)
    box("Labio", (0, -L - 0.072, 0.114), (w * 1.81, 0.019, 0.012), accent, 0.005)
    box(
        "Ala",
        (0, 1.746, 1.061 if gt else 1.151),
        (1.83 if gt else 1.37, 0.208, 0.04),
        black,
        0.018,
        (0.116, 0, 0),
    )
    if gt:
        for j in [-1, 1]:
            box(
                "Deriva", (0.908 * j, 1.746, 1.051), (0.021, 0.291, 0.122), black, 0.008
            )
    for dx in seq(-0.41, 0.41, 4):
        box("Difusor", (dx, L - 0.038, 0.177), (0.016, 0.259, 0.162), black, 0.005)
    P = None

for name, x, y, a, L, w, h, wb, r in cars:
    root = O[name]
    for o in root.children:
        if o.type != "MESH":
            continue
        d = o.data
        if o.name.startswith("Carrocería"):
            import bmesh

            bm = bmesh.new()
            bm.from_mesh(d)
            bmesh.ops.delete(
                bm,
                geom=[f for f in bm.faces if len(f.verts) > 10],
                context="FACES_ONLY",
            )
            bm.to_mesh(d)
            bm.free()
            P = root
            for sign in [-1, 1]:
                cap = [
                    v.co.copy() for v in d.vertices if abs(v.co.y - sign * L) < 0.0001
                ]
                upper = cap[13:-13]
                grid(
                    "Paragolpes",
                    [
                        [(v.x, sign * L, 0.14 + (v.z - 0.14) * u) for v in upper]
                        for u in seq(0, 1, 6)
                    ],
                    d.materials[0],
                    flip=sign == 1,
                )
                for k in [-1, 1]:
                    edge = cap[:14] if k == -1 else cap[-14:][::-1]
                    mesh(
                        "Esquina",
                        edge + [(edge[-1].x, sign * L, 0.125)],
                        [list(range(len(edge) + 1))[:: (sign * k)]],
                        d.materials[0],
                        False,
                    )
            P = None
    for o in root.children:
        if o.type != "MESH" or o.name.startswith(
            ("Splitter", "Labio", "Fondo", "Ala", "Difusor")
        ):
            continue
        for v in o.data.vertices:
            x, y, z = v.co + o.location
            if y < -L + 0.37:
                t = min(1, max(0, (abs(y) - L + 0.37) / 0.37))
                v.co.y += (0.091 * x * x + 0.119 * x**6) * t * t * (3 - 2 * t)
        o.data.update()
O["Nacar_R"].location.x = 2.69
O["Nacar_R"].rotation_euler.z = -0.42
s.camera.data.lens = 46
look(s.camera, (0.28, 0, 0.81))

for o in list(s.objects):
    if (
        "interior" in o.name
        and "Escape" not in o.name
        and o.type == "MESH"
        and len(o.data.polygons) == 1
    ):
        d = o.data
        vs = [v.co.copy() for v in d.vertices]
        if vs[0].y > 0:
            continue
        n = len(vs)
        for v in vs:
            v.y -= 0.002
        # Interpolar las tiras en la curvatura del frontal.
        q = n // 2
        faces = [(i, i + 1, n - 1 - i, (-i) % n) for i in range(1, q - 1)] + [
            (0, 1, n - 1),
            (q - 1, q, q + 1),
        ]
        d.clear_geometry()
        d.from_pydata(vs, [], faces)
        d.update()
O["Nacar_R"].location.x = 2.95
O["Nacar_R"].rotation_euler.z = -0.49
O["Bentor"].location.x = 0.16
O["Polvo"].location.x = 0.875
O["LGT_key"].data.shadow_soft_size = 1.38
lamp("LGT_rim", (1, 2.4, 4.7), 2800, (0.72, 0.84, 1), 1.71)
s.world.color = (0.106, 0.13, 0.177)
s.camera.data.lens = 45
look(s.camera, (0.43, 0, 0.81))

# Indumentaria de los dos pilotos.
leather = mat("Cuero de tabaco", (0.23, 0.081, 0.035), 0.47, 0.05, 0, 0.13)
hide = mat("Cuero oscuro", (0.053, 0.023, 0.014), 0.58)
indigo = mat("Sarga", (0.019, 0.032, 0.054), 0.68)
thread = mat("Pespunte", (0.72, 0.42, 0.167), 0.65)
ivory = mat("Arena", (0.71, 0.533, 0.32), 0.52)
cream = mat("Hueso", (0.91, 0.829, 0.63), 0.45)
bluegrey = mat("Azul noche", (0.021, 0.055, 0.097), 0.54)
skin = mat("Piel", (0.488, 0.221, 0.127), 0.51)
for nm, x, y, ang in drivers:
    P = O[nm]
    pol = nm == "Polvo"
    base = ivory if pol else leather
    trim = bluegrey if pol else hide
    stripe = red if pol else thread

    def folds(a, z):
        return (
            0.003 * sin(61 * z + 3 * sin(a))
            + 0.002 * sin(107 * z + 5 * sin(2 * a))
            + 0.002 * cos(9 * a + 8 * z)
        )

    torso = [
        (0.875, 0, 0, 0.173, 0.132),
        (0.899, 0, 0, 0.19, 0.145),
        (0.942, 0, 0, 0.188, 0.139),
        (0.96, 0, 0, 0.183, 0.143),
        (1.05, 0, 0, 0.17, 0.126),
        (1.15, 0, -0.002, 0.177, 0.125),
        (1.29, 0, -0.008, 0.204, 0.137),
        (1.373, 0, -0.01, 0.213, 0.141),
        (1.44, 0, 0, 0.229, 0.122),
        (1.466, 0, 0, 0.197, 0.112),
        (1.505, 0, 0, 0.104, 0.089),
    ]
    loft("Chaqueta", torso, base, 72, 90, 0.85, folds)

    def front(x, z, extra=0.006):
        _, y, w, d = interp(torso, z)
        return (
            x,
            y - d * max(0, 1 - (abs(x) / w) ** (2 / 0.85)) ** (0.85 / 2) - extra,
            z,
        )

    loft(
        "Cintura",
        [
            (0.899, 0, 0, 0.195, 0.151),
            (0.912, 0, 0, 0.194, 0.151),
            (0.939, 0, 0, 0.196, 0.149),
        ],
        trim,
        M=5,
        f=0.85,
    )
    loft(
        "Cuello",
        [
            (1.45, 0, 0, 0.078, 0.073),
            (1.54, 0, 0, 0.065, 0.069),
            (1.646, 0, 0.003, 0.069, 0.074),
        ],
        black if pol else skin,
    )
    loft(
        "Cuello alto",
        [
            (1.475, 0, 0, 0.119, 0.101),
            (1.516, 0, 0, 0.104, 0.094),
            (1.542, 0, 0, 0.098, 0.091),
        ],
        trim,
        M=12,
    )
    line(
        "Cremallera", [front(0, z, 0.009) for z in seq(0.942, 1.495, 44)], 0.009, black
    )
    tube(
        "Dientes",
        [
            [front(-0.005, z, 0.017), front(0.005, z, 0.017)]
            for z in seq(0.951, 1.485, 65)
        ],
        0.0018,
        alloy,
        5,
    )
    box("Tirador", front(0, 1.365, 0.021), (0.015, 0.006, 0.034), alloy, 0.002)
    for k in [-1, 1]:
        a = k * 0.12
        leg = [
            (0.107, a, -0.018, 0.066, 0.073),
            (0.18, a, -0.015, 0.075, 0.08),
            (0.248, a, 0, 0.067, 0.084),
            (0.34, a, 0.006, 0.086, 0.091),
            (0.45, a, -0.01, 0.083, 0.086),
            (0.506, a, -0.025, 0.082, 0.095),
            (0.57, a, -0.022, 0.076, 0.085),
            (0.644, a * 0.95, -0.016, 0.087, 0.11),
            (0.81, 0.099 * k, 0.002, 0.104, 0.125),
            (0.915, 0.09 * k, 0.002, 0.102, 0.127),
            (0.965, 0.088 * k, 0, 0.088, 0.115),
        ]
        loft("Pernera", leg, bluegrey if pol else indigo, 48, 100, 0.9, folds)

        def limb(prof, z, a, off=0.006):
            x0, y0, r, d = interp(prof, z)
            return (x0 + k * (r + off) * sin(a), y0 - (d + off) * cos(a), z)

        line(
            "Costura",
            [limb(leg, z, 1.31) for z in seq(0.171, 0.9, 72)],
            0.003 if not pol else 0.009,
            stripe,
        )
        for dim in [0, 0.026]:
            line(
                "Rodillera",
                [limb(leg, 0.48 + dim + 0.024 * abs(t), t) for t in seq(-1.3, 1.3)],
                0.0024,
                black,
            )
        loft(
            "Bota",
            [
                (0.021, a, -0.071, 0.074, 0.153),
                (0.063, a, -0.074, 0.079, 0.151),
                (0.094, a, -0.062, 0.076, 0.141),
                (0.121, a, -0.031, 0.074, 0.108),
                (0.164, a, -0.012, 0.076, 0.09),
                (0.218, a, -0.009, 0.077, 0.089),
            ],
            black if pol else hide,
            40,
            28,
            0.76,
        )
        box("Suela", (a, -0.065, 0.0175), (0.157, 0.315, 0.035), rubber, 0.016)
        tube(
            "Cordones",
            [
                [
                    (a - 0.043, -0.119 - i * 0.011, 0.142 - i * 0.006),
                    (a + 0.043, -0.119 - i * 0.011, 0.142 - i * 0.006),
                ]
                for i in range(5)
            ],
            0.004,
            steel,
        )
        arm = [
            (0.827, 0.274 * k, -0.106, 0.054, 0.052),
            (0.888, 0.277 * k, -0.084, 0.062, 0.063),
            (0.973, 0.278 * k, -0.055, 0.065, 0.073),
            (1.074, 0.276 * k, -0.018, 0.077, 0.079),
            (1.133, 0.27 * k, 0.009, 0.071, 0.074),
            (1.215, 0.26 * k, 0.001, 0.076, 0.08),
            (1.345, 0.238 * k, -0.002, 0.085, 0.098),
            (1.401, 0.221 * k, 0, 0.082, 0.088),
            (1.455, 0.2 * k, 0, 0.071, 0.072),
            (1.478, 0.188 * k, 0, 0.016, 0.018),
        ]
        loft("Manga", arm, base, 48, 75, 1, folds)
        for z, H, m in [
            (0.837, 0.058, trim),
            (1.28, 0.049, trim),
            (1.313, 0.011, stripe),
        ]:
            grid(
                "Banda",
                [
                    [limb(arm, t, u, 0.008) for u in angles(40)]
                    for t in seq(z - H / 2, z + H / 2, 6)
                ],
                m,
                True,
                flip=k < 0,
            )
        line(
            "Vivo de manga",
            [limb(arm, z, 1.43) for z in seq(0.874, 1.46, 52)],
            0.0028,
            stripe,
        )
        loft(
            "Guante",
            [
                (0.722, 0.273 * k, -0.146, 0.029, 0.045),
                (0.77, 0.274 * k, -0.14, 0.043, 0.058),
                (0.814, 0.276 * k, -0.126, 0.04, 0.05),
                (0.854, 0.274 * k, -0.1, 0.044, 0.039),
            ],
            black,
            24,
            26,
        )
        for i in range(4):
            q = -0.185 + 0.027 * i
            line(
                "Dedo",
                [
                    (0.279 * k, q, 0.756),
                    (0.269 * k, q - 0.004, 0.718),
                    (0.242 * k, q, 0.687 + 0.008 * abs(i - 1)),
                    (0.224 * k, q, 0.696 + 0.008 * abs(i - 1)),
                ],
                0.014,
                rubber,
                10,
            )
        line(
            "Pulgar",
            [
                (0.26 * k, -0.163, 0.793),
                (0.231 * k, -0.194, 0.749),
                (0.222 * k, -0.184, 0.728),
            ],
            0.018,
            black,
            12,
        )
        for j in [0, 1]:
            line(
                "Costura vertical",
                [
                    front(k * (0.145 + j * 0.006 + 0.021 * sin(10 * z)), z, 0.009)
                    for z in seq(0.956, 1.454, 50)
                ],
                0.0014,
                thread,
            )
        if not pol:
            grid(
                "Solapa",
                [
                    [front(k * (lo + (hi - lo) * u), z, 0.016) for u in seq(0, 1, 12)]
                    for z, lo, hi in [
                        (1.241, 0.013, 0.017),
                        (1.364, 0.026, 0.097),
                        (1.407, 0.039, 0.127),
                        (1.423, 0.04, 0.092),
                        (1.438, 0.046, 0.138),
                        (1.472, 0.053, 0.128),
                        (1.502, 0.076, 0.104),
                    ]
                ],
                trim,
                flip=k < 0,
            )
            for z in [1.052, 1.226]:
                box(
                    "Bolsillo",
                    front(0.087 * k, z, 0.004),
                    (0.124, 0.032, 0.103),
                    base,
                    0.012,
                    (0, 0, k * 0.33),
                )
                box(
                    "Tapeta",
                    front(0.087 * k, z + 0.038, 0.023),
                    (0.131, 0.017, 0.032),
                    hide,
                    0.007,
                    (0, 0, k * 0.33),
                )
                oval(
                    "Broche",
                    front(0.087 * k, z + 0.033, 0.032),
                    (0.007, 0.005, 0.007),
                    gold,
                    12,
                    8,
                )
        else:
            for i in range(2):
                line(
                    "Banda de pecho",
                    [
                        front(k * (0.09 + 0.034 * i), z, 0.008)
                        for z in seq(0.954, 1.461, 52)
                    ],
                    0.014,
                    trim if i == 0 else cream,
                )
    box(
        "Insignia",
        front(0.103, 1.337, 0.011),
        (0.112, 0.019, 0.041),
        black,
        0.007,
        (0, 0, 0.31),
    )
    for i in range(3):
        line(
            "Galón",
            [
                front(0.072 + 0.023 * i, 1.326, 0.024),
                front(0.087 + 0.023 * i, 1.348, 0.024),
            ],
            0.0055,
            stripe,
        )
    P = None

P = O["Polvo"]
shellmat = mat("Casco marfil", (0.81, 0.573, 0.29), 0.23, 0.25, 0, 0.54)
visor = mat("Visor polarizado", (0.031, 0.118, 0.218), 0.115, 0.63, 0, 0.48)
helm = [
    (1.514, 0, -0.013, 0.09, 0.11),
    (1.528, 0, -0.022, 0.114, 0.145),
    (1.572, 0, -0.02, 0.124, 0.151),
    (1.64, 0, -0.009, 0.131, 0.143),
    (1.708, 0, -0.002, 0.132, 0.138),
    (1.764, 0, 0, 0.107, 0.116),
    (1.8, 0, 0, 0.062, 0.074),
    (1.815, 0, 0, 0.009, 0.012),
]
loft("Calota", helm, shellmat, 80, 54, 0.85)


def hp(a, z, d=0.002):
    _, y, w, h = interp(helm, z)
    return ((w + d) * signpow(sin(a), 0.85), y - (h + d) * signpow(cos(a), 0.85), z)


for z, H, m in [(1.533, 0.016, black), (1.596, 0.014, bluegrey), (1.61, 0.006, cream)]:
    grid(
        "Banda casco",
        [[hp(u, t) for u in angles(88)] for t in seq(z - H / 2, z + H / 2, 4)],
        m,
        True,
    )
for m, f, d in [(black, 1, 0.005), (visor, 0.907, 0.009)]:
    grid(
        "Visera",
        [
            [
                hp(
                    u * f,
                    1.66
                    + 0.043 * t * f * sqrt(max(0.035, 1 - (u / 1.49) ** 6))
                    + 0.01 * cos(u),
                    d,
                )
                for u in seq(-1.48, 1.48, 77)
            ]
            for t in seq(-1, 1, 16)
        ],
        m,
    )
for k in [-1, 1]:
    oval("Pivote", (k * 0.134, -0.026, 1.655), (0.008, 0.025, 0.025), black)
    oval("Tornillo", (k * 0.142, -0.026, 1.655), (0.004, 0.012, 0.012), alloy)
    line("Tira", [hp(k * 0.119, z, 0.003) for z in seq(1.718, 1.813)], 0.007, cream)
    box(
        "Toma superior",
        hp(k * 0.355, 1.731, 0.005),
        (0.039, 0.015, 0.013),
        black,
        0.005,
        (0, 0, k * 0.34),
    )
for z in [1.552, 1.559, 1.566, 1.573]:
    line("Respiradero", [hp(u, z, 0.004) for u in seq(-0.22, 0.22)], 0.0024, black)
P = None

P = O["Bentor"]
random.seed(8)
hair = mat("Castaño", (0.047, 0.021, 0.012), 0.56)
lightHair = mat("Castaño claro", (0.129, 0.066, 0.029), 0.58)
salt = mat("Canas", (0.325, 0.248, 0.197), 0.53)
beard = mat("Barba", (0.082, 0.04, 0.022), 0.67)
lip = mat("Labios", (0.351, 0.105, 0.068), 0.49)
crease = mat("Oclusión", (0.196, 0.061, 0.039), 0.65)
sclera = mat("Esclerótica", (0.665, 0.552, 0.451), 0.3)
iris = mat("Avellana", (0.096, 0.089, 0.045), 0.23)
# Perfil de la cabeza en milímetros respecto a la altura de los ojos.
head = [
    (-111, 0, -46, 19, 21),
    (-105, 0, -43, 32, 38),
    (-95, 0, -26, 45, 57),
    (-81, 0, -13, 56, 66),
    (-63, 0, -5, 60, 74),
    (-43, 0, 1, 63, 76),
    (-22, 0, 4, 70, 80),
    (0, 0, 6, 71, 79),
    (19, 0, 5, 72, 84),
    (43, 0, 8, 74, 85),
    (71, 0, 10, 69, 79),
    (93, 0, 11, 53, 64),
    (109, 0, 10, 26, 34),
    (113, 0, 10, 3, 4),
]


def ga(a, b):
    return exp(-a * a - b * b)


def face(x, z, d=0):
    _, y, w, h = interp(head, z)
    q = abs(x)
    depth = h * max(0, 1 - (q / w) ** 2.4) ** 0.445
    t = (
        8 * ga((q - 31) / 22, (z - 1) / 11)
        - 6 * ga((q - 34) / 25, (z + 19) / 14)
        - 5 * ga((q - 24) / 23, (z - 12) / 7)
    )
    t -= (
        18 * ga(q / 9, (z + 16) / 24)
        + 24 * ga(q / 10, (z + 31) / 9)
        + 11 * ga((q - 11) / 6, (z + 34) / 6)
    )
    t -= 5 * ga(q / 24, (z + 51) / 14) + 3 * ga((q - 4) / 3, (z + 46) / 7)
    t += 3 * ga((q - 33) / 12, (z + 49) / 19) + 2.2 * ga(
        (q - 23 + 0.48 * (z + 49)) / 2.7, (z + 49) / 14
    )
    t -= 3 * ga(q / 18, (z + 90) / 9)
    t += 2 * ga(q / 17, (z + 72) / 3)
    t += 1.2 * ga((q - 5 - 0.2 * (z - 21)) / 1.8, (z - 20) / 9)
    return (x * 0.001, (y - depth + t - d) * 0.001, 1.677 + z * 0.001)


def hpnt(a, z, d=0):
    _, y, w, h = interp(head, z)
    x = w * signpow(sin(a), 0.84)
    if cos(a) > 0:
        X, Y, Z = face(x, z)
        return (X + d * 0.001 * sin(a), Y - d * 0.001 * cos(a), Z)
    return ((x + d * sin(a)) * 0.001, (y - (h + d) * cos(a)) * 0.001, 1.677 + z * 0.001)


grid(
    "Rostro",
    [[hpnt(a, z) for a in angles(192)] for z in seq(-111, 113, 160)],
    skin,
    True,
    True,
)
for k in [-1, 1]:
    oval("Oreja", (0.071 * k, 0.002, 1.653), (0.014, 0.019, 0.032), skin)
    oval("Concha", (0.078 * k, -0.011, 1.654), (0.006, 0.006, 0.017), crease)
    line(
        "Hélix",
        [
            (
                k * (0.075 + 0.008 * cos(a)),
                -0.011 + 0.004 * cos(a),
                1.655 + 0.024 * sin(a),
            )
            for a in seq(-1.78, 2.1)
        ],
        0.0033,
        skin,
    )
    oval("Narina", face(k * 10, -36, 0.6), (0.004, 0.002, 0.00196), hide)

    def eye(u, t, d=0):
        v = max(0, 1 - u * u)
        z = -1.3 + 1.6 * u + t * v * (5.2 if t > 0 else 4.1)
        return face(k * (30 + 14.1 * u), z, d + v * (5.7 - 2 * t * t) + 0.64)

    grid(
        "Ojo",
        [[eye(u, t) for u in seq(-0.997, 0.997, 42)] for t in seq(-1, 1, 14)],
        sclera,
        flip=k < 0,
    )
    for rad, m, b in [(5.44, black, 0.3), (4.86, iris, 0.45), (2.47, void, 0.68)]:

        def eyering(a, r):
            u = (r * cos(a) - 0.8) / 14.1
            t = r * sin(a) / ((1 - u * u) * (5.2 if sin(a) > 0 else 4.1))
            return eye(u, min(0.987, max(-0.987, t)), b)

        grid(
            "Iris",
            [[eyering(a, r) for a in angles(42)] for r in seq(0.01, rad, 8)],
            m,
            True,
            flip=k > 0,
        )
    oval(
        "Reflejo", eye(-k * 0.18, 0.41, 1.01), (0.00086, 0.00048, 0.00086), cream, 12, 8
    )
    for j in [-1, 1]:
        line(
            "Párpado",
            [eye(u, j, 0.74) for u in seq(-1, 1, 42)],
            0.00122 if j > 0 else 0.00093,
            skin,
        )
        line(
            "Pestañas",
            [eye(u, j * 0.89, 1.32) for u in seq(-0.91, 0.99, 36)],
            0.00058 if j > 0 else 0.00026,
            hide if j > 0 else crease,
        )
        line(
            "Surco",
            [eye(u, j * 1.63, 0.67) for u in seq(-0.7, 0.86, 24)],
            0.00037,
            crease,
        )
    brows = []
    for i in range(116):
        u = random.random()
        x = 12 + 40 * u
        z = 10.6 + 5.4 * sin(u * 3.1) + random.uniform(-2.2, 2.1)
        brows.append(
            [
                face(k * x, z, 1.1),
                face(k * (x + 3), z + 1.6, 1.8),
                face(k * (x + 6), z + 1.65 - 4 * u, 1),
            ]
        )
    tube("Ceja", brows, 0.00054, hair, 4)


def mouth(u, t, d=0):
    z = (
        -58
        - 2.6 * u * u
        + 0.79 * cos(u * 5)
        + (1 - u * u) * t * (4.4 if t < 0 else 4.6 - 0.99 * cos(u * 8))
    )
    return face(25 * u, z, 0.73 + (1 - u * u) * (4.1 - 3.1 * t * t) + d)


grid(
    "Boca", [[mouth(u, t) for u in seq(-0.999, 0.999, 50)] for t in seq(-1, 1, 16)], lip
)
line("Comisura", [mouth(u, 0, 0.4) for u in seq(-1, 1, 58)], 0.00068, hide)


def hairpoint(a, t, h=0):
    aa = abs((a + pi) % (pi * 2) - pi)
    edge = interp(
        [
            (0, 62),
            (0.38, 67),
            (0.75, 56),
            (0.92, 39),
            (1.17, 23),
            (1.28, -4),
            (1.37, 7),
            (1.66, 9),
            (1.97, -23),
            (2.47, -54),
            (3.16, -57),
        ],
        aa,
    )[0]
    z = edge + (113 - edge) * sin(t * pi / 2)
    a = a - 0.5 * t - 0.15 * sin(pi * t)
    bulge = (9 + 8 * max(0, cos(a)) * abs(sin(pi * t)) ** 0.7) * (1 - 0.96 * t**5)
    X, Y, Z = hpnt(a, z, bulge + h)
    return (X - 0.009 * t, Y + 0.004 * t, Z + 0.001 * (h + 12) * sin(t * pi * 0.5))


grid(
    "Cabello",
    [[hairpoint(a, t) for a in angles(120)] for t in seq(0, 1, 44)],
    hair,
    True,
    True,
)


def choose(p):
    return 2 if random.random() < p else int(random.random() < 0.32)


strands = [[], [], []]
for i in range(500):
    a = random.uniform(-pi, pi)
    g = choose(0.17 if 1 < abs(a) < 1.9 else 0.039)
    u = random.uniform(0.024, 0.83)
    v = random.uniform(0.39, 0.98)
    strands[g].append(
        [hairpoint(a + 0.033 * sin(t * 7 + a * 2), t, v) for t in seq(0.002, u, 15)]
    )
for j, m in enumerate([hair, lightHair, salt]):
    tube("Mechones", strands[j], 0.00039 if j != 2 else 0.00024, m, 4)


def barb(a, u, d=0):
    q = abs(a)
    top = interp(
        [
            (0, -70),
            (0.26, -76),
            (0.47, -67),
            (0.659, -48),
            (1.02, -35),
            (1.277, -4),
            (1.42, -9),
            (1.55, -71),
        ],
        q,
    )[0]
    bot = -110 + 28 * (q / 1.55) ** 2
    z = top + (bot - top) * u
    X, Y, Z = hpnt(a, z, 0.45 + 3.75 * sin(u * 2.35) + d)
    return (X, Y, Z - 0.004 * u)


grid(
    "Barba corta",
    [[barb(a, u) for a in seq(-1.51, 1.51, 98)] for u in seq(0, 1, 32)],
    beard,
    flip=True,
)
fibres = [[], [], []]
for i in range(1850):
    a = random.uniform(-1.49, 1.49)
    t = random.uniform(-0.026, 0.965)
    v = random.uniform(0.062, 0.194)
    fibres[choose(0.2)].append(
        [
            barb(a - 0.022 * a * j, t + v * j, 1.1 * sin(pi * j) + 0.36)
            for j in [0, 0.45, 1]
        ]
    )


def moustache(k, u, t, d):
    x = 1 + u * 30
    z = -43.4 - 14 * u**1.65 - (10 + 2 * u) * t
    return face(k * (x + 3 * t), z, 1.1 + 3 * sin(pi * t) + d)


for k in [-1, 1]:
    grid(
        "Bigote",
        [[moustache(k, u, t, 0) for u in seq(0, 1, 44)] for t in seq(0, 1, 12)],
        beard,
        flip=k > 0,
    )
    for i in range(253):
        u = random.random()
        fibres[choose(0.131)].append(
            [
                moustache(k, u, t, random.uniform(0.26, 0.83))
                for t in seq(0, random.uniform(0.88, 1.08), 6)
            ]
        )
for j, m in enumerate([hair, lightHair, salt]):
    tube("Vello", fibres[j], 0.00041 if j != 2 else 0.00026, m, 4)
P = None

P = O["Bentor"]
for o in O["Bentor"].children:
    if o.name.startswith("Cuello") and not o.name.startswith("Cuello alto"):
        o.scale.x = 0.865
        o.location.y = 0.015
    if o.name.startswith("Ojo"):
        o.data.materials[0].node_tree.nodes.get("Principled BSDF").inputs[
            "Base Color"
        ].default_value = (0.42, 0.34, 0.275, 1)
for k in [-1, 1]:
    for j in [0, 1]:
        line(
            "Línea de expresión",
            [
                face(k * (17 + t * 31), -5 - 3 * sin(pi * t) - j * 2 + 1.9 * t, 0.22)
                for t in seq(0, 1, 25)
            ],
            0.00034,
            crease,
            4,
        )
        line(
            "Sien",
            [face(k * (45 + 10 * t), 1 - 3 * j - t * 6, 0.32) for t in seq(0, 1, 14)],
            0.00026,
            crease,
            4,
        )
for j in range(3):
    line(
        "Frente",
        [
            face(
                t,
                28 + j * 7 + 1.5 * sin(t * 0.097 + j * 0.58) + 0.51 * sin(0.23 * t),
                0.19,
            )
            for t in seq(-34 + j * 2, 36 - j * 3, 45)
        ],
        0.00026,
        crease,
        5,
    )


def grain(m, scale, dist, strength):
    nt = m.node_tree
    p = nt.nodes.get("Principled BSDF")
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = 3
    n.location = (-720, 0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = dist
    bump.location = (-415, 0)
    nt.links.new(n.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], p.inputs["Normal"])


grain(skin, 144, 0.00032, 0.38)
grain(bpy.data.materials["Cuero de tabaco"], 106, 0.0013, 0.62)
grain(bpy.data.materials["Arena"], 185, 0.0007, 0.55)
grain(bpy.data.materials["Sarga"], 124, 0.0009, 0.4)
P = None
# Fondo curvo de estudio y carriles de luz
floor = O["ENV_floor"].data.materials[0]
rows = [
    [(x, 4.1 + 2.4 * sin(a), -0.0007 + 2.4 * (1 - cos(a))) for x in [-15, 15]]
    for a in seq(0, pi / 2, 36)
]
grid("ENV_ciclorama", rows + [[(-15, 6.5, 9), (15, 6.5, 9)]], floor)
strip = mat("Luz de box", (0.52, 0.725, 1), 0.31, 0, 2.1)
for k in [-1, 1]:
    for i in range(3):
        box(
            "ENV_luz",
            (k * (5.14 + 0.26 * i), 6.43, 2.45),
            (0.071, 0.064, 4.6),
            strip,
            0.016,
            (0, k * 0.46, 0),
        )
for i in [-1, 1]:
    box("ENV_carril", (0.48 + i * 4.74, 0, 0.001), (0.038, 8, 0.002), gold)
s.view_settings.look = (
    "AgX - " if bpy.app.version < (5, 0, 0) else ""
) + "Medium High Contrast"
s.eevee.taa_render_samples = 32

P = O["Bentor"]
skin = bpy.data.materials["Piel"]
nt = skin.node_tree
p = nt.nodes.get("Principled BSDF")
n = nt.nodes.new("ShaderNodeTexNoise")
n.inputs["Scale"].default_value = 56
n.inputs["Detail"].default_value = 5
n.location = (-735, 327)
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.location = (-472, 341)
ramp.color_ramp.elements[0].position = 0.235
ramp.color_ramp.elements[0].color = (0.376, 0.151, 0.083, 1)
ramp.color_ramp.elements[1].position = 0.75
ramp.color_ramp.elements[1].color = (0.467, 0.209, 0.118, 1)
nt.links.new(n.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
p.inputs["Roughness"].default_value = 0.605
p.inputs["Subsurface Weight"].default_value = 0.065
p.inputs["Subsurface Scale"].default_value = 0.004
subtle = mat("Pliegue suave", (0.33, 0.127, 0.072), 0.63)
for o in P.children:
    if o.name.startswith(("Sien", "Línea de expresión", "Frente", "Surco")):
        o.data.materials[0] = subtle
    if o.name.startswith("Cuello alto"):
        o.scale.x = 0.885
        o.scale.y = 0.891
    if o.name.startswith(("Mechones", "Cabello")):
        for v in o.data.vertices:
            x, y, z = v.co
            u = max(0, min(1, (z - 1.729) / 0.07))
            v.co.x += 0.014 * u
            v.co.z += 0.003 * sin(91 * x + 18 * z) * u + 0.003 * sin(
                55 * x + 14 * z
            ) * min(1, max(0, (-y - 0.018) * 23))
        o.data.update()
for m in [hair, lightHair, salt]:
    m.node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value = 0.78
random.seed(26)
for k in [-1, 1]:

    def eye2(u, t, d=0):
        v = max(0, 1 - u * u)
        z = -1.3 + 1.6 * u + t * v * (5.2 if t > 0 else 4.1)
        return face(k * (30 + 14.1 * u), z, d + v * (5.7 - 2 * t * t) + 0.64)

    def lid(u, t):
        v = 1 - u * u
        a = Vector(eye2(u, 0.72, 1.67))
        b = Vector(face(k * (30 + 14.1 * u), -1.3 + 1.6 * u + 10.42 * v, 0.05))
        z = a.lerp(b, t)
        z.y -= 0.0026 * sin(pi * t) * v
        return z

    grid(
        "Pliegue del párpado",
        [[lid(u, t) for u in seq(-0.995, 0.995, 34)] for t in seq(0, 1, 10)],
        skin,
        flip=k < 0,
    )
    line("Línea de agua", [lid(u, 0) for u in seq(-0.95, 0.99, 32)], 0.00058, hair)
    paths = []
    for i in range(176):
        a = k * random.uniform(0.32, 1.358)
        st = random.uniform(-0.041, 0.005)
        paths.append(
            [
                hairpoint(a + 0.06 * k * sin(pi * t), t, random.uniform(0.52, 1.21))
                for t in seq(st, random.uniform(0.13, 0.5), 9)
            ]
        )
    tube("Entradas", paths, 0.00035, hair, 4)
# Mantener la coronilla y bajar el mentón unos dos centímetros.
bpy.context.view_layer.update()
for o in list(P.children):
    if (
        o.type == "MESH"
        and min((o.matrix_local @ Vector(v)).z for v in o.bound_box) > 1.55
    ):
        for v in o.data.vertices:
            x, y, z = v.co
            v.co = (x * 1.117, y * 1.067, 1.796 + (z - 1.796) * 1.087)
        o.data.update()
for nm, *_ in drivers:
    for o in O[nm].children:
        if o.name.startswith(("Cuello", "Pliegue del", "Línea de agua", "Entradas")):
            continue
        if max((o.matrix_local @ Vector(v)).z for v in o.bound_box) < 1.511:
            o.location.x *= 0.929
            o.scale.x *= 0.929
P = None
# El capó, los faros y sus molduras siguen la curvatura de la misma nariz.
for name, x, y, a, L, w, h, wb, r in cars:
    for o in O[name].children:
        if o.type != "MESH" or o.name.startswith(("Splitter", "Labio", "Fondo")):
            continue
        for v in o.data.vertices:
            x, y, z = o.location + v.co
            if y < -L + 0.32:
                t = min(1, max(0, (-y - L + 0.32) / 0.32))
                v.co.z -= (
                    t**2
                    * (0.035 if name == "Siroco_RS" else 0.059)
                    * max(0, (z - 0.23) / 0.49)
                )
                v.co.y += (
                    t * t * (0.055 if name == "Siroco_RS" else 0.094) * (x / 0.872) ** 4
                )
        o.data.update()

# Genera cuatro GLB de estudio sin cámaras ni luces, centrados por separado.

out = Path(__file__).resolve().parent
bpy.context.view_layer.update()
for name, *_ in cars + drivers:
    root = O[name]
    loc, rot = root.location.copy(), root.rotation_euler.copy()
    try:
        root.location = (0, 0, 0)
        root.rotation_euler = (0, 0, 0)
        bpy.ops.object.select_all(action="DESELECT")
        for o in [root, *root.children_recursive]:
            o.select_set(True)
        bpy.context.view_layer.update()
        bpy.ops.export_scene.gltf(
            filepath=str(out / (name + ".glb")),
            export_format="GLB",
            use_selection=True,
            export_apply=True,
            export_animations=False,
            export_yup=True,
        )
    finally:
        root.location, root.rotation_euler = loc, rot
bpy.ops.object.select_all(action="DESELECT")
bpy.context.view_layer.update()
