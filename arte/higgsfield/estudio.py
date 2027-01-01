"""Renders de estudio en Cycles. Ejecutar sobre el archivo .blend generado por garaje.py."""

import sys
from pathlib import Path

import bpy
from mathutils import Vector

s = bpy.context.scene
O = bpy.data.objects


def obj(name, d, org):
    o = O.new(name, d)
    s.collection.objects.link(o)
    o.location = org
    return o


def look(o, p):
    o.rotation_euler = (Vector(p) - o.location).to_track_quat("-Z", "Y").to_euler()


def value(m, k, v):
    m.node_tree.nodes.get("Principled BSDF").inputs[k].default_value = v


def rgba(m, c):
    m.diffuse_color = (*c, 1)
    value(m, "Base Color", (*c, 1))


# Iluminación de fotografía para los renders locales de estudio.
for o in s.objects:
    if o.type == "LIGHT" or o.name.startswith(("ENV_luz", "ENV_carril")):
        o.hide_render = True
s.world.color = (0.069, 0.074, 0.084)
m = O["ENV_floor"].data.materials[0]
rgba(m, (0.061, 0.067, 0.077))
value(m, "Roughness", 0.515)


def bank(n, org, power, width, height, c, aim):
    light = bpy.data.lights.new(n, "AREA")
    light.energy = power
    light.shape = "RECTANGLE"
    light.size = width
    light.size_y = height
    light.color = c
    o = obj(n, light, org)
    look(o, aim)


bank("Banco superior", (-1, 1, 6.1), 600, 10, 1.34, (1, 0.968, 0.913), (0, 0, 0.4))
bank("Ventana", (-5.3, -4.73, 3.8), 890, 4.91, 2.4, (1, 0.875, 0.733), (-1, 0, 0.91))
bank("Rebote", (5.8, -1.3, 3.7), 580, 3.6, 2.1, (0.768, 0.859, 1), (1, 0.2, 0.642))
bank("Contra", (-0.95, 4, 3.35), 1080, 6.3, 1.6, (0.782, 0.873, 1), (0, -1, 0.839))
bank("Tira frontal", (1, -4.89, 3.69), 210, 6.8, 0.34, (1, 0.904, 0.813), (0, 0, 0.3))
s.render.engine = "CYCLES"
s.cycles.samples = 6
s.cycles.use_denoising = True
s.cycles.max_bounces = 4
s.cycles.transparent_max_bounces = 8
s.view_settings.exposure = -0.56
s.render.threads_mode = "FIXED"
s.render.threads = 2
s.render.resolution_percentage = 100
s.render.image_settings.file_format = "PNG"


partes = ["Bentor", "Polvo", "Nacar_R", "Siroco_RS"]


def vista(archivo, camera, target, lens, w, h, samples, ocultar=()):
    for nm in partes:
        for o in O[nm].children_recursive:
            o.hide_render = nm in ocultar
    s.camera.location = camera
    s.camera.data.lens = lens
    look(s.camera, target)
    s.cycles.samples = samples
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.filepath = str(Path(__file__).resolve().parent / archivo)
    bpy.ops.render.render(write_still=True)


bank(
    "Reflector",
    (0.26, -3.65, 1.82),
    38,
    1.15,
    0.55,
    (1, 0.94, 0.88),
    (0.075, -1.7, 1.60),
)
vista(
    "rostro.png",
    (0.24, -2.62, 1.637),
    (0.08, -1.7, 1.617),
    78,
    580,
    600,
    14,
    partes[1:],
)
vista(
    "pilotos.png",
    (0.06, -6.069, 1.113),
    (0.43, -1.23, 0.935),
    72,
    900,
    960,
    10,
    partes[2:],
)
vista("estudio.png", (0.518, -13.93, 1.578), (0.216, -0.083, 0.834), 53, 1520, 640, 9)
# Los dos renders individuales de los coches pertenecen a la versión III.
if "--todos" in sys.argv:
    vista(
        "siroco.png",
        (2.218, -6.661, 1.424),
        (-2.141, -0.15, 0.66),
        56,
        1080,
        560,
        10,
        partes[:3],
    )
    vista(
        "nacar.png",
        (6.18, -6.84, 1.377),
        (2.842, 0.424, 0.592),
        57,
        1080,
        560,
        10,
        partes[:2] + ["Siroco_RS"],
    )
