"""Export the Lagos Island .blend as tiled, real-time glTF.

Run with Blender, supplying the output path after --. This edits the in-memory
copy only. The editable Blender file remains the source of the city artwork.
"""
import bpy
import json
import math
import numpy as np
import sys
from collections import defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory

TILE_SIZES = {"district": 108, "frontage": 58, "trim": 42, "trim-upper": 42}
FRONTAGE = {"Reflective window panes", "Roller shutter doors", "Storefront fascia"}
TRIM = {
    "Recessed reveals", "Aluminium glazing frames", "Window sills", "Roller shutter slats",
    "Cornices", "Floor stringcourses", "External air-con cabinets",
}
BROAD_STREET = (-145, 76)
# The source art generator uses six faces per box. Face 2 is the street-facing
# one for the facade details. Back faces behind the facade do not contribute.
FACADE_FACES = {
    "Recessed reveals": ({2}, {2}),
    "Reflective window panes": ({2}, {2}),
    "Aluminium glazing frames": ({1, 2, 3, 5}, {2}),
    "Window sills": ({1, 2, 3, 5}, {1, 2}),
    "Roller shutter doors": ({2}, {2}),
    "Roller shutter slats": ({2}, set()),
    "Floor stringcourses": ({0, 1, 2}, {1, 2}),
    "Cornices": ({0, 1, 2}, {1, 2}),
}


def save_image(name, rgb, directory, image_format="JPEG"):
    h, w, _ = rgb.shape
    image = bpy.data.images.new(name, width=w, height=h, alpha=True)
    pixels = np.ones((h, w, 4), dtype=np.float32)
    pixels[:, :, :3] = np.clip(rgb, 0, 1)
    image.pixels.foreach_set(np.ascontiguousarray(pixels).ravel())
    file = directory / (name + (".png" if image_format == "PNG" else ".jpg"))
    image.file_format = image_format
    image.filepath_raw = str(file)
    image.save()
    bpy.data.images.remove(image)
    return bpy.data.images.load(str(file), check_existing=True)


def image_pixels(image):
    w, h = image.size
    values = np.empty(w * h * image.channels, dtype=np.float32)
    image.pixels.foreach_get(values)
    return values.reshape((h, w, image.channels))[:, :, :3]


def texture_node(material, image):
    node = material.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = image
    node.extension = "REPEAT"
    return node


def solid_material(name, bsdf, shared):
    if 'glazing' in name.lower():
        family, roughness, metal = "glazing", .23, .36
    elif 'lacquer' in name:
        family, roughness, metal = "paintwork", .35, .28
    elif bsdf.inputs["Metallic"].default_value >= .35:
        family, roughness, metal = "metalwork", .45, .44
    else:
        family, roughness, metal = "opaque details", .67, .04
    if family not in shared:
        material = bpy.data.materials.new("Game " + family)
        material.use_nodes = True
        shader = material.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = (1, 1, 1, 1)
        shader.inputs["Roughness"].default_value = roughness
        shader.inputs["Metallic"].default_value = metal
        shared[family] = material
    return shared[family]


