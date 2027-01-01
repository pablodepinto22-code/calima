"""Rebufo · geometría construida en Higgsfield 3D Jutsu.
Reproducción para una escena vacía en Blender, escala en metros.
"""

import math, random
from pathlib import Path
from math import sin, cos, pi, sqrt, exp, atan2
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
    wheels(name, w, wb, r, name == "Nacar_R")
P = None
O["Nacar_R"].location.x = 2.95
O["Nacar_R"].rotation_euler.z = -0.49
O["Bentor"].location.x = 0.16
O["Polvo"].location.x = 0.875
O["LGT_key"].data.shadow_soft_size = 1.38
lamp("LGT_rim", (1, 2.4, 4.7), 2800, (0.72, 0.84, 1), 1.71)
s.world.color = (0.106, 0.13, 0.177)
s.camera.data.lens = 45
look(s.camera, (0.43, 0, 0.81))


def sat(v):
    return max(0, min(1, v))


def smooth(v):
    u = sat(v)
    return u * u * (3 - 2 * u)


def bell(v):
    return exp(-v * v)


def curve(name, path, r, m):
    return line(name, path, r, m, 8)


def plate(name, fn, m, nu=44, nv=10, flip=False):
    return grid(
        name, [[fn(u, v) for u in seq(-1, 1, nu)] for v in seq(-1, 1, nv)], m, flip=flip
    )


