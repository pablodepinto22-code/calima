"""Prueba de reimportación de los cuatro modelos, para ejecutar en Blender en segundo plano."""

from math import isfinite
from pathlib import Path

import bpy
from mathutils import Vector

if not bpy.app.background or len(bpy.context.scene.objects):
    raise RuntimeError("Usa una sesión en segundo plano con escena vacía.")

for name, height, wheelbase in [
    ("Bentor", 1.833, None),
    ("Polvo", 1.803, None),
    ("Siroco_RS", 1.312, 2.5),
    ("Nacar_R", 1.195, 2.82),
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
        # Revisar el apoyo de cada neumático, incluso con los pivotes de la izquierda girados.
        for wheel in wheels:
            tire = next(o for o in wheel.children if o.name.startswith("Neumático"))
            bottom = min((tire.matrix_world @ v.co).z for v in tire.data.vertices)
            assert abs(bottom) < 0.001, (tire.name, bottom)
        assert any(o.name.startswith("Costados y capó") for o in meshes)
    if name == "Bentor":
        faces = [o for o in meshes if o.name.startswith("Rostro")]
        assert len(faces) == 1
        assert faces[0].data.color_attributes, "Falta la pigmentación del rostro"
        assert any(o.name.startswith("Barba, cejas y patillas") for o in meshes)
        assert any(o.name.startswith("Ojos") and o.data.uv_layers for o in meshes)
        assert faces[0].data.uv_layers
        channels = faces[0].data.color_attributes[0].data
        assert min(min(v.color[:3]) for v in channels) > 0.20, (
            "Pigmentación fuera de rango"
        )
        assert len([im for im in bpy.data.images if im.packed_file]) >= 3
        assert not any(o.name.startswith(("Barba corta", "Vello")) for o in meshes)
        assert any(o.name.startswith("Ala flexible") for o in meshes)
    if wheelbase:
        assert sum(o.name.startswith("Butaca") for o in meshes) == 2
        assert sum(o.name.startswith("Radios forjados") for o in meshes) == 4
        assert any(o.name.startswith("Volante") for o in meshes)
        wind = next(o for o in meshes if o.name.startswith("Cristal panorámico"))
        assert 0.1 < wind.data.materials[0].diffuse_color[3] < 0.8
    else:
        hand = "Mano" if name == "Bentor" else "Guante"
        hands = [o for o in meshes if o.name.startswith(hand)]
        assert len(hands) == 2 and all(len(o.data.vertices) > 4000 for o in hands)
        assert not any(
            o.name.startswith(("Palma", "Falange", "Pulgar")) for o in meshes
        )
        assert any(o.data.uv_layers for o in meshes)
        assert any(im.packed_file for im in bpy.data.images)
        colors = (
            ["Fieltro engrasado", "Lona cruda", "Cuero granate", "Algodón teñido"]
            if name == "Bentor"
            else ["Hombro bermellón", "Nomex noche"]
        )
        for material in colors:
            assert max(bpy.data.materials[material].diffuse_color[:3]) < 0.4, material
    triangles = sum(len(o.data.polygons) for o in meshes)
    print(f"{name} OK | {len(meshes)} mallas | {triangles} triángulos | {top:.3f} m")
