"""
Builds the cave behind the About page in Blender and renders it as light layers.

    "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P scripts/make_cave.py -- <out folder>
    uv run --with pillow scripts/pack_cave.py <out folder>

Add wide, tall or side to render only that view, day, left or right for only that light, quick for small drafts, and reuse to skip building the cave
again (it is saved as cave.blend in the out folder). The final pictures take 10 to 20 minutes on a laptop.
Do not start Blender at a low priority: it hangs.

Add room to make the room behind the left doorway instead (the top of the About Me page), and quick for a small draft.

The second command turns the renders into static/cave/*.webp. Every light is its own picture (daylight from
the way in, the lamp in the left passage, the lamp in the right one), so the page can turn each up or down.

Units are metres. x goes right, y goes into the rock, z goes up. The two doorways are in the wall at y = 0.
"""

import math
import random
import sys

import bpy
import numpy as np
import openvdb
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1 :]
OUT = ARGS[0].replace("\\", "/")
QUICK = "quick" in ARGS

DOOR = 2.0  # how far each doorway is from the middle
HALF = 0.98  # half its width
SIDE = 1.75  # height of its straight sides
STONE = 0.34  # thickness of the stones round it
VOXEL = 0.055

random.seed(7)
rng = np.random.default_rng(7)


# --- Rock ---------------------------------------------------------------------------------------


def noise(x, y, z, seed):
    """Smooth value noise, about -1 to 1."""
    table = np.random.default_rng(seed).random((32, 32, 32), dtype=np.float32) * 2 - 1
    ix, iy, iz = (np.floor(v).astype(np.int32) for v in (x, y, z))
    fx, fy, fz = x - ix, y - iy, z - iz
    fx, fy, fz = (f * f * (3 - 2 * f) for f in (fx, fy, fz))
    total = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                weight = (fx if dx else 1 - fx) * (fy if dy else 1 - fy) * (fz if dz else 1 - fz)
                total = total + weight * table[(ix + dx) & 31, (iy + dy) & 31, (iz + dz) & 31]
    return total.astype(np.float32)