fog = mat("Ámbar", (0.98, 0.31, 0.05), 0.2, 0.19, 1.3)
for name, x, y, a, L, w, h, wb, r in cars:
    P = O[name]
    gt = name == "Nacar_R"
    paint = pearl if gt else blue
    accent = red if gt else gold
    radius = r + 0.031
    base = 0.127 if gt else 0.146

    # El contorno de la planta, el corte de rueda y los nervios de ambas aletas.
    def arc(u):
        return 0.094 * u * u + 0.058 * u**6 + 0.134 * (1 - sqrt(max(0, 1 - u * u)))

    def width(t):
        return w - 0.067 * (1 - bell((abs(t) - wb) / 0.658)) - 0.023 * bell(t / 0.58)

    def sill(t):
        d = abs(abs(t) - wb)
        return base + smooth((radius + 0.028 - d) / 0.028) * (
            r - base + sqrt(max(0, radius**2 - d * d))
        )

    def side(t, f, k, out=0):
        b = sill(t)
        z = rail(t, 1)
        inset = (0.058 * (1 - f) ** 2 + 0.017 * bell((f - 0.44) / 0.23)) * (
            1 - 0.79 * smooth((b - base) / 0.14)
        )
        return (k * (width(t) - inset - 0.052 * f**8 + out), t, b + (z - b) * f)

    def rail(t, u):
        # La altura se calcula de forma continua en el borde y en el centro.
        front = smooth((-t - 0.59) / (L - 0.59))
        rear = smooth((t - 0.97) / (L - 0.97))
        middle = (
            (0.815 if gt else 0.854)
            + 0.04 * t
            - (0.176 if gt else 0.154) * front
            - 0.076 * rear
        )
        ridge = (0.199 if gt else 0.127) * bell((t + wb) / 0.613) + 0.087 * bell(
            (t - wb) / 0.583
        )
        return (
            middle
            + ridge * bell((abs(u) - 0.834) / 0.206)
            - 0.033 * u**8
            - 0.028 * bell((abs(u) - 0.464) / 0.129) * front
        )

    def hood(t, u, d=0):
        y = t - (1 if t > 0 else -1) * arc(u) * smooth(
            (abs(t) - wb - 0.075) / (L - wb - 0.075)
        )
        return ((width(y) - 0.052) * u, y, rail(y, u) + d)

    # Piel superior y hombros. La sección transversal redondea la unión con el lateral.
    us = [sin(a) for a in seq(-pi / 2, pi / 2, 100)]
    ts = sorted(
        set(
            seq(-L, L, 178)
            + [
                k * wb + j * (radius + 0.028 * (i / 12))
                for i in range(13)
                for k in [-1, 1]
                for j in [-1, 1]
            ]
            + [
                k * wb + radius * sin(a)
                for k in [-1, 1]
                for a in seq(-pi / 2, pi / 2, 46)
            ]
        )
    )
    rows = []
    for t in ts:
        row = [hood(t, u) for u in us]
        y = row[-1][1]
        rows.append(
            [side(y, f, -1) for f in seq(0, 1, 20)[:-1]]
            + row
            + [side(y, f, 1) for f in seq(1, 0, 20)[1:]]
        )
    grid("Costados y capó", rows, paint)

    # Paragolpes curvos en planta y en sección. El labio cae hacia el fondo plano.
    def bumper(u, v, k=-1, d=0):
        xx, y, z = hood(k * L, u)
        edge = side(y, v, 1)[0]
        inset = smooth((abs(u) - 0.84) / 0.16)
        x = xx + (1 if u > 0 else -1) * inset * (edge - width(y) + 0.052)
        dz = z - base
        fall = (1 - v) ** 0.665
        push = (0.116 if k < 0 else 0.058) * (
            sin(v * pi * 0.714) ** 1.5 - sin(pi * 0.714) ** 1.5 * v**7
        )
        push += 0.014 * bell((v - 0.084) / 0.1)
        return (
            x,
            y + k * (push * (1 - inset) + d),
            z - dz * (fall * (1 - inset) + (1 - v) * inset),
        )

    for k in [-1, 1]:
        grid(
            "Faldón envolvente",
            [[bumper(u, v, k) for u in us] for v in seq(0, 1, 36)],
            paint,
            flip=k > 0,
        )
        rows = []
        for off, drop in [
            (-0.12, -0.033),
            (0.049, -0.033),
            (0.055, -0.008),
            (0.052, 0.006),
            (-0.035, 0.004),
        ]:
            rows.append(
                [
                    (x * 1.014, y + k * off, z + drop)
                    for x, y, z in [bumper(u, 0, k) for u in us]
                ]
            )
        grid("Labio curvado", rows, black, flip=k > 0)
        curve(
            "Filete del divisor",
            [
                (x * 1.014, y + k * 0.055, z - 0.014)
                for x, y, z in [bumper(u, 0, k) for u in us]
            ],
            0.0048,
            accent,
        )
    box(
        "Suelo de carbono",
        (0, 0, base - 0.009),
        (1.32, L * 2 - 0.151, 0.052),
        black,
        0.025,
    )
    for k in [-1, 1]:
        for ax in [-1, 1]:
            arcT = [t for t in ts if abs(t - ax * wb) <= radius + 0.0281]
            edge = [side(t, 0, k) for t in arcT]
            curve("Paso de rueda", edge, 0.0095, paint)
            grid(
                "Bóveda de rueda",
                [edge, [(k * 0.637, y, z) for x, y, z in edge]],
                void,
                flip=k > 0,
            )
        mid = wb - radius - 0.029
        grid(
            "Estribo",
            [
                [side(t, f, k, d) for t in seq(-mid, mid, 60)]
                for f, d in [
                    (0, -0.08),
                    (0, 0.039),
                    (0.04, 0.04),
                    (0.073, 0.008),
                    (0.087, -0.001),
                ]
            ],
            black,
            flip=k < 0,
        )
        curve(
            "Arista",
            [side(t, 0.052, k, 0.03) for t in seq(-mid, mid, 62)],
            0.004,
            accent,
        )
    # Habitáculo lenticular ancho en la base y estrecho en la corona.
    A, B = (-1.094, 1.745) if gt else (-1.168, 1.729)

    def canopy(t, u, d=0):
        amp = sin(pi * max(0.0001, min(0.9999, t))) ** (1.34 if gt else 1.14)
        v = A + (B - A) * t + (0.29 - 0.579 * t) * u * u
        width0 = (0.808 if gt else 0.787) - (0.209 if gt else 0.178) * amp
        z0 = rail(v, 0.85 * u) - 0.015 + (0.03 * u * u + 0.025 * u**8) * (1 - amp)
        roofH = z0 + (h - z0) * amp
        return (u * width0, v, roofH - (0.043 + 0.045 * amp) * u**2 - 0.036 * u**8 + d)

    def flank(t, v, k, d=0):
        x, y, z = canopy(t, 1)
        lo = rail(y, 0.92) - 0.041
        return (
            k * ((1 - v) * 0.828 + x * v + 0.026 * sin(pi * v) + d),
            y,
            lo + (z - lo) * v,
        )

    grid(
        "Cristal panorámico",
        [[canopy(t, u) for u in seq(-1, 1, 48)] for t in seq(0, 1, 88)],
        glass,
    )
    grid(
        "Techo de doble curva",
        [
            [
                canopy((0.343 - 0.048 * u * u) + v * (0.312 + 0.113 * u * u), u, 0.004)
                for u in seq(-1, 1, 54)
            ]
            for v in seq(0, 1, 28)
        ],
        black if gt else paint,
    )
    for k in [-1, 1]:
        grid(
            "Vidrio lateral",
            [[flank(t, v, k) for t in seq(0, 1, 84)] for v in seq(0, 1, 20)],
            glass,
            flip=k < 0,
        )
        curve(
            "Marco de luna",
            [canopy(t, k, 0.004) for t in seq(0.045, 0.943, 68)],
            0.022,
            paint,
        )
        # Marcos oblicuos y montantes fundidos con las aletas.
        for i in [0, 1]:

            def end(v):
                return 0.098 + 0.208 * v**1.45 if not i else 0.838 - 0.182 * v**1.56

            grid(
                "Montante",
                [
                    [
                        flank((1 - u) * i + u * end(v), v, k, 0.006)
                        for u in seq(0, 1, 18)
                    ]
                    for v in seq(0, 1, 22)
                ],
                paint,
                flip=(k < 0) != bool(i),
            )
            curve(
                "Perfil de ventana",
                [flank(end(v), v, k, 0.009) for v in seq(0, 1)],
                0.009,
                black,
            )
        curve(
            "Pilar central",
            [flank(0.587 - 0.046 * v, v, k, 0.004) for v in seq(0, 1)],
            0.015,
            black,
        )
        curve(
            "Base de luna",
            [flank(t, 0.192, k, 0.008) for t in seq(0.108, 0.85, 42)],
            0.009,
            steel,
        )
        curve(
            "Soporte de espejo",
            [
                (k * 0.81, -0.535, 0.86),
                (k * 0.944, -0.587, 0.925),
                (k * 0.981, -0.566, 0.94),
            ],
            0.019,
            black,
        )
        oval(
            "Carcasa de espejo", (k * 0.99, -0.565, 0.94), (0.107, 0.086, 0.049), paint
        )
        oval("Espejo", (k * 0.99, -0.514, 0.94), (0.094, 0.046, 0.039), steel)

    # Ópticas lenticulares y entradas moldeadas sobre la misma superficie.
    def patch(name, F, fill, border, reverse=False, roundness=0.42):
        def section(x):
            return max(0.003, 1 - abs(x) ** (1 / roundness)) ** roundness

        def strip(u, v):
            return F(u * 0.972, 0.914 * v * section(u), 0.009)

        plate(name, strip, fill, 64, 16, reverse)
        grid(
            "Bisel " + name,
            [
                [
                    F(
                        signpow(cos(a), roundness) * w1,
                        signpow(sin(a), roundness) * w1,
                        d,
                    )
                    for a in angles(104)
                ]
                for w1, d in [
                    (1.018, 0.001),
                    (0.999, 0.014),
                    (0.961, 0.021),
                    (0.911, 0.019),
                    (0.897, 0.007),
                ]
            ],
            border,
            True,
            flip=reverse,
        )

    def intake(u, v, d):
        return bumper(
            u * (0.516 if gt else 0.583) * (1 - v * (0.097 if gt else -0.095)),
            0.343 + 0.274 * v - 0.041 * (1 - u * u),
            -1,
            d,
        )

    patch("Parrilla", intake, void, black)
    tube(
        "Rejilla",
        [
            [intake(u, v, 0.013) for u in seq(-0.872, 0.872, 36)]
            for v in seq(-0.71, 0.71, 7)
        ],
        0.0037,
        steel,
    )
    tube(
        "Puntales",
        [
            [intake(u, v, 0.013) for v in seq(-0.67, 0.67, 12)]
            for u in seq(-0.84, 0.84, 18)
        ],
        0.002,
        black,
    )
    for k in [-1, 1]:

        def duct(u, v, d):
            return bumper(
                k
                * ((0.754 if gt else 0.773) + (0.16 if gt else 0.123) * u - 0.014 * v),
                0.337 + 0.229 * v + 0.069 * u,
                -1,
                d,
            )

        patch("Conducto", duct, void, black, k < 0, 0.354)
        tube(
            "Deflectores",
            [
                [duct(u, v, 0.017) for u in seq(-0.871, 0.836, 18)]
                for v in [-0.46, 0, 0.46]
            ],
            0.008,
            steel,
        )
        if not gt:
            p = duct(0.217, -0.029, 0.026)
            oval("Auxiliar", p, (0.039, 0.028, 0.038), steel)
            oval(
                "Haz ámbar",
                (p[0] + k * 0.009, p[1] - 0.016, p[2]),
                (0.027, 0.02, 0.027),
                fog,
            )

        def light(u, v, d):
            t = 0.713 + u * (0.214 if gt else 0.224)
            q = (
                0.814
                + u * (0.126 if gt else 0.075)
                + v * (0.068 if gt else 0.104) * (1 - 0.18 * u)
            )
            x, y, z = bumper(k * t, q, -1, d * 0.76)
            return (x + d * 0.4 * k, y, z + d * 0.68)

        patch("Óptica", light, black, steel, k < 0, 0.61 if gt else 0.466)
        for ii in range(2 if gt else 1):
            curve(
                "Firma LED",
                [
                    light(u, 0.54 - ii * 0.66 - 0.43 * ((u + 0.05) ** 6), 0.022)
                    for u in seq(-0.84, 0.84, 41)
                ],
                0.0059 if gt else 0.008,
                led,
            )
        if not gt:
            for t in [-0.48, 0.126, 0.51]:
                pp = Vector(light(t, -0.163, 0.015))
                oval("Lente", pp, (0.022, 0.011, 0.016), steel)
                oval(
                    "Foco",
                    pp + Vector((k * 0.002, -0.006, 0.006)),
                    (0.012, 0.009, 0.012),
                    led,
                )
        # Molduras, costura de las puertas y línea ascendente del difusor.
        curve(
            "Junta de puerta",
            [
                side(t, f, k, 0.002)
                for a0, b0, a1, b1 in [
                    (-0.755, 0.95, -0.748, 0.48),
                    (-0.748, 0.48, -0.68, 0.161),
                    (-0.68, 0.161, -0.61, 0.122),
                    (-0.61, 0.122, 0.52, 0.121),
                    (0.52, 0.121, 0.644, 0.207),
                    (0.644, 0.207, 0.714, 0.91),
                ]
                for t, f in [
                    (a0 + (a1 - a0) * i, b0 + (b1 - b0) * i) for i in seq(0, 1, 16)[:-1]
                ]
            ],
            0.0034,
            void,
        )
        curve(
            "Tirador",
            [side(t, 0.786, k, 0.008) for t in seq(0.423, 0.593, 12)],
            0.012,
            black,
        )
        end = wb - radius - 0.084

        def scoop(u, v, d):
            t = end - 0.178 + 0.161 * u + 0.086 * v
            return side(t, 0.395 + 0.218 * v + 0.123 * u, k, d)

        if gt:
            patch("Toma de freno", scoop, black, steel, k < 0, 0.61)
        for z, rad, m in [(0, 0.011, black), (0.041, 0.005, accent)]:
            curve(
                "Línea de tensión",
                [
                    side(
                        t,
                        0.133 + z + 0.42 * ((t + 0.837) / (end + 0.837)) ** 2.87,
                        k,
                        0.006,
                    )
                    for t in seq(-0.83, end, 56)
                ],
                rad,
                m,
            )
        curve(
            "Junta del capó",
            [
                hood(t, k * (0.451 + 0.147 * (t + L)), 0.002)
                for t in seq(-L + 0.065, -1.03, 42)
            ],
            0.0035,
            black,
        )

        def vent(u, v, d):
            return hood(
                (-1.685 if gt else -1.533) + (0.225 if gt else 0.135) * u,
                k * (0.512 + 0.052 * u + 0.061 * v),
                d,
            )

        patch("Extractor", vent, void, black, k > 0, 0.57)
        tube(
            "Lamas",
            [
                [vent(u, v, 0.012) for v in seq(-0.76, 0.76, 9)]
                for u in seq(-0.6, 0.6, 5)
            ],
            0.005,
            steel,
        )

        def back(u, v, d):
            return bumper(k * (0.518 + 0.388 * u), 0.743 + 0.098 * v + 0.073 * u, 1, d)

        patch("Piloto", back, black, steel, k > 0)
        for v in [-0.27, 0.28]:
            curve(
                "Freno",
                [back(u, v, 0.019) for u in seq(-0.841, 0.858, 38)],
                0.009,
                tail,
            )
        for dx in [0.49, 0.619] if gt else [0.618]:
            line(
                "Escape",
                [(dx * k, L - 0.14, 0.235), (dx * k, L + 0.059, 0.235)],
                0.058,
                alloy,
                24,
            )
            line(
                "Salida",
                [(dx * k, L + 0.058, 0.235), (dx * k, L + 0.061, 0.235)],
                0.048,
                void,
                24,
            )
        if gt:
            line(
                "Soporte alerón",
                [(k * 0.505, 1.66, 0.88), (k * 0.505, 1.86, 1.042)],
                0.022,
                black,
            )
    if gt:
        grid(
            "Ala",
            [
                [
                    (
                        u * 0.936,
                        1.861 + v,
                        1.04 + 0.04 * u * u - 0.051 * v + 0.019 * sin((v + 0.11) * 14),
                    )
                    for u in seq(-1, 1, 54)
                ]
                for v in seq(-0.11, 0.11, 10)
            ],
            black,
        ).modifiers.new("Espesor", "SOLIDIFY").thickness = 0.019
        for k in [-1, 1]:
            box(
                "Deriva",
                (0.934 * k, 1.86, 1.078),
                (0.016, 0.253, 0.098),
                black,
                0.007,
                (0.09, 0, 0),
            )
    else:
        curve(
            "Cola de pato",
            [hood(L - 0.081, u, 0.021) for u in seq(-0.878, 0.878, 58)],
            0.033,
            black,
        )
    for dx in seq(-0.4, 0.4, 5):
        box("Difusor", (dx, L - 0.038, 0.177), (0.016, 0.259, 0.162), black, 0.005)
    P = None


