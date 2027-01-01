"""Adaptación de Bentor V para Rebufo. Requiere NumPy y el GLB original de Tripo."""

import hashlib
import json
import struct
from pathlib import Path

import numpy as np


def ojos(pos, tri):
    # Coordenadas de la proyección frontal ortográfica del GLB de referencia.
    px = 350 - 5040 * pos[:, 2]
    py = 350 + 5040 * (0.4 - pos[:, 1])
    points = []
    colors = []
    faces = []
    for cx, cy, side in [(343, 330, -1), (532, 333, 1)]:
        u, v = np.meshgrid(np.linspace(-1, 1, 77), np.linspace(-1, 1, 33))
        x = cx + u * 39
        arch = np.maximum(0, 1 - u * u) ** 0.74
        y = cy + v * (0.8 + 12 * arch) - 2.5 * arch - 1.6 * side * u
        # Intersección exacta con las caras a lo largo del eje X.
        depth = np.full(x.shape, -np.inf)
        mask = (
            (abs(px - cx) < 74)
            & (abs(py - cy) < 49)
            & (pos[:, 0] > 0.03)
            & (pos[:, 0] < 0.09)
        )
        for a, b, c in tri[mask[tri].all(1)]:
            dx, dy = px[b] - px[a], py[b] - py[a]
            ex, ey = px[c] - px[a], py[c] - py[a]
            det = dx * ey - dy * ex
            if abs(det) < 1.0e-6:
                continue
            p = ((x - px[a]) * ey - (y - py[a]) * ex) / det
            q = ((y - py[a]) * dx - (x - px[a]) * dy) / det
            z = pos[a, 0] + p * (pos[b, 0] - pos[a, 0]) + q * (pos[c, 0] - pos[a, 0])
            hit = (p >= 0) & (q >= 0) & (p + q <= 1)
            depth[hit] = np.maximum(depth[hit], z[hit])
        assert np.isfinite(depth).all()
        depth += (
            0.00016
            + 0.00069 * arch * (1 - v * v)
            + 0.00021 * arch * np.exp(-(((v - 0.85) / 0.14) ** 2))
        )
        # Esclerótica sombreada bajo el párpado, iris avellana, pupila y borde palpebral.
        X = x - cx + side * 1.6 + 1
        Y = y - cy + 3
        r = np.hypot(X, Y)
        angle = np.arctan2(Y, X)
        rgb = (
            np.array([152, 126, 107])
            * ((1 - 0.49 * u * u) * (0.75 + 0.19 * v))[..., None]
        )
        factor = (
            0.91
            + 0.12 * np.sin(21 * angle + r * 0.23)
            + 0.09 * np.cos(31 * angle - r * 0.18)
        ) * (0.85 + 0.28 * v)
        rgb[r < 15] = [41, 29, 25]
        rgb[r < 13] = (factor[..., None] * np.array([105, 80, 48]))[r < 13]
        rgb[r < 6.7] = [19, 14, 12]
        rgb[(X + 5) ** 2 + (Y + 4) ** 2 < 3.1] = [231, 219, 182]
        rgb[v < -0.62] = [48, 27, 23]
        rgb[v > 0.76] = [112, 65, 52]
        rgb[v > 0.91] = [132, 78, 59]
        rgb[np.abs(u) > 0.94] = [91, 44, 32]
        index = np.arange(x.size).reshape(x.shape) + sum(len(a) for a in points)
        points.append(
            np.stack(
                (depth, 0.4 + (350 - y) / 5040, (350 - x) / 5040), axis=-1
            ).reshape(-1, 3)
        )
        colors.append((rgb / 255.0).reshape(-1, 3) ** 2.2)
        a = index[:-1, :-1].ravel()
        b = a + 1
        c = a + x.shape[1]
        faces.extend([np.stack((a, c, b), 1), np.stack((b, c, c + 1), 1)])
    return np.vstack(points), np.vstack(faces), np.vstack(colors)


def adapt(source, target):
    data = Path(source).read_bytes()
    assert (
        hashlib.sha256(data).hexdigest()
        == "512c510d8fc9dc2c57e548986026293f333e99b2d8bf286cda467889da71a905"
    )
    s = struct.unpack_from("<I", data, 12)[0]
    gl = json.loads(data[20 : s + 20])
    binary = bytearray(data[28 + s :])

    def read(i):
        a = gl["accessors"][i]
        buf = gl["bufferViews"][a["bufferView"]]
        return (
            np.frombuffer(
                binary,
                dtype="<u4" if i == 0 else "<f4",
                count=a["count"] * (1 if i == 0 else 3),
                offset=buf.get("byteOffset", 0),
            )
            .reshape(-1, 3)
            .copy()
        )

    verts, faces, rgb = ojos(read(1), read(0))

    def add(arr, kind, indices=False):
        arr = arr.astype("<u4" if indices else "<f4")
        acc = {
            "bufferView": len(gl["bufferViews"]),
            "componentType": 5125 if indices else 5126,
            "count": arr.size if indices else len(arr),
            "type": kind,
        }
        if kind == "VEC3":
            acc.update(min=arr.min(0).tolist(), max=arr.max(0).tolist())
        gl["bufferViews"].append(
            {
                "buffer": 0,
                "byteOffset": len(binary),
                "byteLength": arr.nbytes,
                "target": 34963 if indices else 34962,
            }
        )
        gl["accessors"].append(acc)
        binary.extend(arr.tobytes())
        return len(gl["accessors"]) - 1

    prim = {
        "attributes": {"POSITION": add(verts, "VEC3"), "COLOR_0": add(rgb, "VEC3")},
        "indices": add(faces, "SCALAR", True),
        "material": len(gl["materials"]),
    }
    normal = np.tile([1.0, 0.0, 0.0], (len(verts), 1))
    normal[:, 2] = np.where(np.arange(len(verts)) < len(verts) // 2, 0.06, -0.31)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True)
    prim["attributes"]["NORMAL"] = add(normal, "VEC3")
    gl["materials"].append(
        {
            "name": "Mirada",
            "pbrMetallicRoughness": {"metallicFactor": 0, "roughnessFactor": 0.5},
        }
    )
    gl["meshes"].append({"name": "Ojos", "primitives": [prim]})
    gl["nodes"].append({"name": "Ojos", "mesh": 1})
    gl["nodes"][0].update(
        name="Bentor V",
        children=[1],
        translation=[0, 0.915, 0],
        scale=[1.83] * 3,
        rotation=[0, -(2**-0.5), 0, 2**-0.5],
    )
    gl["buffers"][0]["byteLength"] = len(binary)
    js = json.dumps(gl, separators=(",", ":")).encode()
    js += b" " * (-len(js) % 4)
    header = struct.pack(
        "<4sIII4s", b"glTF", 2, 28 + len(js) + len(binary), len(js), b"JSON"
    )
    Path(target).write_bytes(
        header + js + struct.pack("<I4s", len(binary), b"BIN\0") + binary
    )


if __name__ == "__main__":
    adapt("Bentor-V-original.glb", "Bentor-V.glb")