def material_for(source, directory, images, shared):
    name = source.name
    bsdf = source.node_tree.nodes.get("Principled BSDF")
    material = bpy.data.materials.new("Game " + name)
    material.use_nodes = True
    material.diffuse_color = source.diffuse_color
    target = material.node_tree.nodes.get("Principled BSDF")
    for key in ["Base Color", "Roughness", "Metallic", "Coat Weight", "Coat Roughness", "IOR"]:
        target.inputs[key].default_value = bsdf.inputs[key].default_value
    material.use_backface_culling = name.startswith("City glazing")
    links = material.node_tree.links
    is_road = name.startswith("Road · ")
    is_walk = name.startswith(("Walkway · ", "Urban soil"))
    is_water = "tidal water" in name
    plaster = name.startswith(("Weathered masonry", "Concrete roofs", "Limestone bands", "Awning canvas", "Weathered hardwood"))
    if not (is_road or is_walk or is_water or plaster):
        bpy.data.materials.remove(material)
        return solid_material(name, bsdf, shared), 1, False, tuple(source.diffuse_color)
    projected_uv = plaster
    uv_scale = 2.7 if is_road else 1.1 if is_walk else 1
    if is_road or is_walk:
        color_image = images["road"] if is_road else images["walk"]
        color_tex = texture_node(material, color_image)
        links.new(color_tex.outputs["Color"], target.inputs["Base Color"])
        if is_road:
            normal_tex = texture_node(material, images["road_normal"])
            normal = material.node_tree.nodes.new("ShaderNodeNormalMap")
            normal.inputs["Strength"].default_value = .56
            links.new(normal_tex.outputs["Color"], normal.inputs["Color"])
            links.new(normal.outputs["Normal"], target.inputs["Normal"])
    if plaster:
        base = images["concrete_pixels"]
        luminance = np.mean(base, axis=2)
        contrast = np.clip(.88 + (luminance - np.mean(luminance)) * .64, .63, 1.10)
        rgba = tuple(source.diffuse_color)
        srgb = np.array([12.92 * v if v < .0031308 else 1.055 * v ** (1 / 2.4) - .055 for v in rgba[:3]])
        tile = contrast[:, :, None] * srgb
        color_tex = texture_node(material, save_image(name, tile, directory))
        links.new(color_tex.outputs["Color"], target.inputs["Base Color"])
    if is_water:
        water_tex = texture_node(material, images["water_normal"])
        normal = material.node_tree.nodes.new("ShaderNodeNormalMap")
        normal.inputs["Strength"].default_value = .34
        links.new(water_tex.outputs["Color"], normal.inputs["Color"])
        links.new(normal.outputs["Normal"], target.inputs["Normal"])
    return material, uv_scale, projected_uv, (1, 1, 1, 1)