s.camera.location = (0.18, -11.6, 1.87)
s.camera.data.lens = 41
look(s.camera, (0.22, 0.05, 0.81))
s.world.color = (0.188, 0.204, 0.259)
O["LGT_key"].location = (-4.6, -2.61, 4.7)
O["LGT_key"].data.energy = 1250
O["LGT_rim"].data.energy = 1600
O["LGT_fill"].data.energy = 670
O["LGT_fill"].location = (3.9, -4.12, 3.8)
O["Siroco_RS"].rotation_euler.z = -0.49
O["Siroco_RS"].location.x = -2.045
O["Nacar_R"].rotation_euler.z = -0.51
O["Nacar_R"].location.x = 2.963
O["Nacar_R"].location.y = 0.66
O["Bentor"].location = (0.018, -1.45, 0)
O["Polvo"].location = (0.841, -1.11, 0)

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
head = [
    (-111, 0, -49, 14, 17),
    (-106, 0, -42, 30, 36),
    (-96, 0, -26, 45, 57),
    (-84, 0, -13, 55, 66),
    (-68, 0, -4, 61, 75),
    (-42, 0, 3, 64, 78),
    (-25, 0, 6, 69, 82),
    (-11, 0, 8, 72, 83),
    (1, 0, 8, 71, 81),
    (14, 0, 7, 72, 85),
    (39, 0, 8, 73, 86),
    (63, 0, 10, 71, 82),
    (86, 0, 10, 60, 71),
    (104, 0, 9, 38, 47),
    (112, 0, 9, 14, 16),
    (113, 0, 9, 0.5, 0.5),
]


