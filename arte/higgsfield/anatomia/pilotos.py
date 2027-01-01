"""Ajuste local sobre las dos figuras de Garaje III. Unidades en metros."""

import math
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix

DIR = Path(__file__).resolve().parent
O = bpy.data.objects
M = bpy.data.materials
base = np.load(DIR / "anatomia.npz", allow_pickle=False)


def material(name, color, roughness, image=None, strength=0):
    m = M.new(name)
    m.use_nodes = True
    tree = m.node_tree
    bs = tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (*color, 1)
    bs.inputs["Roughness"].default_value = roughness
    if image:
        tex = tree.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(str(DIR / image), check_existing=True)
        tex.image.pack()
        tex.location = (-820, 120)
        mix = tree.nodes.new("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs[0].default_value = 1
        mix.inputs[2].default_value = (*color, 1)
        mix.location = (-480, 180)
        tree.links.new(tex.outputs["Color"], mix.inputs[1])
        tree.links.new(mix.outputs[0], bs.inputs["Base Color"])
    if strength:
        noise = tree.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 1650
        noise.inputs["Detail"].default_value = 3
        noise.location = (-850, -260)
        bump = tree.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = strength
        bump.inputs["Distance"].default_value = 0.00034
        bump.location = (-440, -260)
        tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        tree.links.new(bump.outputs["Normal"], bs.inputs["Normal"])
    if image:
        m["tinte"] = list(color)
    return m


def object_mesh(root, name, verts, faces, mat, uv=None, subdiv=0):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    obj = O.new(name, mesh)
    root.users_collection[0].objects.link(obj)
    obj.parent = root
    mesh.materials.append(mat)
    if uv is not None:
        mesh.uv_layers.new(name="Atlas").data.foreach_set("uv", uv.ravel())
    mesh.polygons.foreach_set("use_smooth", np.ones(len(faces), dtype=bool))
    mesh.update()
    if subdiv:
        mod = obj.modifiers.new("Superficie", "SUBSURF")
        mod.levels = mod.render_levels = subdiv
    return obj


def linear(points, rotation):
    return points @ np.array(rotation).T


def smooth(x):
    t = np.clip(x, 0, 1)
    return t * t * (3 - 2 * t)


def face(p):
    x, h, z = p.T
    jaw = np.exp(-(((h - 7.24) / 0.36) ** 2))
    a = np.stack(
        (0.103 * x * (1 + 0.063 * jaw), -0.098 * (z - 0.48), 0.101 * (h - 8.068)), 1
    )
    # Fijar el escote y tensar el entrecejo.
    a[:, 0] *= 1 - 0.49 * smooth((7.10 - h) / 0.43)
    a[:, 1] += 0.017 * smooth((7.1 - h) / 0.32)
    a[:, 2] -= 0.019 * smooth((7.10 - h) / 0.42)
    a[:, 2] -= (
        0.0047
        * np.exp(-(((h - 8.225) / 0.12) ** 2) - ((abs(x) - 0.182) / 0.24) ** 2)
        * smooth((z - 1.1) / 0.2)
    )
    # Surco nasolabial y bolsas bajo el párpado. Conservar la superficie del globo ocular.
    if len(p) == len(base["headv"]):
        u = np.abs(a[:, 0]) * 1000
        h0 = a[:, 2] * 1000
        fold = np.exp(
            -(((u - 19 + 0.40 * (h0 + 39)) / 3.3) ** 2) - ((h0 + 54) / 16) ** 2
        )
        lid = np.exp(
            -(((h0 + 10 - 0.018 * (u - 31) ** 2) / 2.3) ** 2) - ((u - 31) / 16) ** 2
        )
        valley = np.exp(-(((u - 5) / 2.9) ** 2) - ((h0 - 20) / 13) ** 2)
        a[:, 1] += smooth((z - 1.10) / 0.16) * (
            0.0038 * fold + 0.0025 * lid + 0.0022 * valley
        )
        a[:, 2] += (
            smooth((z - 1.05) / 0.21) * 0.0022 * x * np.exp(-(((h0 + 65) / 9) ** 2))
        )
    rot = (
        Matrix.Rotation(0.12, 3, "Z")
        @ Matrix.Rotation(0.035, 3, "Y")
        @ Matrix.Rotation(0.082, 3, "X")
    )
    return linear(a, rot) + [0.039, -0.035, 1.657]


def fit(root, helmet):
    for o in list(root.children):
        k = o.name.split(".")[0]
        if k in (
            "Palma",
            "Falange",
            "Pulgar",
            "Eminencia tenar",
            "Pespunte del guante",
        ) or (
            not helmet
            and k
            in (
                "Rostro",
                "Barba de tres días",
                "Boca",
                "Brillo",
                "Cabello",
                "Ceja",
                "Comisura",
                "Concha",
                "Hélix",
                "Iris",
                "Narina",
                "Ojo",
                "Oreja",
                "Pestañas",
                "Párpado",
                "Cuello anatómico",
            )
        ):
            bpy.data.objects.remove(o, do_unlink=True)
            continue
        v = np.empty(3 * len(o.data.vertices), dtype="f")
        o.data.vertices.foreach_get("co", v)
        a = v.reshape(-1, 3)
        x, y, h = a.T
        if k in (
            "Copa de fieltro",
            "Hendidura de copa",
            "Ala flexible",
            "Borde del ala",
            "Cinta",
            "Costura de cinta",
        ):
            a[:] = linear(
                (a - [0.045, -0.004, 1.708]) * [0.968, 0.976, 1],
                Matrix.Rotation(0.24, 3, "Z") @ Matrix.Rotation(-0.012, 3, "X"),
            ) + [0.042, -0.037, 1.723]
        if not helmet and k == "Pañuelo anudado":
            # El pañuelo se estrecha en la nuca y se descuelga hacia el esternón.
            t, angle = np.indices((43, 76)).reshape(2, -1)
            t = t / 42
            angle = angle * math.tau / 76 - math.pi
            f = (1 + np.cos(angle)) * 0.5
            ripple = np.sin(
                18 * t + 2.7 * np.sin(angle * 2 + 1.5 * t) + np.cos(angle * 5 - t * 3)
            )
            r = 0.004 * ripple + 0.002 * np.cos(8 * angle + 23 * t)
            tuck = 0.034 * smooth((t - 0.86) / 0.14) + 0.021 * smooth((0.09 - t) / 0.09)
            x[:] = 0.032 + (0.102 - 0.027 * t + r - tuck) * np.sin(angle)
            y[:] = -0.002 - (
                0.105 - 0.026 * t + r - tuck + (0.067 - 0.031 * t) * f**4
            ) * np.cos(angle)
            h[:] = (
                1.467
                + 0.078 * t
                - (0.024 + 0.067 * (1 - t)) * f**9
                + 0.011 * np.sin(angle * 2 + 1.5 * t)
                + 0.002 * ripple
                - 0.018 * smooth((t - 0.89) / 0.11)
            )
            o.modifiers.new("Pliegues", "SUBSURF").render_levels = 1
            cloth = material("Algodón teñido", (0.082, 0.014, 0.007), 0.87, None, 0.72)
            o.data.materials[0] = cloth
        if not helmet and k in ("Camisa de pista", "Tapeta central"):
            h -= (
                0.018
                * smooth((h - 1.397) / 0.1)
                * np.exp(-(((x - 0.033) / 0.091) ** 4))
            )
        if not helmet and k == "Cuello de punto":
            h -= 0.034 * smooth((h - 1.42) / 0.10)
        if helmet and k in (
            "Calota",
            "Pivote",
            "Tornillo",
            "Tira",
            "Visera",
            "Banda casco",
            "Respiradero",
            "Toma superior",
        ):
            a[:] = (a - [0, -0.035, 1.50]) * [0.927, 0.93, 0.966] + [
                0.002,
                -0.033,
                1.50,
            ]
        o.data.vertices.foreach_set("co", v)
        o.data.update()


def build():
    bentor, polvo = O["Bentor"], O["Polvo"]
    skin = material("Epidermis", (0.55, 0.414, 0.342), 0.49, "middle.jpg", 0.27)
    eye = material("Córnea", (0.53, 0.48, 0.43), 0.17, "iris.jpg")
    glove = material("Guante de competición", (0.015, 0.018, 0.023), 0.46, None, 0.58)
    for root, helmet in [(bentor, False), (polvo, True)]:
        fit(root, helmet)
        for side, key in ((1, "left"), (-1, "right")):
            # El nudillo del índice queda hacia delante, con flexión creciente hacia el meñique.
            x, d, z = base[key + "v"].T
            front = (side > 0) != helmet
            reach = np.maximum(0, d - 0.93)
            flex = (0.235 if front else 0.25) * reach**2
            wrist = np.array(
                [
                    side * (0.232 if front else 0.301),
                    -0.139 if front else -0.072,
                    0.914 if side > 0 else 0.904,
                ]
            )
            shape = np.stack(
                (side * (1.12 * x - flex), -z * 0.86 - 0.05 * d, -d + 0.4 * flex), 1
            )
            hand = (
                linear(
                    shape, Matrix.Rotation(side * (-0.08 if front else -0.27), 3, "Z")
                )
                * (0.101 if helmet else 0.097)
                + wrist
            )
            object_mesh(
                root,
                "Guante" if helmet else "Mano",
                hand,
                base[key + "f"],
                glove if helmet else skin,
                base[key + "u"],
                1,
            )
    face_mat = skin.copy()
    face_mat.name = "Tez de Bentor"
    head = object_mesh(
        bentor,
        "Rostro anatómico",
        face(base["headv"]),
        base["headf"],
        face_mat,
        base["headu"],
        2,
    )
    pigment(head, face_mat)
    # La capa de reflejo del ojo de MakeHuman necesita transparencia. Sustituirla por el brillo del material.
    active = np.arange(len(base["eyef"])) % 510 >= 245
    eyes = base["eyev"].copy()
    eyes[:, 2] += 0.011
    object_mesh(
        bentor, "Ojos", face(eyes), base["eyef"][active], eye, base["eyeu"][active], 1
    )
    groom(bentor)
    for root in (bentor, polvo):
        pose(root, root == polvo)
    bpy.context.view_layer.update()


def unit(v):
    return v / np.maximum(1e-10, np.linalg.norm(v, axis=1, keepdims=True))


def groom(root):
    # Muestreo por área sobre la superficie subdividida. Cada fibra se afina hacia la punta.
    bpy.context.view_layer.update()
    mesh = (
        O["Rostro anatómico"].evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    )
    mesh.calc_loop_triangles()
    triangles = np.empty(len(mesh.loop_triangles) * 3, dtype=np.int32)
    mesh.loop_triangles.foreach_get("vertices", triangles)
    vertices = np.empty(len(mesh.vertices) * 3, dtype="f")
    mesh.vertices.foreach_get("co", vertices)
    pts = vertices.reshape(-1, 3)[triangles.reshape(-1, 3)]
    normals = np.cross(pts[:, 1] - pts[:, 0], pts[:, 2] - pts[:, 0])
    area = np.linalg.norm(normals, axis=1).astype(float)
    rng = np.random.default_rng(413)
    ct = 245000
    choice = rng.choice(len(area), ct, p=area / area.sum())
    coords = rng.dirichlet([1, 1, 1], ct)
    p = (pts[choice] * coords[:, :, None]).sum(1)
    n = unit(normals[choice])
    x, y, z = (p - [0.039, -0.035, 1.657]).T * 1000
    x = x + 0.12 * y - 0.035 * z
    depth = -y + 0.12 * x - 0.082 * z
    z = z + 0.035 * x - 0.082 * y
    a = abs(x)
    side = np.sign(x)
    brow = z - 11 - 4 * np.sin((a - 14) * 0.076) + 0.18 * (a - 35)
    brows = (a > 11) & (a < 55) & (abs(brow) < 3.45 - 0.049 * (a - 14)) & (depth > 74)
    brow += rng.normal(0, 0.67, ct)
    lip = (abs(z + 67) < 6.2 - 0.058 * a) & (a < 26)
    mustache = (
        (a < 32) & (z < -47 - 0.17 * a) & (z > -62 - 0.56 * a) & (depth > 80) & ~lip
    )
    jaw = (
        (z < -72 + 0.0094 * a * a + rng.normal(0, 3.8, ct))
        & (depth > 19)
        & (z > -121)
        & (a < 70)
        & ~lip
    )
    jaw &= (z < -76) | (a > 19) | ((a < 12) & (z < -71))
    temples = (depth > 24) & (depth < 39 + 0.13 * z) & (a > 61) & (a < 75) & (z > -51)
    scalp = ((depth < 7) & (z > -36 + 0.22 * depth) & (a < 73)) | (
        (depth < 75) & (z > 13 + 0.006 * depth**2) & (a < 77)
    )
    hair = (
        (scalp | temples)
        & (z < 72)
        & (n[:, 2] > -0.45)
        & ~((a > 62) & (depth > -8) & (depth < 25) & (z < 12))
    )
    keep = (brows | mustache | jaw | hair) & (
        rng.random(ct) < np.where(hair, 0.85, np.where(brows | mustache, 1, 0.73))
    )
    c = keep.sum()
    delta = np.stack((side * 0.27, -0.12 * np.ones(ct), -np.ones(ct)), 1)
    delta[brows] = np.stack((side, 0.04 * side, 0.36 - 0.031 * (a - 20)), 1)[brows]
    delta[mustache, 0] = 0.76 * side[mustache]
    delta[hair, 1] = 1.01
    norm = n[keep]
    flow = delta[keep] + rng.normal(0, 0.22, (c, 3))
    tangent = unit(flow - (flow * norm).sum(1, keepdims=True) * norm)
    forward = unit(tangent + norm * rng.uniform(0.16, 0.64, (c, 1)))
    width = np.where(hair, 0.000415, np.where(brows, 0.00024, 0.00018))[
        keep, None
    ] * rng.uniform(0.68, 1.32, (c, 1))
    length = np.where(
        hair, 0.013, np.where(brows, 0.006, np.where(mustache, 0.01, 0.0068))
    )[keep, None] * rng.uniform(0.56, 1.34, (c, 1))
    edge = unit(np.cross(forward, norm)) * width
    start = p[keep] - norm * 0.00020
    mid = start + forward * length * 0.48
    end = start + (forward - 0.17 * norm) * length
    verts = np.stack(
        (start - edge, start + edge, mid - edge * 0.74, mid + edge * 0.74, end), 1
    ).reshape(-1, 3)
    fs = (np.arange(c)[:, None, None] * 5 + [[0, 1, 3], [3, 2, 0], [2, 3, 4]]).reshape(
        -1, 3
    )
    strands = object_mesh(root, "Barba, cejas y patillas", verts, fs, M["Castaño"])
    strands.data.materials.append(M["Castaño claro"])
    strands.data.materials.append(M["Canas"])
    tint = rng.choice(3, c, p=[0.741, 0.187, 0.072]).astype("i")
    tint[hair[keep]] = rng.choice(3, hair[keep].sum(), p=[0.80, 0.15, 0.05])
    tint[brows[keep]] = 0
    strands.data.polygons.foreach_set("material_index", np.repeat(tint, 3))


def pigment(head, m):
    x, h, z = base["headv"].T
    u = np.abs(x)
    warm = np.exp(-(((u - 0.425) / 0.19) ** 2) - ((h - 7.83) / 0.18) ** 2) + np.exp(
        -((u / 0.17) ** 2) - ((h - 7.67) / 0.17) ** 2
    )
    sockets = np.exp(-(((u - 0.31) / 0.24) ** 2) - ((h - 8.062) / 0.116) ** 2)
    beard = smooth((7.35 + 0.85 * u * u - h) / 0.095) * smooth((z - 0.53) / 0.22)
    v = (1 - 0.39 * sockets - 0.38 * beard) * np.random.default_rng(625).uniform(
        0.84, 1.08, len(x)
    )
    # COLOR_0 se exporta como entero normalizado. Pasar la ganancia al material
    # para evitar desbordamiento al cuantizar la pigmentación del rostro.
    v /= 1.09
    m["tinte"] = [c * 1.09 for c in m["tinte"]]
    rgba = np.stack(
        (v, v * (1 - 0.235 * warm), v * (1 - 0.205 * warm), np.ones(len(v))), 1
    ).astype("f")
    color = head.data.color_attributes.new(
        name="Pigmento", type="FLOAT_COLOR", domain="POINT"
    )
    color.data.foreach_set("color", rgba.ravel())
    tree = m.node_tree
    bs = tree.nodes["Principled BSDF"]
    prior = bs.inputs["Base Color"].links[0].from_socket
    prior.node.inputs[2].default_value = (*m["tinte"], 1)
    assert np.min(rgba) > 0.26 and np.max(rgba) <= 1
    attr = tree.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Pigmento"
    attr.location = (-490, 460)
    mul = tree.nodes.new("ShaderNodeMixRGB")
    mul.blend_type = "MULTIPLY"
    mul.inputs[0].default_value = 1
    mul.location = (-205, 295)
    tree.links.new(attr.outputs[0], mul.inputs[2])
    tree.links.new(prior, mul.inputs[1])
    tree.links.new(mul.outputs[0], bs.inputs["Base Color"])


def pose(root, helmet):
    # La pelvis descarga el peso en un pie. Cada conjunto se deforma en coordenadas comunes.
    for o in root.children:
        v = np.empty(3 * len(o.data.vertices), dtype="f")
        o.data.vertices.foreach_get("co", v)
        a = v.reshape(-1, 3)
        x, y, h = a.T
        above = smooth((h - 0.7) / 0.72)
        waist = smooth((h - 0.32) / 0.56) * (1 - above)
        x += (0.013 if helmet else -0.012) * waist
        y -= (0.051 if helmet else 0.019) * above
        arm = o.name.split(".")[0] in (
            "Manga ajustada",
            "Puño",
            "Banda de manga",
            "Ribete de manga",
            "Costura de manga",
            "Mano",
            "Guante",
        )
        if arm:
            t = smooth((1.36 - h) / 0.39)
            outer = x > 0 if helmet else x < 0
            x -= np.sign(x) * np.where(outer, 0.027, 0.0) * t
            y -= np.where(outer, 0.042, 0.026) * t
            h += np.where(outer, -0.012, 0.013) * t
        if helmet and h.min() > 1.5:
            a[:] = linear(
                a - [0.002, -0.081, 1.518],
                Matrix.Rotation(0.128, 3, "X") @ Matrix.Rotation(-0.14, 3, "Z"),
            ) + [0.002, -0.081, 1.518]
        o.data.vertices.foreach_set("co", v)
        o.data.update()


def preserve_tints(path):
    """Blender 4.3 omite el factor de color al combinar el JPEG con un nodo Multiply."""
    import json
    import struct

    raw = path.read_bytes()
    magic, version, total, length, kind = struct.unpack_from("<4sIII4s", raw)
    assert (magic, version, total, kind) == (b"glTF", 2, len(raw), b"JSON")
    data = json.loads(raw[20 : 20 + length])
    for m in data["materials"]:
        tint = M[m["name"]].get("tinte")
        if tint is None:
            continue
        pbr = m["pbrMetallicRoughness"]
        assert "baseColorTexture" in pbr
        pbr["baseColorFactor"] = [*tint, 1]
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    header = struct.pack(
        "<4sIII4s", magic, version, total + len(text) - length, len(text), kind
    )
    path.write_bytes(header + text + raw[20 + length :])