def prepare_images(directory):
    images = {k: bpy.data.images.get(v) for k, v in {
        "road": "road-color.jpg", "road_normal": "road-normal.jpg", "walk": "walk-color.jpg",
    }.items()}
    if not all(images.values()):
        raise ValueError("The packed Blender asphalt and concrete textures are required")
    pixels = image_pixels(images["walk"])
    factor = max(1, min(pixels.shape[:2]) // 256)
    images["concrete_pixels"] = pixels[::factor, ::factor][:384, :384, :]
    coords = np.arange(128) * math.tau / 128
    x, y = np.meshgrid(coords, coords)
    wave = 2*y + 3*x
    dx = .17 * np.cos(wave) + .1 * np.sin(5*y - 3*x)
    dy = .22 * np.cos(wave) + .13 * np.sin(8*y + 5*x)
    normal = np.stack((dx, dy, np.ones_like(dx)), axis=-1)
    normal /= np.linalg.norm(normal, axis=2, keepdims=True)
    images["water_normal"] = save_image("Channel ripples", normal*.5+.5, directory, "PNG")
    images["water_normal"].colorspace_settings.name = "Non-Color"
    return images


def parked_obstacles(sources):
    points = []
    for obj in sources:
        if obj.name.startswith("Parked vehicle body panels"):
            points.extend(tuple((obj.matrix_world @ v.co)[:2]) for v in obj.data.vertices)
    clusters = []
    for point in sorted(set(points)):
        if not clusters or point[0] - clusters[-1][-1][0] > 5:
            clusters.append([])
        clusters[-1].append(point)
    outlines = []
    for cluster in clusters:
        xyz = np.array(cluster, dtype=float)
        if len(xyz) < 4:
            continue
        center = xyz.mean(axis=0)
        _, _, basis = np.linalg.svd(xyz-center, full_matrices=False)
        projected = (xyz-center) @ basis.T
        lo, hi = projected.min(axis=0), projected.max(axis=0)
        corners = [(lo[0],lo[1]),(hi[0],lo[1]),(hi[0],hi[1]),(lo[0],hi[1])]
        outlines.append([[round(float(x), 3), round(float(-y), 3)] for x, y in np.array(corners)@basis+center])
    return outlines


def export(output, directory):
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from cut_marina_rail import open_service_landing
    open_service_landing()
    ctx = bpy.context
    scene = ctx.scene
    depsgraph = ctx.evaluated_depsgraph_get()
    source_scene = [
        obj for collection in scene.collection.children if not collection.name.startswith("06 ")
        for obj in collection.all_objects if obj.type in ("MESH", "CURVE", "FONT")
    ]
    outlines = parked_obstacles(source_scene)
    export_collection = bpy.data.collections.new("Tiled Lagos Island")
    scene.collection.children.link(export_collection)
    images = prepare_images(directory)
    materials, shared = {}, {}
    tiles = defaultdict(lambda: ([], [], [], [], []))
    for obj in source_scene:
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        if mesh is None:
            continue
        transform = obj.matrix_world
        positions = [tuple(transform @ v.co) for v in mesh.vertices]
        uv_data = mesh.uv_layers.active.data if mesh.uv_layers.active else None
        category = obj.name.split(" · ")[0]
        face_rules = FACADE_FACES.get(category)
        props = [material for material in mesh.materials]
        if not props:
            evaluated.to_mesh_clear()
            continue
        for source in props:
            if source and source.name not in materials:
                materials[source.name] = material_for(source, directory, images, shared)
        layer_type = "frontage" if category in FRONTAGE else "trim" if category in TRIM else "district"
        tile_size = TILE_SIZES[layer_type]
        last_detail_level = False
        for face in mesh.polygons:
            source = props[face.material_index]
            if source is None:
                continue
            vertices = face.vertices
            first = positions[vertices[0]]
            if face_rules:
                if face.index % 6 == 0:
                    last_detail_level = math.dist(first[:2], BROAD_STREET) < 83
                if face.index % 6 not in face_rules[0 if last_detail_level else 1]:
                    continue
            center = tuple(sum(positions[i][axis] for i in vertices) / len(vertices) for axis in (0, 1))
            tx, ty = (math.floor(value/tile_size) for value in center)
            level = "trim-upper" if layer_type == "trim" and first[2] > 11.5 else layer_type
            coords, faces, face_mats, face_uvs, colors = tiles[(level,tx,ty)]
            start = len(coords)
            material, scale, use_projection, color = materials[source.name]
            local = [positions[v] for v in vertices]
            coords.extend((x-tx*tile_size, y-ty*tile_size, z) for x,y,z in local)
            faces.append(tuple(range(start, start + len(vertices))))
            face_mats.append(material)
            colors.extend([color]*len(vertices))
            if use_projection:
                nx, ny, nz = face.normal
                if abs(nz) > .68:
                    face_uvs.extend((x/3.2,y/3.2) for x,y,_ in local)
                elif abs(nx) >= abs(ny):
                    face_uvs.extend((y/3.2,z/3.2) for _,y,z in local)
                else:
                    face_uvs.extend((x/3.2,z/3.2) for x,_,z in local)
            elif uv_data:
                face_uvs.extend(tuple(value*scale for value in uv_data[i].uv) for i in face.loop_indices)
            else:
                face_uvs.extend((x/7,y/7) for x,y,_ in local)
        evaluated.to_mesh_clear()
    for obj in list(scene.objects):
        obj.select_set(False)
    triangle_count = 0
    for (layer_type,tx,ty),(verts,faces,face_mats,uvs,colors) in sorted(tiles.items()):
        tile_size = TILE_SIZES[layer_type]
        name = f"Lagos Island {layer_type} {tx:+d} {ty:+d}"
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(verts, [], faces)
        material_index = {}
        for mat in face_mats:
            if mat not in material_index:
                material_index[mat] = len(mesh.materials)
                mesh.materials.append(mat)
        mesh.polygons.foreach_set("material_index", [material_index[mat] for mat in face_mats])
        layer = mesh.uv_layers.new(name="UVMap")
        layer.data.foreach_set("uv", np.array(uvs, dtype=np.float32).ravel())
        colors_attr = mesh.color_attributes.new(name="Art colors", type="BYTE_COLOR", domain="POINT")
        colors_attr.data.foreach_set("color", np.array(colors, dtype=np.float32).ravel())
        mesh.color_attributes.active_color = colors_attr
        mesh.update()
        mesh.calc_loop_triangles()
        triangle_count += len(mesh.loop_triangles)
        tile_obj = bpy.data.objects.new(name,mesh)
        tile_obj.location.x = tx*tile_size
        tile_obj.location.y = ty*tile_size
        tile_obj["DetailLayer"] = layer_type
        tile_obj["TileSize"] = tile_size
        export_collection.objects.link(tile_obj)
        tile_obj.select_set(True)
    scene["ParkedVehicles"] = json.dumps(outlines)
    scene["CitySource"] = "Lagos Island.blend"
    output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(output), export_format="GLB", use_selection=True,
        export_extras=True, export_yup=True, export_image_format="AUTO", export_vertex_color="ACTIVE",
    )
    print(f"Exported {len(tiles)} city tiles, {triangle_count:,} triangles, {len(outlines)} parked vehicle colliders", flush=True)


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--")+1:]
    with TemporaryDirectory(prefix="lagos-textures-", dir="/tmp") as folder:
        export(Path(args[0]), Path(folder))