def ga(a, b):
    return exp(-a * a - b * b)


def face(x, z, d=0):
    _, y, w, h = interp(head, z)
    q = abs(x)
    depth = h * max(0, 1 - (q / w) ** 2.23) ** 0.48
    t = (
        6 * ga((q - 31) / 19, (z - 1) / 10)
        - 4 * ga((q - 39) / 22, (z + 19) / 16)
        - 5.8 * ga((q - 26) / 24, (z - 11) / 8)
    )
    t -= (
        16 * ga(q / 10, (z + 16) / 24)
        + 19 * ga(q / 11, (z + 32) / 9)
        + 10 * ga((q - 12) / 6, (z + 35) / 5.8)
    )
    t -= 6 * ga(q / 25, (z + 52) / 16) + 1.2 * ga((q - 4) / 2.8, (z + 46) / 7)
    t += 1.4 * ga((q - 34) / 12, (z + 49) / 19) + 1.56 * ga(
        (q - 22 + 0.43 * (z + 49)) / 2.7, (z + 49) / 14
    )
    t -= 2 * ga(q / 18, (z + 90) / 9)
    t += 2 * ga(q / 17, (z + 72) / 3) + 1.12 * ga(
        (q - 4 - 0.22 * (z - 21)) / 1.3, (z - 20) / 9
    )
    t += 1.24 * ga((q - 30) / 13, (z + 9 - 0.013 * (q - 30) ** 2) / 1.44)
    t -= 0.74 * ga((q - 32) / 16, (z + 12) / 3)
    t += 0.85 * ga((q - 17) / 1.7, (z + 34) / 6)
    for j in range(3):
        t += 0.34 * ga(
            x / 39,
            (z - 29 - 7 * j - 0.83 * sin(x * 0.14 + j * 0.76) - 0.45 * sin(0.35 * x))
            / 0.81,
        )
    return x * 0.001, (y - depth + t - d) * 0.001, 1.677 + z * 0.001


