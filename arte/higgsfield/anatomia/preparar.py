"""Paso opcional. Extrae solo la cabeza, los ojos y las manos a partir de HM08.
Ejecutar en una carpeta con los archivos de origen según FUENTES.md.
"""

from pathlib import Path

import numpy as np

v = []
uv = []
groups = {}
for line in Path("base.obj").read_text().splitlines():
    p = line.split()
    if not p:
        continue
    if p[0] == "v":
        v.append(list(map(float, p[1:])))
    if p[0] == "vt":
        uv.append(list(map(float, p[1:])))
    if p[0] == "g":
        faces = groups.setdefault(p[1], [])
    if p[0] == "f":
        faces.append([[int(k) - 1 for k in a.split("/")[:2]] for a in p[1:]])
v = np.array(v)
for age, w in [("old", 0.41), ("young", 0.59)]:
    for f, t in [
        ("caucasian-male-" + age, 1),
        ("universal-male-" + age + "-maxmuscle-averageweight", 0.37),
    ]:
        a = np.loadtxt(f + ".target")
        v[a[:, 0].astype(int)] += w * t * a[:, 1:]
j = {
    k: v[np.unique(np.array(f)[:, :, 0])].mean(0)
    for k, f in groups.items()
    if k.startswith("joint")
}
body = np.array(groups["body"])

out = {}


def part(n, v, uv, faces):
    ids, facesv = np.unique(faces[:, :, 0], return_inverse=True)
    out[n + "v"] = v[ids].astype("f")
    out[n + "f"] = facesv.reshape(-1, 4).astype("i")
    out[n + "u"] = np.asarray(uv)[faces[:, :, 1]].astype("f")
    print(n, v[ids].min(0), v[ids].max(0), len(ids))


part("head", v, uv, body[(v[body[:, :, 0], 1] > 6.53).all(axis=1)])
for side, name in [(1, "left"), (-1, "right")]:
    # Orientar la mano en el eje del antebrazo y cerrar los dedos hacia la palma
    wrist = j["joint-l-hand"]
    knuckles = np.array([j[f"joint-l-finger-{n}-1"] for n in range(2, 6)])

    def unit(a):
        return a / np.linalg.norm(a)

    down = unit(knuckles.mean(axis=0) - wrist)
    normal = unit(np.cross(down, knuckles[0] - knuckles[-1]))
    fore = unit(np.cross(normal, down))

    hand = (v * [side, 1, 1] - wrist) @ np.column_stack([-normal, down, fore])
    chosen = body[
        ((v[body[:, :, 0], 0] * side > 4.18) & (hand[body[:, :, 0], 1] > -0.52)).all(
            axis=1
        )
    ]
    part(name, hand, uv, chosen)
coeff = np.loadtxt("eye", skiprows=28)
eyes = (v[coeff[:, :3].astype(int)] * coeff[:, 3:6, None]).sum(axis=1) + coeff[
    :, 6:
] * np.array(
    [
        abs(v[5399, 0] - v[11998, 0]) / 1.6482,
        abs(v[791, 1] - v[881, 1]) / 2.7213,
        abs(v[962, 2] - v[5320, 2]) / 2.2795,
    ]
)
eu = []
ef = []
for line in Path("eye.obj").read_text().splitlines():
    p = line.split()
    if not p:
        continue
    if p[0] == "vt":
        eu.append(list(map(float, p[1:])))
    if p[0] == "f":
        ef.append([[int(k) - 1 for k in a.split("/")[:2]] for a in p[1:]])
part("eye", eyes, eu, np.array(ef))
np.savez_compressed("anatomia.npz", **out)