def smoothstep(low, high, v):
    t = np.clip((v - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def melt(a, b, k):
    """Smallest of the two, with a soft join."""
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def mesh_from(field, origin, voxel, name):
    grid = openvdb.FloatGrid(background=-1.0)  # air, so the side with the camera stays open
    grid.copyFromArray(field.astype(np.float32))
    points, _, quads = grid.convertToPolygons(isovalue=0.0, adaptivity=0.0)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata((points * voxel + np.array(origin)).tolist(), [], quads.tolist())
    mesh.shade_smooth()
    thing = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(thing)
    return thing


def bend(y):
    """The passages curve away from each other."""
    return 0.11 * np.clip(y - 0.6, 0, None) ** 1.7


def cave():
    lows, highs = (-8.0, -8.5, -0.5), (8.0, 6.0, 7.2)
    axes = [np.arange(a, b, VOXEL, dtype=np.float32) for a, b in zip(lows, highs)]
    # Slices, so it fits in memory
    slices = []
    for part in np.array_split(axes[0], 16):
        x, y, z = np.meshgrid(part, axes[1], axes[2], indexing="ij")

        # The chamber: a wide vault with a nearly flat back wall
        vault = np.sqrt((x / 7.0) ** 2 + (np.clip(z, 0, None) / 5.9) ** 2) - 1
        room = np.maximum(vault * 4.6, y - 0.05 + 0.05 * np.clip(np.abs(x) - 3.6, 0, None) ** 2 * -1)

        # The two passages
        side = np.sign(x)
        across = np.abs(np.abs(x) - DOOR - bend(y))
        above = np.clip(z - SIDE, 0, None)
        hall = np.sqrt(across**2 + above**2) - (HALF + 0.05 + 0.10 * smoothstep(0.5, 1.6, y))
        hall = np.maximum(np.maximum(hall, -y - 0.6), y - 5.0)

        air = melt(room, hall, 0.08)

        # Roughness: big folds, ledges lying flat like limestone, then lumps. Calm round the doorways
        arch = np.sqrt(across**2 + above**2) - HALF
        calm = 1 - 0.93 * (1 - smoothstep(STONE + 0.02, STONE + 0.5, arch)) * (1 - smoothstep(0.35, 1.0, np.abs(y)))
        inside = 1 - 0.6 * smoothstep(0.3, 1.0, y)
        # Only near the surface, which is far quicker
        near = np.abs(air) < 1.2
        a, b, c, d = x[near], y[near], z[near], side[near]
        folds = noise(a * 0.55 + 3, b * 0.55, c * 0.5, 1) * 0.55
        ledges = noise(a * 0.8, b * 0.8 + d, c * 3.1 + a * 0.35, 2) * 0.2
        lumps = (1 - np.abs(noise(a * 2.3, b * 2.3, c * 2.6, 3)) * 2) * 0.12
        grit = np.zeros_like(air)
        grit[near] = noise(a * 6.5, b * 6.5, c * 7.5, 4) * 0.035
        air[near] += (folds + ledges + lumps + grit[near]) * calm[near] * inside[near]

        # Stalactites, longer to the sides so the middle stays clear
        for px, py, length, wide in SPIKES:
            if not part[0] - 0.8 < px < part[-1] + 0.8:
                continue
            top = 5.9 * math.sqrt(max(1 - (px / 7.0) ** 2, 0.05)) + 0.3
            down = (top - z) / length
            cone = np.sqrt((x - px) ** 2 + (y - py) ** 2) - wide * np.clip(1 - down, 0, 1) ** 1.25
            cone = np.maximum(cone, (down - 1) * 0.3) + grit * 0.8
            air = -melt(-air, cone, 0.22)
        for px, py, height, wide in STUMPS:
            if not part[0] - 0.9 < px < part[-1] + 0.9:
                continue
            up = z / height
            cone = np.sqrt((x - px) ** 2 + (y - py) ** 2) - wide * np.clip(1 - up, 0, 1) ** 0.8
            cone = np.maximum(cone, (up - 1) * 0.3) + grit * 0.8
            air = -melt(-air, cone, 0.25)

        # The floor: trodden flat along the ways in, rougher at the sides
        trodden = 1 - smoothstep(0.5, 1.5, np.abs(np.abs(x) - DOOR * np.clip(1 + (y + 3) / 9, 0.3, 1.0)))
        a, b = x[:, :, :1], y[:, :, :1]
        ground = noise(a * 0.9, b * 0.9, a * 0 + 0.5, 5) * 0.12 + noise(a * 3, b * 3, a * 0 + 0.5, 6) * 0.045
        ground = ground * (1 - 0.8 * trodden) + 0.35 * smoothstep(3.6, 6.5, np.abs(x))
        air = np.maximum(air, (ground * (1 - smoothstep(-0.4, 0.1, y) * (np.abs(x) < 3.6)) - z) * 0.9)
        slices.append(air.astype(np.float32))
    return mesh_from(np.concatenate(slices), lows, VOXEL, "Cave")


SPIKES = []
for _ in range(34):
    px = random.choice((-1, 1)) * random.uniform(1.6, 5.6)
    SPIKES.append((px, random.uniform(-3.2, -0.5), random.uniform(0.5, 1.0) + 0.17 * abs(px), random.uniform(0.12, 0.27)))
STUMPS = [(-4.5, -0.9, 1.25, 0.38), (-5.0, -1.7, 0.75, 0.42), (4.7, -0.8, 0.95, 0.4), (5.1, -1.9, 1.35, 0.4), (4.25, -1.5, 0.45, 0.26)]


# --- Materials ------------------------------------------------------------------------------------


def material(name, colour, rough=0.85, metal=0.0, bump=None, spread=None):
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    main = nodes["Principled BSDF"]
    main.inputs["Base Color"].default_value = (*colour, 1)
    main.inputs["Roughness"].default_value = rough
    main.inputs["Metallic"].default_value = metal
    place = nodes.new("ShaderNodeTexCoord")
    if spread:
        spots = nodes.new("ShaderNodeTexNoise")
        spots.inputs["Scale"].default_value = spread[1]
        spots.inputs["Detail"].default_value = 8
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.32
        ramp.color_ramp.elements[1].position = 0.7
        ramp.color_ramp.elements[0].color = (*spread[0], 1)
        ramp.color_ramp.elements[1].color = (*colour, 1)
        links.new(place.outputs["Object"], spots.inputs["Vector"])
        links.new(spots.outputs[0], ramp.inputs[0])
        links.new(ramp.outputs[0], main.inputs["Base Color"])
    if bump:
        rough_map = nodes.new("ShaderNodeTexNoise")
        rough_map.inputs["Scale"].default_value = bump[0]
        rough_map.inputs["Detail"].default_value = 10
        rough_map.inputs["Roughness"].default_value = 0.62
        height = nodes.new("ShaderNodeBump")
        height.inputs["Distance"].default_value = bump[1]
        links.new(place.outputs["Object"], rough_map.inputs["Vector"])
        links.new(rough_map.outputs[0], height.inputs["Height"])
        links.new(height.outputs[0], main.inputs["Normal"])
    return made


def glowing(name):
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    main = made.node_tree.nodes["Principled BSDF"]
    main.inputs["Base Color"].default_value = (0.9, 0.6, 0.25, 1)
    main.inputs["Emission Color"].default_value = (1.0, 0.62, 0.22, 1)
    return made


# --- Things ---------------------------------------------------------------------------------------


def add(thing, stuff, bevel=0.0, parent=None):
    thing.data.materials.append(stuff)
    if bevel:
        soft = thing.modifiers.new("Soft", "BEVEL")
        soft.width, soft.segments = bevel, 3
    if parent:
        thing.parent = parent
    return thing


def box(at, size, stuff, bevel=0.02, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=turn)
    thing = bpy.context.object
    thing.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return add(thing, stuff, bevel)


def rod(a, b, radius, stuff, bevel=0.0):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=(b - a).length, location=(a + b) / 2, vertices=40)
    thing = bpy.context.object
    thing.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    thing.data.shade_smooth() if not bevel else None
    return add(thing, stuff, bevel)


def ring(at, radius, thick, stuff, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        location=at, rotation=turn, major_radius=radius, minor_radius=thick, major_segments=64, minor_segments=14
    )
    bpy.context.object.data.shade_smooth()
    return add(bpy.context.object, stuff)


def doorway(middle, stuff):
    """Cut stones round the opening, like the tunnel on the mountain."""

    def stone(inner_a, inner_b, outer_b, outer_a, front, back):
        corners = [inner_a, inner_b, outer_b, outer_a]
        verts = [(middle + x, front, z) for x, z in corners] + [(middle + x, back, z) for x, z in corners]
        faces = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
        mesh = bpy.data.meshes.new("Stone")
        mesh.from_pydata(verts, [], faces)
        thing = bpy.data.objects.new("Stone", mesh)
        bpy.context.scene.collection.objects.link(thing)
        add(thing, stuff, 0.028)

    gap = 0.012
    rows = 4
    for way in (-1, 1):
        for i in range(rows):
            low, high = SIDE * i / rows + gap, SIDE * (i + 1) / rows - gap
            wide = STONE + (0.09 if i % 2 == 0 else 0) + random.uniform(-0.02, 0.02)
            front = -0.3 + random.uniform(-0.03, 0.03)
            stone((way * HALF, low), (way * HALF, high), (way * (HALF + wide), high), (way * (HALF + wide), low), front, 0.35)
    count = 9
    for i in range(count):
        a, b = math.pi * i / count + gap, math.pi * (i + 1) / count - gap
        key = i == count // 2
        out = HALF + STONE + (0.12 if key else random.uniform(-0.02, 0.03))
        at = lambda angle, r: (math.cos(angle) * r, SIDE + math.sin(angle) * r)
        stone(at(a, HALF), at(b, HALF), at(b, out), at(a, out), -0.3 - (0.07 if key else random.uniform(-0.03, 0.03)), 0.35)


def lantern(x, y, z, metal, glow, size=1.0, hung=True):
    s = size
    rod((x, y, z - 0.16 * s), (x, y, z + 0.13 * s), 0.095 * s, glow)
    rod((x, y, z - 0.21 * s), (x, y, z - 0.16 * s), 0.14 * s, metal, 0.01)
    rod((x, y, z + 0.13 * s), (x, y, z + 0.18 * s), 0.135 * s, metal, 0.01)
    rod((x, y, z + 0.18 * s), (x, y, z + 0.25 * s), 0.07 * s, metal, 0.01)
    for i in range(4):
        turn = math.pi / 4 + i * math.pi / 2
        px, py = x + math.cos(turn) * 0.118 * s, y + math.sin(turn) * 0.118 * s
        rod((px, py, z - 0.18 * s), (px, py, z + 0.15 * s), 0.009 * s, metal)
    ring((x, y, z + 0.32 * s), 0.08 * s, 0.009 * s, metal, (math.pi / 2, 0, 0))
    if hung:
        rod((x, y, z + 0.4 * s), (x, y, SIDE + HALF + 0.2), 0.008, metal)


def lamp(name, at, watts, radius, colour=(1.0, 0.56, 0.2)):
    data = bpy.data.lights.new(name, "POINT")
    data.energy, data.shadow_soft_size, data.color = watts, radius, colour
    thing = bpy.data.objects.new(name, data)
    thing.location = at
    bpy.context.scene.collection.objects.link(thing)
    return thing


def rucksack(x, y):
    """Somebody lives down the left passage: a rucksack with a bedroll, and a stick against the wall."""
    canvas = material("Canvas", (0.07, 0.2, 0.15), 0.9, bump=(60, 0.01))
    strap = material("Strap", (0.24, 0.11, 0.045), 0.6)
    roll = material("Bedroll", (0.62, 0.36, 0.07), 0.95, bump=(40, 0.01))
    wood = material("Wood", (0.3, 0.17, 0.08), 0.7, bump=(20, 0.02))
    turn = (math.radians(-9), 0, math.radians(14))
    box((x, y, 0.36), (0.56, 0.32, 0.68), canvas, 0.12, turn)
    box((x - 0.035, y - 0.17, 0.27), (0.4, 0.16, 0.34), canvas, 0.07, turn)
    box((x - 0.01, y - 0.06, 0.64), (0.6, 0.42, 0.18), canvas, 0.085, turn)
    for way in (-0.13, 0.13):
        box((x + way - 0.03, y - 0.262, 0.5), (0.045, 0.02, 0.34), strap, 0.008, turn)
    rod((x - 0.4, y - 0.08, 0.81), (x + 0.4, y + 0.1, 0.81), 0.125, roll, 0.03)
    for way in (-0.2, 0.2):
        ring((x + way, y + way * 0.23 + 0.01, 0.81), 0.128, 0.014, strap, (0, math.pi / 2, math.radians(13)))
    rod((x - 0.62, y - 0.12, 0.02), (x - 0.4, y + 0.36, 1.72), 0.024, wood)


def books(x, y, metal, glow):
    """The guides: a pile of books on a crate with a lantern on top."""
    paper = material("Paper", (0.8, 0.72, 0.56), 0.9)
    wood = material("Crate", (0.33, 0.19, 0.09), 0.75, bump=(18, 0.02))
    covers = [(0.05, 0.22, 0.17), (0.72, 0.5, 0.06), (0.36, 0.07, 0.05), (0.08, 0.17, 0.3)]
    for i in range(3):
        box((x, y, 0.09 + i * 0.165), (0.86, 0.56, 0.135), wood, 0.012)
    box((x, y + 0.02, 0.27), (0.8, 0.5, 0.5), material("Dark", (0.03, 0.02, 0.015)), 0.0)
    for way in (-0.39, 0.39):
        box((x + way, y - 0.29, 0.255), (0.085, 0.03, 0.51), wood, 0.008)
    z = 0.52
    for i, (colour, wide) in enumerate(zip(covers, (0.62, 0.56, 0.58, 0.46))):
        tall = (0.115, 0.085, 0.1, 0.07)[i]
        turn = (0, 0, math.radians((4, -9, 7, -16)[i]))
        cover = material(f"Cover {i}", colour, 0.55)
        box((x, y, z + tall / 2), (wide - 0.03, 0.375, tall - 0.026), paper, 0.0, turn)
        box((x, y, z + 0.007), (wide, 0.4, 0.014), cover, 0.004, turn)
        box((x, y, z + tall - 0.007), (wide, 0.4, 0.014), cover, 0.004, turn)
        away = Vector((0, -0.194, 0))
        away.rotate(__import__("mathutils").Euler(turn))
        box((x + away.x, y + away.y, z + tall / 2), (wide, 0.016, tall), cover, 0.006, turn)
        z += tall
    lantern(x, y, z + 0.17, metal, glow, 0.8, hung=False)


# --- Scene ----------------------------------------------------------------------------------------


def build():
    for thing in list(bpy.data.objects):
        bpy.data.objects.remove(thing)
    rock = material("Rock", (0.42, 0.36, 0.29), 0.88, bump=(5.5, 0.07), spread=((0.17, 0.165, 0.155), 0.9))
    cut = material("Cut stone", (0.66, 0.59, 0.47), 0.85, bump=(9, 0.025), spread=((0.46, 0.41, 0.33), 2.4))
    metal = material("Iron", (0.05, 0.045, 0.04), 0.45, 0.8)
    glows = {"left": glowing("Glow left"), "right": glowing("Glow right")}
    cave().data.materials.append(rock)
    lamps = {}
    for name, way in (("left", -1), ("right", 1)):
        x = way * DOOR
        doorway(x, cut)
        lantern(x, 0.55, 2.02, metal, glows[name])
        far = 3.3
        lamps[name] = [
            lamp(f"{name} near", (x, 0.55, 2.02), 150, 0.12),
            lamp(f"{name} spill", (x, -1.0, 1.7), 48, 0.35),
            lamp(f"{name} far", (x + way * (float(bend(np.float32(far))) - 0.25), far, 1.7), 420, 0.3, (1.0, 0.6, 0.25)),
        ]
    rucksack(-3.72, -0.95)
    books(3.8, -0.95, metal, glows["right"])
    lamps["right"].append(lamp("right books", (3.8, -0.98, 1.08), 16, 0.08))

    data = bpy.data.lights.new("Day", "AREA")
    data.energy, data.size, data.size_y, data.shape, data.color = 420, 5.0, 3.0, "RECTANGLE", (0.55, 0.78, 1.0)
    day = bpy.data.objects.new("Day", data)
    day.location = (-4.2, -7.4, 3.4)
    day.rotation_euler = (Vector((0.6, 0.0, 1.6)) - day.location).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(day)
    lamps["day"] = [day]
    eye, lamps["side"] = side_wall(rock)
    return lamps, glows, eye


def side_wall(stuff):
    """The rock down the sides of the page: close on the left, falling away to the right. Far off to the side."""
    step = 0.03
    across, up = np.arange(0, 2.6, step, dtype=np.float32), np.arange(0, 11.0, step, dtype=np.float32)
    x, z = np.meshgrid(across, up, indexing="ij")
    flat = np.zeros_like(x)
    edge = x + noise(flat, flat + 0.5, z * 0.7, 11) * 0.45 + noise(flat, x * 2, z * 2.2, 12) * 0.16
    y = 2.6 * smoothstep(0.5, 2.3, edge) ** 1.3
    y += noise(x * 0.8, flat + 2.5, z * 0.8, 13) * 0.4 + noise(x * 0.9, flat, z * 3.3 + x, 14) * 0.17
    y += np.abs(noise(x * 2.4, flat, z * 2.6, 15)) * 0.25 + noise(x * 7, flat, z * 7.5, 16) * 0.035
    points = np.stack([x + 40, y, z], axis=-1).reshape(-1, 3)
    n, m = x.shape
    first = (np.arange(n - 1)[:, None] * m + np.arange(m - 1)[None, :]).reshape(-1)
    mesh = bpy.data.meshes.new("Side")
    mesh.from_pydata(points.tolist(), [], np.stack([first, first + m, first + m + 1, first + 1], axis=-1).tolist())
    mesh.shade_smooth()
    thing = bpy.data.objects.new("Side", mesh)
    bpy.context.scene.collection.objects.link(thing)
    thing.data.materials.append(stuff)
    warm = bpy.data.lights.new("Side warm", "SUN")
    warm.energy, warm.angle, warm.color = 2.6, 0.12, (1.0, 0.62, 0.3)
    light = bpy.data.objects.new("Side warm", warm)
    light.rotation_euler = Vector((-0.55, 0.4, -1.0)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(light)
    cool = bpy.data.lights.new("Side cool", "SUN")
    cool.energy, cool.angle, cool.color = 0.35, 0.6, (0.55, 0.78, 1.0)
    other = bpy.data.objects.new("Side cool", cool)
    other.rotation_euler = Vector((0.9, 0.35, 0.3)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(other)
    data = bpy.data.cameras.new("Side")
    data.type, data.ortho_scale = "ORTHO", 9.2
    eye = bpy.data.objects.new("Side camera", data)
    eye.location, eye.rotation_euler = (41.0, -6, 5.5), (math.pi / 2, 0, 0)
    bpy.context.scene.collection.objects.link(eye)
    return eye, [light, other]


def camera(name, wide, low, high):
    """Looks straight at the wall, showing `wide` metres of it between the heights `low` and `high`."""
    data = bpy.data.cameras.new(name)
    away = 9.2
    data.sensor_fit = "HORIZONTAL"
    data.sensor_width = 36
    data.lens = 36 * away / wide
    thing = bpy.data.objects.new(name, data)
    thing.location = (0, -away, 1.75)
    data.shift_y = ((low + high) / 2 - 1.75) / wide
    thing.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.scene.collection.objects.link(thing)


# Camera, metres it shows, and the size of the picture
PICTURES = {"wide": (1600, 767), "tall": (800, 800), "side": (400, 1840)}


def prepare():
    """Builds everything and saves it as cave.blend, with each light marked with its layer."""
    lamps, _, _ = build()
    for layer, group in lamps.items():
        for thing in group:
            thing["layer"] = layer
    camera("Wide", 14.6, -0.95, 6.05)
    camera("Tall", 7.7, -0.95, 6.75)
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new("Dark")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 16
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 5
    scene.cycles.sample_clamp_indirect = 6
    scene.render.use_persistent_data = True
    scene.view_settings.view_transform = "Standard"
    scene.render.image_settings.file_format = "PNG"
    bpy.ops.wm.save_as_mainfile(filepath=SCENE)


def picture(view, layer):
    scene = bpy.context.scene
    scene.cycles.samples = 12
    scene.camera = bpy.data.objects[{"wide": "Wide", "tall": "Tall", "side": "Side camera"}[view]]
    scene.render.resolution_x, scene.render.resolution_y = PICTURES[view]
    scene.render.resolution_percentage = 40 if QUICK else 100
    for thing in bpy.data.objects:
        if "layer" in thing:
            thing.hide_render = thing["layer"] != layer
    for name in ("left", "right"):
        glow = bpy.data.materials[f"Glow {name}"].node_tree.nodes["Principled BSDF"]
        glow.inputs["Emission Strength"].default_value = 9 if name == layer else 0
    scene.render.filepath = f"{OUT}/{view}-{layer}.png"
    bpy.ops.render.render(write_still=True)


# --- The room behind the left doorway (About Me) ----------------------------------------------------


def room_rock():
    """A low, round den. The wall behind the desk is calm, with a shelf cut into it for books."""
    voxel, lows, highs = 0.05, (-6.6, -8.0, -0.4), (6.6, 2.0, 5.2)
    x, y, z = np.meshgrid(*[np.arange(a, b, voxel, dtype=np.float32) for a, b in zip(lows, highs)], indexing="ij")
    vault = np.sqrt((x / 5.6) ** 2 + (np.clip(z, 0, None) / 4.2) ** 2) - 1
    air = np.maximum(vault * 3.8, y - 0.1 + 0.07 * np.clip(np.abs(x + 1.5) - 1.8, 0, None) ** 2)
    calm = 0.32 + 0.68 * smoothstep(1.9, 3.4, np.abs(x + 1.7))
    near = np.abs(air) < 1.2
    a, b, c = x[near], y[near], z[near]
    rough = noise(a * 0.6 + 9, b * 0.6, c * 0.5, 21) * 0.5 + noise(a * 0.8, b * 0.8, c * 3.0 + a * 0.3, 22) * 0.2
    rough += (1 - np.abs(noise(a * 2.3, b * 2.3, c * 2.6, 23)) * 2) * 0.11
    air[near] += rough * calm[near] + noise(a * 6.5, b * 6.5, c * 7.5, 24) * 0.03
    # The shelf: a flat bottom and a round top
    sx, sz = np.abs(x - SHELF[0]), z - SHELF[1]
    arch = np.sqrt(sx**2 + np.clip(sz, 0, None) ** 2) - 0.56
    shelf = np.maximum(np.maximum(arch, -sz), y - 0.5) + noise(x * 5, y * 5, z * 5, 25) * 0.012
    air = melt(air, np.maximum(shelf, -y - 1.2), 0.05)
    ground = noise(x * 0.9, y * 0.9, x * 0 + 0.5, 26) * 0.07 + noise(x * 3, y * 3, x * 0 + 0.5, 27) * 0.03
    ground *= smoothstep(1.4, 2.8, np.sqrt((x + 1.9) ** 2 + ((y + 1.4) * 1.2) ** 2))
    ground += 0.4 * smoothstep(3.4, 5.6, np.abs(x))
    return mesh_from(np.maximum(air, (ground - z) * 0.9 * (y < 0.05) - 9 * (y >= 0.05)), lows, voxel, "Room")


SHELF = (-0.66, 1.45)


def shining(name, colour, strength):
    made = material(name, colour)
    main = made.node_tree.nodes["Principled BSDF"]
    main.inputs["Emission Color"].default_value = (*colour, 1)
    main.inputs["Emission Strength"].default_value = strength
    return made


def laptop(x, y, z):
    shell = material("Laptop", (0.3, 0.31, 0.32), 0.35, 0.7)
    dark = material("Keys", (0.02, 0.02, 0.022), 0.6)
    box((x, y, z + 0.012), (0.62, 0.42, 0.024), shell, 0.008)
    box((x, y + 0.04, z + 0.026), (0.54, 0.2, 0.006), dark, 0.002)
    lean = math.radians(-14)
    up, out = Vector((0, -math.sin(lean), math.cos(lean))), Vector((0, -math.cos(lean), -math.sin(lean)))
    foot = Vector((x, y + 0.21, z + 0.02))
    box(foot + up * 0.21, (0.62, 0.018, 0.42), shell, 0.008, (lean, 0, 0))
    box(foot + up * 0.215 + out * 0.011, (0.575, 0.004, 0.37), shining("Screen", (0.012, 0.05, 0.05), 1.0), 0, (lean, 0, 0))
    # Lines of code
    inks = [shining(f"Ink {i}", c, 2.2) for i, c in enumerate([(1.0, 0.55, 0.16), (0.2, 0.75, 0.6), (0.75, 0.8, 0.75)])]
    rows = [(0, 0.13, 0), (0, 0.24, 2), (1, 0.18, 1), (1, 0.29, 2), (2, 0.15, 0), (2, 0.22, 1), (1, 0.08, 2), (0, 0.17, 0), (0, 0.05, 2)]
    for i, (inset, long, ink) in enumerate(rows):
        left = x - 0.25 + inset * 0.04
        box(foot + up * (0.365 - i * 0.036) + out * 0.014 + Vector((left + long / 2 - x, 0, 0)), (long, 0.003, 0.013), inks[ink], 0, (lean, 0, 0))


def pinned_map(x, z, rock):
    """A map of the mountain, pinned to the wall."""
    bpy.context.view_layer.update()
    hits = [rock.ray_cast(Vector((x + a, -3, z + b)), Vector((0, 1, 0))) for a in (-0.45, 0, 0.45) for b in (-0.33, 0, 0.33)]
    y = min(hit[1].y for hit in hits if hit[0]) - 0.02
    turn = math.radians(-3)
    paper = material("Map", (0.72, 0.6, 0.4), 0.95, spread=((0.6, 0.47, 0.29), 3))
    ink = material("Map ink", (0.13, 0.22, 0.17), 0.9)
    snow = material("Map snow", (0.88, 0.84, 0.74), 0.9)
    trail = material("Map trail", (0.9, 0.3, 0.06), 0.9)
    box((x, y, z), (1.0, 0.012, 0.74), paper, 0.004, (0, turn, 0))

    def flat(corners, stuff, lift):
        mesh = bpy.data.meshes.new("Map shape")
        mesh.from_pydata([(a, 0, b) for a, b in corners], [], [tuple(range(len(corners)))])
        thing = bpy.data.objects.new("Map shape", mesh)
        thing.location, thing.rotation_euler = (x, y - 0.007 - lift, z), (0, turn, 0)
        bpy.context.scene.collection.objects.link(thing)
        add(thing, stuff)

    flat([(-0.4, -0.24), (-0.16, 0.12), (0.06, -0.24)], ink, 0.001)
    flat([(-0.2, -0.24), (0.1, 0.27), (0.42, -0.24)], ink, 0.002)
    flat([(0.017, 0.13), (0.1, 0.27), (0.188, 0.13), (0.13, 0.17), (0.095, 0.115), (0.06, 0.165)], snow, 0.003)
    path = [(-0.1, -0.21), (0.16, -0.14), (0.0, -0.05), (0.15, 0.03), (0.085, 0.1)]
    for (a, b), (c, d) in zip(path, path[1:]):
        for i in range(4):
            s, e = i / 4 + 0.04, i / 4 + 0.17
            p, q = (a + (c - a) * s, b + (d - b) * s), (a + (c - a) * e, b + (d - b) * e)
            side = Vector((-(q[1] - p[1]), q[0] - p[0])).normalized() * 0.007
            flat([(p[0] - side.x, p[1] - side.y), (q[0] - side.x, q[1] - side.y), (q[0] + side.x, q[1] + side.y), (p[0] + side.x, p[1] + side.y)], trail, 0.004)
    pin = material("Pin", (0.75, 0.16, 0.06), 0.35)
    for a in (-0.44, 0.44):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.022, location=(x + a, y - 0.02, z + 0.31 + a * math.sin(-turn)))
        add(bpy.context.object, pin)


def furnish(rock, metal, glow):
    wood = material("Desk", (0.36, 0.2, 0.09), 0.6, bump=(16, 0.012), spread=((0.22, 0.115, 0.05), 5))
    pages = material("Pages", (0.8, 0.72, 0.56), 0.9)
    clay = material("Clay", (0.62, 0.24, 0.1), 0.5)
    covers = [
        material(f"Book {i}", c, 0.55)
        for i, c in enumerate([(0.05, 0.22, 0.17), (0.72, 0.5, 0.06), (0.36, 0.07, 0.05), (0.08, 0.17, 0.3), (0.55, 0.27, 0.1)])
    ]
    # The desk: three planks on two trestles
    x, y, top = -1.95, -0.95, 0.86
    for i in range(3):
        box((x + (0.02, -0.015, 0.01)[i], y - 0.27 + i * 0.27, top - 0.035), (2.05, 0.262, 0.07), wood, 0.014)
    for way in (-0.8, 0.8):
        for lean in (-0.3, 0.3):
            rod((x + way, y + lean, 0.0), (x + way, y + lean * 0.55, top - 0.07), 0.038, wood)
        rod((x + way, y - 0.24, 0.32), (x + way, y + 0.24, 0.32), 0.025, wood)
    laptop(x + 0.05, y - 0.06, top)
    # A mug, and a small pile of books
    rod((x + 0.58, y - 0.16, top), (x + 0.58, y - 0.16, top + 0.125), 0.052, clay, 0.008)
    ring((x + 0.64, y - 0.16, top + 0.065), 0.034, 0.009, clay, (math.pi / 2, 0, 0))
    z = top
    for i, wide in enumerate((0.42, 0.38, 0.33)):
        turn = (0, 0, math.radians((5, -8, 12)[i]))
        box((x - 0.68, y, z + 0.032), (wide - 0.02, 0.27, 0.05), pages, 0, turn)
        for h in (0.005, 0.06):
            box((x - 0.68, y, z + h), (wide, 0.29, 0.01), covers[i + 1], 0.003, turn)
        z += 0.066
    # Books on the shelf in the rock
    left, floor = SHELF[0] - 0.42, SHELF[1] + 0.0
    for i, (thick, tall) in enumerate([(0.07, 0.34), (0.05, 0.3), (0.085, 0.37), (0.06, 0.33), (0.07, 0.39), (0.05, 0.31), (0.075, 0.35)]):
        lean = math.radians(13) if i == 6 else 0
        at = left + thick / 2 + (0.045 if i == 6 else 0)
        box((at, 0.12, floor + tall / 2), (thick, 0.24, tall), covers[i % 5], 0.006, (0, lean * -1, 0))
        left += thick + 0.006
    rod((SHELF[0] + 0.33, 0.1, floor), (SHELF[0] + 0.33, 0.1, floor + 0.15), 0.075, clay, 0.01)
    leaf = material("Leaf", (0.09, 0.25, 0.1), 0.6)
    for i in range(9):
        turn, tilt = i * 2.4, 0.5 + 0.35 * (i % 3)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=16, ring_count=8)
        blade = bpy.context.object
        blade.scale = (0.022, 0.008, 0.085)
        away = Vector((math.cos(turn) * math.sin(tilt), math.sin(turn) * math.sin(tilt), math.cos(tilt)))
        blade.rotation_euler = away.to_track_quat("Z", "Y").to_euler()
        blade.location = Vector((SHELF[0] + 0.33, 0.1, floor + 0.15)) + away * 0.085
        blade.data.shade_smooth()
        add(blade, leaf)
    # A stool, pushed to one side, and a round rug
    sx, sy = -0.95, -1.85
    rod((sx, sy, 0.47), (sx, sy, 0.53), 0.21, wood, 0.015)
    for i in range(3):
        turn = i * math.tau / 3 + 0.5
        rod((sx + math.cos(turn) * 0.23, sy + math.sin(turn) * 0.23, 0), (sx + math.cos(turn) * 0.12, sy + math.sin(turn) * 0.12, 0.48), 0.024, wood)
    for i, (size, colour) in enumerate([(1.25, (0.42, 0.1, 0.05)), (1.08, (0.72, 0.5, 0.2)), (0.98, (0.42, 0.1, 0.05)), (0.55, (0.07, 0.2, 0.16))]):
        rug = material(f"Rug {i}", colour, 1.0, bump=(70, 0.01))
        rod((-1.95, -1.75, 0.0), (-1.95, -1.75, 0.02 + i * 0.003), size, rug)
    pinned_map(-3.05, 2.0, rock)
    rucksack(-3.85, -1.0)
    # The lantern hangs from the roof over the desk
    lantern(-1.7, -0.75, 2.3, metal, glow, 1.05, hung=False)
    rod((-1.7, -0.75, 2.71), (-1.7, -0.75, 5.0), 0.008, metal)


def room():
    for thing in list(bpy.data.objects):
        bpy.data.objects.remove(thing)
    stone = material("Rock", (0.42, 0.36, 0.29), 0.88, bump=(5.5, 0.07), spread=((0.17, 0.165, 0.155), 0.9))
    metal = material("Iron", (0.05, 0.045, 0.04), 0.45, 0.8)
    glow = glowing("Glow")
    glow.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 9
    rock = room_rock()
    rock.data.materials.append(stone)
    furnish(rock, metal, glow)
    lamp("Lantern", (-1.7, -0.75, 2.3), 400, 0.12)
    lamp("Spill", (-1.9, -3.0, 2.1), 120, 0.5)
    lamp("Screen glow", (-1.9, -1.35, 1.1), 3, 0.15, (0.3, 0.9, 0.8))
    data = bpy.data.cameras.new("Room")
    data.sensor_width, data.lens = 36, 26
    eye = bpy.data.objects.new("Room", data)
    eye.location = (-0.15, -7.3, 1.75)
    eye.rotation_euler = (Vector((-0.15, 0, 1.45)) - eye.location).to_track_quat("-Z", "Y").to_euler()
    scene = bpy.context.scene
    scene.collection.objects.link(eye)
    scene.camera = eye
    scene.world = bpy.data.worlds.new("Dark")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.55, 0.78, 1.0, 1)
    scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.012
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 16 if QUICK else 32
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 5
    scene.cycles.sample_clamp_indirect = 6
    scene.view_settings.view_transform = "Standard"
    scene.render.image_settings.file_format = "PNG"
    scene.render.resolution_x, scene.render.resolution_y = 1920, 900
    scene.render.resolution_percentage = 45 if QUICK else 100
    scene.render.filepath = f"{OUT}/room.png"
    bpy.ops.render.render(write_still=True)


if "room" in ARGS:
    room()
    sys.exit()

SCENE = f"{OUT}/cave.blend"
wanted = [view for view in PICTURES if view in ARGS] or list(PICTURES)
if "reuse" in ARGS:
    bpy.ops.wm.open_mainfile(filepath=SCENE)
else:
    prepare()
for view in wanted:
    layers = ("side",) if view == "side" else ("day", "left", "right")
    for layer in [name for name in layers if name in ARGS] or layers:
        picture(view, layer)