def hpnt(a, z, d=0):
    _, y, w, h = interp(head, z)
    x = w * signpow(sin(a), 0.84)
    if cos(a) > 0:
        X, Y, Z = face(x, z)
        return (X + d * 0.001 * sin(a), Y - d * 0.001 * cos(a), Z)
    return ((x + d * sin(a)) * 0.001, (y - (h + d) * cos(a)) * 0.001, 1.677 + z * 0.001)


# Color por vértice, con transición desde las mejillas hasta la zona de afeitado.
dermis = mat("Tez Bentor", (0.46, 0.22, 0.123), 0.59)
nt = dermis.node_tree
attr = nt.nodes.new("ShaderNodeVertexColor")
attr.layer_name = "Pigmento"
attr.location = (-548, 260)
shader = nt.nodes.get("Principled BSDF")
nt.links.new(attr.outputs["Color"], shader.inputs["Base Color"])
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 138
noise.location = (-730, -161)
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Distance"].default_value = 0.00034
bump.inputs["Strength"].default_value = 0.4
bump.location = (-429, -162)
nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], shader.inputs["Normal"])
o = grid(
    "Rostro",
    [[hpnt(a, z) for a in angles(256)] for z in seq(-111, 113, 190)],
    dermis,
    True,
    True,
)
layer = o.data.color_attributes.new(name="Pigmento", type="FLOAT_COLOR", domain="POINT")
for v in o.data.vertices:
    x, y, z = v.co * 1000
    z -= 1677
    q = abs(x)
    socket = ga((q - 31) / 19, (z - 1) / 11)
    stubble = smooth((-z - 36 + q * 0.17) / 27)
    flush = ga((q - 39) / 18, (z + 22) / 14) + ga(x / 17, (z + 34) / 10)
    shadow = (
        1
        - 0.56 * socket
        - 0.22 * ga((q - 31) / 14, (z + 8) / 3)
        - 0.44 * ga((q - 24) / 24, (z - 11) / 6)
        - 0.28 * ga((q - 19 + 0.44 * (z + 44)) / 2.9, (z + 44) / 12)
    )
    shadow -= 0.56 * ga((q - 11) / 7, (z + 38) / 3) + 0.29 * ga(x / 17, (z + 41) / 4)
    freckle = random.random()
    val = max(0.18, shadow) * (
        0.958
        + 0.072 * freckle
        - 0.21 * (freckle < 0.044)
        + 0.038 * sin(x * 0.93) * cos(z * 0.41)
    )
    layer.data[v.index].color = (
        val * (0.43 + 0.041 * flush - 0.18 * stubble),
        val * (0.188 - 0.042 * flush - 0.069 * stubble),
        val * (0.107 - 0.024 * flush - 0.035 * stubble),
        1,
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
    line(
        "Narina",
        [
            face(k * (10 + u * 4), -37 + 0.84 * u + 0.79 * (1 - u * u), 0.58)
            for u in seq(-1, 1, 16)
        ],
        0.00108,
        hide,
    )

    def eye(u, t, d=0):
        v = max(0, 1 - u * u)
        z = -1.24 + 0.78 * u + t * v * (4.03 - 0.6 * u if t > 0 else 3.32 + 0.36 * u)
        return face(k * (30.7 + 14.3 * u), z, d + v * (4.8 - 1.6 * t * t) + 0.64)

    grid(
        "Ojo",
        [[eye(u, t) for u in seq(-0.997, 0.997, 44)] for t in seq(-1, 1, 14)],
        sclera,
        flip=k < 0,
    )
    for rad, m, b in [(5.88, black, 0.36), (5.15, iris, 0.48), (2.62, void, 0.68)]:

        def eyering(a, r):
            u = (r * cos(a) - 0.65) / 14.3
            t = (r * sin(a) + 0.32) / (
                (1 - u * u) * (4.04 - 0.6 * u if sin(a) > 0 else 3.32 + 0.36 * u)
            )
            return eye(u, min(0.987, max(-0.987, t)), b)

        grid(
            "Iris",
            [[eyering(a, r) for a in angles(50)] for r in seq(0.01, rad, 10)],
            m,
            True,
            flip=k > 0,
        )
    oval("Brillo", eye(-k * 0.21, 0.48, 1.12), (0.00069, 0.00044, 0.00069), led, 12, 8)
    for j in [-1, 1]:

        def lid(u, t):
            a = Vector(eye(u, j * 0.939, 1.36))
            b = Vector(
                face(
                    k * (30.7 + 14.3 * u),
                    -1.24 + 0.78 * u + j * (1 - u * u) * (9 if j > 0 else 7.24),
                    0.029,
                )
            )
            z = a.lerp(b, t)
            z.y -= 0.0015 * sin(pi * t) * (1 - u * u)
            return z

        grid(
            "Párpado",
            [[lid(u, t) for u in seq(-0.996, 0.996, 46)] for t in seq(0, 1, 12)],
            mat("Párpado tostado", (0.299, 0.104, 0.064), 0.56),
            flip=k * j < 0,
        )
        line(
            "Pestañas",
            [lid(u, 0) for u in seq(-0.98, 0.986, 41)],
            0.00058 if j > 0 else 0.0003,
            hide if j > 0 else crease,
        )
    brows = []
    for i in range(218):
        u = random.random()
        x = 10 + 41 * u
        z = 7.6 + 5.33 * sin(u * 2.88) + random.uniform(-2.87, 2.6) * (1 - 0.52 * u)
        brows.append(
            [
                face(k * x, z, 1.1),
                face(k * (x + 3), z + 1.6, 1.8),
                face(k * (x + 6), z + 1.98 - 4 * u, 1),
            ]
        )
    tube("Ceja", brows, 0.00042, hair, 4)


def mouth(u, t, d=0):
    z = (
        -58
        - 1.57 * u * u
        + 0.48 * cos(u * 5)
        + (1 - u * u) * t * (5.4 if t < 0 else 3.86 - 0.75 * cos(u * 8))
    )
    return face(25.5 * u, z, 0.73 + (1 - u * u) * (3.1 - 2.85 * t * t) + d)


grid(
    "Boca", [[mouth(u, t) for u in seq(-0.999, 0.999, 50)] for t in seq(-1, 1, 16)], lip
)
line("Comisura", [mouth(u, 0, 0.4) for u in seq(-1, 1, 58)], 0.00057, hide)


def hairpoint(a, t, h=0):
    aa = abs((a + pi) % (pi * 2) - pi)
    edge = interp(
        [
            (0, 62),
            (0.22, 65),
            (0.64, 58),
            (0.96, 37),
            (1.17, 25),
            (1.28, -4),
            (1.37, 7),
            (1.66, 9),
            (1.97, -23),
            (2.47, -54),
            (3.16, -57),
        ],
        aa,
    )[0]
    edge += 2.35 * sin(8 * a) + 1.4 * sin(19 * a + 0.8) + 0.73 * sin(44 * a)
    z = edge + (113 - edge) * sin(t * pi / 2)
    a = a + (0.558 * math.tanh((a - 0.34) * 6) - 0.16) * sin(t * 2.7)
    ridge = (1.03 + sin(28 * a + 13 * t + 1.6 * sin(8 * t + a))) * 0.76
    bulge = (2.01 + (5 + 6 * max(0, cos(a))) * abs(sin(pi * t)) ** 0.81 + ridge) * (
        1 - 0.98 * t**5
    )
    X, Y, Z = hpnt(a, z, bulge + h)
    return (
        X - 0.016 * t,
        Y + 0.002 * t,
        Z + 0.001 * (h + 9 + ridge * 1.41) * sin(t * pi * 0.5),
    )


grid(
    "Cabello",
    [[hairpoint(a, t) for a in angles(192)] for t in seq(0, 1, 55)],
    hair,
    True,
    True,
)


def choose(p):
    return 2 if random.random() < p else int(random.random() < 0.32)


strands = [[], [], []]
for i in range(1510):
    a = random.uniform(-pi, pi)
    g = choose(0.29 if 1 < abs(a) < 1.9 else 0.077)
    u = random.uniform(0.133, 0.94)
    v = random.uniform(0.21, 1.3)
    phi = random.uniform(0, 6)
    strands[g].append(
        [
            hairpoint(a + 0.023 * sin(t * 9 + phi), t, v + 1.39 * sin(pi * t / u))
            for t in seq(random.uniform(-0.014, 0.019), u, 12)
        ]
    )
for j, m in enumerate([hair, lightHair, salt]):
    tube("Mechones", strands[j], 0.00032 if j != 2 else 0.00019, m, 4)


def barb(a, u, d=0):
    q = abs(a)
    top = interp(
        [
            (0, -67),
            (0.26, -72),
            (0.47, -62),
            (0.659, -48),
            (1.02, -31),
            (1.277, -4),
            (1.42, -9),
            (1.55, -71),
        ],
        q,
    )[0]
    bot = -110 + 28 * (q / 1.55) ** 2
    z = top + (bot - top) * u
    X, Y, Z = hpnt(a, z, -2.36 + 6.32 * sin(u * 1.82) + d)
    return (X, Y, Z - 0.004 * u)


grid(
    "Barba corta",
    [[barb(a, u) for a in seq(-1.51, 1.51, 128)] for u in seq(0, 1, 32)],
    beard,
    flip=True,
)
fibres = [[], [], []]
for i in range(4160):
    a = random.uniform(-1.49, 1.49)
    t = random.uniform(-0.035, 0.989)
    v = random.uniform(0.052, 0.159)
    delta = random.uniform(-0.014, 0.014)
    fibres[choose(0.189)].append(
        [
            barb(
                a + (-0.042 * a + delta) * j,
                t + v * j,
                1.3 * sin(pi * j) + max(0.32, 2.73 - 7 * t),
            )
            for j in [0, 0.45, 1]
        ]
    )


def moustache(k, u, t, d):
    x = 0.25 + u * 30
    z = -42.4 - 12 * u**1.65 - (12 + 1 * u) * t
    return face(k * (x + 3 * t), z, -0.24 + 3 * sin(pi * t) + d)


for k in [-1, 1]:
    grid(
        "Bigote",
        [[moustache(k, u, t, 0) for u in seq(0, 1, 44)] for t in seq(0, 1, 12)],
        beard,
        flip=k > 0,
    )
    for i in range(350):
        u = random.random()
        fibres[choose(0.107)].append(
            [
                moustache(k, u, t, random.uniform(0.26, 0.86))
                for t in seq(random.uniform(-0.07, 0.15), random.uniform(0.88, 1.21), 6)
            ]
        )
for j, m in enumerate([hair, lightHair, salt]):
    tube("Vello", fibres[j], 0.000348 if j != 2 else 0.000215, m, 4)
bpy.context.view_layer.update()
for o in P.children:
    if min((o.matrix_local @ Vector(v)).z for v in o.bound_box) > 1.55:
        o.scale = (1.073, 1.037, 1.078)
        o.location.z = -0.139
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


P = None
for m in [hair, lightHair, salt]:
    m.node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value = 0.78
for nm, *_ in drivers:
    for o in O[nm].children:
        if o.name.startswith(("Cuello", "Pliegue del", "Línea de agua", "Entradas")):
            continue
        if max((o.matrix_local @ Vector(v)).z for v in o.bound_box) < 1.511:
            o.location.x *= 0.929
            o.scale.x *= 0.929
P = None

# Cuello abierto, canalé y cierre con tirador.
P = O["Bentor"]
for o in list(P.children):
    if o.name.startswith(("Cuello alto", "Solapa", "Tirador")):
        O.remove(o, do_unlink=True)
    elif o.name.startswith(("Cremallera", "Dientes")):
        for v in o.data.vertices:
            v.co.z = 0.94 + (v.co.z - 0.94) * 0.591
        o.data.update()


def opening(t, v):
    x = t * (0.009 + 0.066 * v)
    z = 1.255 + 0.234 * v - 0.012 * t * t * v**5
    y = -0.157 + 0.031 * v**3 + 0.018 * (t * v) ** 2 - 0.009 * sin(v * 4)
    return (x, y, z)


grid(
    "Forro",
    [[opening(t, v) for t in seq(-1, 1, 24)] for v in seq(0, 1, 24)],
    bpy.data.materials["Sarga"],
)
for k in [-1, 1]:

    def lap(u, v):
        x, y, z = opening(k, v)
        x += k * (0.002 + u * (0.011 + 0.067 * sin(v * 2.7)))
        return (
            x,
            y - 0.006 + 0.041 * u * u * v - 0.018 * sin(pi * u),
            z + 0.025 * v**3 - 0.036 * u * sin(pi * v),
        )

    o = grid(
        "Solapa vuelta",
        [[lap(u, v) for u in seq(0, 1, 16)] for v in seq(0, 1, 32)],
        hide,
        flip=k < 0,
    )
    o.modifiers.new("Ribete", "SOLIDIFY").thickness = 0.004
    for u, m, r in [(0, steel, 0.003), (0.92, bpy.data.materials["Pespunte"], 0.00089)]:
        line("Ribete cosido", [lap(u, v) for v in seq(0, 1, 40)], r, m)
box("Tirador", (0, -0.17, 1.247), (0.013, 0.006, 0.029), alloy, 0.002)


def neck(a, t):
    v = abs(a - pi) / pi
    return (
        (0.14 - 0.03 * t) * sin(a),
        -(0.123 - 0.021 * t) * cos(a),
        1.455 + 0.055 * (1 - v) + t * (0.048 - 0.022 * v) + 0.012 * sin(t * pi),
    )


grid(
    "Cuello vuelto",
    [[neck(a, t) for a in seq(0.64, 2 * pi - 0.64, 76)] for t in seq(0, 1, 14)],
    hide,
)
tube(
    "Canalé",
    [[neck(a, t) for a in seq(0.64, 2 * pi - 0.64, 92)] for t in seq(0.02, 0.98, 14)],
    0.0024,
    hide,
    6,
)
P = None
# Desplazar el peso a una pierna y dar a cada manga la curvatura del codo y la muñeca.
bpy.context.view_layer.update()
for nm, *_ in drivers:
    root = O[nm]
    pol = nm == "Polvo"
    root.rotation_euler.z = -0.56 if pol else 0.37
    for o in list(root.children):
        if o.type != "MESH":
            continue
        arm = (
            o.name.startswith(
                ("Manga", "Guante", "Dedo", "Pulgar", "Vivo de manga", "Banda")
            )
            and "pecho" not in o.name
        )
        leg = (
            o.name.startswith(("Bota", "Suela", "Cordones", "Pernera", "Rodillera"))
            or o.name.split(".")[0] == "Costura"
        )
        headpiece = min((o.matrix_local @ Vector(v)).z for v in o.bound_box) > (
            1.505 if pol else 1.544
        )
        local = o.matrix_local.copy()
        for v in o.data.vertices:
            x, y, z = local @ v.co
            k = 1 if x > 0 else -1
            if leg:
                foot = smooth((0.94 - z) / 0.76)
                a = k * foot * (0.251 if k < 0 else 0.094)
                dx = x - 0.112 * k
                x = (
                    0.112 * k
                    + dx * cos(a)
                    - y * sin(a)
                    + k * foot * (0.048 if pol else 0.035)
                )
                y = dx * sin(a) + y * cos(a) + k * foot * (0.087 if pol else -0.115)
                if o.name.startswith(("Bota", "Suela")):
                    x -= k * 0.01 * foot
                if o.name.startswith("Pernera"):
                    y += (
                        0.005
                        * sin(z * 105 + 11 * x + 3 * sin(48 * z))
                        * smooth((0.9 - z) / 0.3)
                    )
            if arm:
                c = smooth((1.44 - z) / 0.31)
                hand = smooth((1.17 - z) / 0.362)
                if not pol and k == -1:
                    # Girar la sección completa del antebrazo junto a su eje.
                    radius = x - k * 0.253
                    theta = 0.487 * smooth((1.195 - z) / 0.138)
                    if z < 1.17:
                        f = 1.17 - z
                        a0 = 0.054 * smooth(f / 0.119)
                        x = k * (0.253 + 0.082 - 0.436 * (f - a0)) + radius * cos(theta)
                        z = 1.17 - 0.836 * f - 0.14 * a0 - k * radius * sin(theta)
                    else:
                        x += k * 0.082 * smooth((1.442 - z) / 0.272)
                    y += 0.043 * c - 0.062 * hand
                else:
                    x += k * (0.037 * c - 0.065 * hand)
                    y += 0.074 * c - 0.039 * hand
                    z += 0.025 * hand
                    if pol and k > 0:
                        y -= 0.084 * hand
                if o.name.startswith("Manga"):
                    a = atan2((x - k * 0.26) * k, -y)
                    fold = (
                        0.008
                        * sin(87 * z + 2.6 * sin(a))
                        * exp(-(((z - 1.11) / 0.122) ** 2))
                    )
                    y -= fold * cos(a)
                    x += k * fold * sin(a)
            if o.name.startswith(("Chaqueta", "Manga", "Pernera")):
                y += 0.0025 * sin(50 * z + 4 * cos(x * 23)) + 0.0017 * sin(
                    84 * z + 29 * x
                )
            if o.name.startswith("Cuello alto"):
                z -= 0.028 * smooth((-y - 0.02) / 0.07)
            if not headpiece and z > 1.3:
                z -= (
                    0.027 * smooth((abs(x) - 0.096) / 0.152) * smooth((z - 1.3) / 0.177)
                )
            # Mover cada cabeza como un sólido y conservar las facciones.
            lean = 0.036 if pol else -0.034
            mix = smooth((z - 0.82) / 0.666)
            pivot = 1.653
            a = (-0.108 if not pol else 0.265) if headpiece else 0
            x, y = x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)
            if headpiece:
                pitch = 0.051 if pol else 0.057
                y, z = (
                    y * cos(pitch) - (z - pivot) * sin(pitch),
                    pivot + y * sin(pitch) + (z - pivot) * cos(pitch),
                )
            z += x * lean * mix
            x -= lean * (z - 0.877) * mix
            x += (0.044 if not pol else -0.028) * exp(-(((z - 0.901) / 0.401) ** 2))
            v.co = (x, y, z)
        o.location = (0, 0, 0)
        o.rotation_euler = (0, 0, 0)
        o.scale = (1, 1, 1)
        o.data.update()


