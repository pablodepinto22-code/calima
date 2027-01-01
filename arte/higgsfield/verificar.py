"""Prueba de reimportación de los cuatro modelos, para ejecutar en Blender en segundo plano."""

import bpy
from pathlib import Path
from mathutils import Vector
from math import isfinite

if not bpy.app.background or len(bpy.context.scene.objects):
    raise RuntimeError("Usa una sesión en segundo plano con escena vacía.")

for name, height, wheelbase in [
    ("Bentor", 1.802, None),
    ("Polvo", 1.82, None),
    ("Siroco_RS", 1.324, 2.5),
    ("Nacar_R", 1.207, 2.82),
]:
    path = Path(__file__).with_name(name + ".glb")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    assert bpy.ops.import_scene.gltf(filepath=str(path)) == {"FINISHED"}
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    roots = [o for o in scene.objects if not o.parent]
    assert len(roots) == 1 and roots[0].name == name
    root = roots[0]
    assert root.location.length < 0.0001
    meshes = [o for o in root.children_recursive if o.type == "MESH"]
    assert meshes and all(o.data.materials for o in meshes)
    assert not any(o.type in {"CAMERA", "LIGHT"} for o in scene.objects)
    assert all(isfinite(c) for o in meshes for v in o.data.vertices for c in v.co)
    corners = [o.matrix_world @ Vector(v) for o in meshes for v in o.bound_box]
    assert abs(min(p.z for p in corners)) < 0.001
    top = max(p.z for p in corners)
    assert abs(top - height) < 0.01, (name, top)
    if wheelbase:
        wheels = [scene.objects[name + "." + k] for k in ("FL", "FR", "RL", "RR")]
        assert all(w.parent == root and len(w.children) >= 8 for w in wheels)
        assert abs(wheels[2].location.y - wheels[0].location.y - wheelbase) < 0.001
        assert wheels[0].location.x < 0 < wheels[1].location.x
    triangles = sum(len(o.data.polygons) for o in meshes)
    print(f"{name} OK | {len(meshes)} mallas | {triangles} triángulos | {top:.3f} m")