P = O["Bentor"]
random.seed(167)
# Igualar la densidad de mechones en la raya sin crear otra superficie de pelo.
cap = next(o for o in P.children if o.name.split(".")[0] == "Cabello").data
assert len(cap.vertices) == 192 * 56
groups = [[], [], []]
for i in range(873):
    u = random.uniform(4.5, 17.2) if i < 335 else random.uniform(146, 185)
    phase = random.uniform(0, 6.28)
    tone = random.choices([0, 1, 2], weights=[67, 27, 6])[0]
    pts = []
    for f in seq(0, random.uniform(20, 48), 16):
        ix = u + 0.46 * sin(phase + f * 0.23)
        n = int(ix)
        j = int(f)

        def pair(k):
            return cap.vertices[192 * k + n].co.lerp(
                cap.vertices[192 * k + n + 1].co, ix - n
            )

        p = pair(j).lerp(pair(j + 1), f - j)
        d = Vector((p.x - 0.023, p.y, p.z - 1.66)).normalized()
        pts.append(
            p + d * (0.0014 + 0.00105 * sin(f * 0.31 + phase) + 0.0023 * sin(f * 0.066))
        )
    groups[tone].append(pts)
for j, m in enumerate(["Castaño", "Castaño claro", "Canas"]):
    tube(
        "Fibras de la raya",
        groups[j],
        0.00032 if j != 2 else 0.00019,
        bpy.data.materials[m],
        4,
    )
# El tejido interior cubre el encuentro entre el cuello y las solapas.
jersey = mat("Punto de carbón", (0.019, 0.024, 0.029), 0.71)
loft(
    "Prenda interior",
    [
        (1.403, 0.014, -0.023, 0.098, 0.127),
        (1.445, 0.011, -0.017, 0.108, 0.133),
        (1.475, 0.011, -0.015, 0.113, 0.133),
        (1.501, 0.016, -0.004, 0.102, 0.107),
        (1.515, 0.021, 0.006, 0.082, 0.084),
        (1.55, 0.022, 0.006, 0.081, 0.082),
    ],
    jersey,
    60,
    30,
)
tube(
    "Tejido acanalado",
    [
        [
            (0.021 + 0.082 * sin(a), 0.006 - 0.083 * cos(a), z + 0.002 * cos(a))
            for a in seq(-pi, pi, 68)
        ]
        for z in seq(1.514, 1.546, 8)
    ],
    0.0019,
    jersey,
)
P = None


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
