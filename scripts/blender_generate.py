"""Generate 26 lightweight A-Z educational 3D GLB models with Blender.

Usage:
  blender --background --factory-startup --python scripts/blender_generate.py -- --output dist/models

Only the build process needs Blender/Python; browsers load exported static GLB files.
The models are original procedural low-poly meshes, not downloaded assets.
"""
import bpy
import json
import math
import argparse
from pathlib import Path

WORDS = [
    ("A", "Apple", "स्याउ"), ("B", "Ball", "बल"), ("C", "Cat", "बिरालो"),
    ("D", "Dog", "कुकुर"), ("E", "Elephant", "हात्ती"), ("F", "Fish", "माछा"),
    ("G", "Grapes", "अङ्गुर"), ("H", "House", "घर"), ("I", "Ice Cream", "आइसक्रिम"),
    ("J", "Jug", "जग"), ("K", "Kite", "चङ्गा"), ("L", "Lion", "सिंह"),
    ("M", "Mango", "आँप"), ("N", "Nest", "गुँड"), ("O", "Orange", "सुन्तला"),
    ("P", "Parrot", "सुगा"), ("Q", "Queen", "रानी"), ("R", "Rabbit", "खरायो"),
    ("S", "Sun", "सूर्य"), ("T", "Tiger", "बाघ"), ("U", "Umbrella", "छाता"),
    ("V", "Van", "भ्यान"), ("W", "Watch", "घडी"), ("X", "Xylophone", "जाइलोफोन"),
    ("Y", "Yak", "चौँरी गाई"), ("Z", "Zebra", "जेब्रा")
]
COLORS = {
    "red": (0.95, 0.17, 0.22, 1), "blue": (0.15, 0.45, 0.88, 1),
    "green": (0.14, 0.65, 0.37, 1), "yellow": (1, 0.73, 0.15, 1),
    "orange": (0.98, 0.45, 0.12, 1), "purple": (0.51, 0.31, 0.86, 1),
    "white": (0.96, 0.95, 0.90, 1), "black": (0.12, 0.14, 0.20, 1),
    "brown": (0.48, 0.26, 0.15, 1), "pink": (0.97, 0.60, 0.70, 1),
    "cream": (1.0, 0.86, 0.64, 1), "gray": (0.61, 0.65, 0.72, 1)
}
MATERIALS = {}

def material(color):
    if color not in MATERIALS:
        m = bpy.data.materials.new(name="BalSansar_" + color)
        m.diffuse_color = COLORS[color]
        m.use_nodes = True
        shader = m.node_tree.nodes.get("Principled BSDF")
        if shader:
            shader.inputs["Base Color"].default_value = COLORS[color]
            shader.inputs["Roughness"].default_value = 0.65
        MATERIALS[color] = m
    return MATERIALS[color]

def paint(obj, color):
    obj.data.materials.append(material(color))
    return obj

def ball(x, y, z, sx, sy, sz, color, name="Shape"):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, location=(x, y, z))
    obj = bpy.context.object
    obj.name = name
    obj.scale = (sx, sy, sz)
    return paint(obj, color)

def box(x, y, z, sx, sy, sz, color, name="Block"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    obj = bpy.context.object
    obj.name = name
    obj.scale = (sx, sy, sz)
    return paint(obj, color)

def cylinder(x, y, z, radius, height, color, name="Cylinder", vertices=16, rot=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=height, location=(x, y, z))
    obj = bpy.context.object
    obj.name = name
    if rot is not None:
        obj.rotation_euler = rot
    return paint(obj, color)

def cone(x, y, z, radius, height, color, vertices=12, name="Cone", rot=None):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius, radius2=0.0, depth=height, location=(x, y, z))
    obj = bpy.context.object
    obj.name = name
    if rot:
        obj.rotation_euler = rot
    return paint(obj, color)

def ring(x, y, z, major, minor, color, rot=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=20,
                                     minor_segments=6, location=(x, y, z))
    obj = bpy.context.object
    if rot:
        obj.rotation_euler = rot
    return paint(obj, color)

def animal(main, ears, muzzle="cream", horns=False, stripes=False):
    ball(0.9, 0, 0.45, 0.72, 0.45, 0.42, main, "Animal body")
    ball(1.30, -0.03, 1.02, 0.46, 0.38, 0.48, main, "Head")
    ball(1.68, -0.23, 0.97, 0.18, 0.16, 0.14, muzzle, "Snout")
    ball(1.64, -0.41, 1.11, 0.056, 0.045, 0.056, "black", "Eye")
    for side in [-1, 1]:
        ball(1.09 + .46 * (side > 0), 0, 1.49, .18, .14, .28, ears, "Ear")
        box(.52, side * .32, .09, .18, .18, .46, main, "Leg")
        box(1.18, side * .32, .09, .18, .18, .46, main, "Leg")
    if horns:
        for x in (1.03, 1.57):
            cone(x, 0, 1.65, .14, .53, "cream")
    if stripes:
        for x in (.53, .78, 1.03):
            box(x, -.39, .65, .09, .08, .46, "black", "Stripe")

def build_item(letter):
    x, z = .95, .73
    if letter in ("A", "M", "O"):
        color = {"A": "red", "M": "yellow", "O": "orange"}[letter]
        ball(x, 0, z, .65, .56, .69, color, "Fruit")
        cylinder(x, 0, z + .74, .05, .32, "brown", "Stem")
        ball(x + .23, 0, z + .86, .27, .10, .13, "green", "Leaf")
    elif letter == "B":
        ball(x, 0, z, .69, .69, .69, "blue", "Ball")
        ring(x, -.55, z, .42, .055, "white", (math.pi / 2, 0, 0))
    elif letter == "C":
        animal("gray", "pink")
    elif letter == "D":
        animal("brown", "brown")
    elif letter == "E":
        ball(.85, 0, .62, .83, .51, .58, "gray", "Elephant body")
        ball(1.42, 0, 1.0, .49, .44, .49, "gray", "Head")
        for yy in (-.42, .42):
            ball(1.23, yy, 1.08, .33, .14, .38, "gray", "Ear")
            box(.53, yy * .6, .10, .21, .22, .41, "gray", "Leg")
        for zz in (.84,.57,.34):
            ball(1.77, -.12, zz, .18, .18, .23, "gray", "Trunk")
        ball(1.65, -.41, 1.15, .055, .04, .055, "black", "Eye")
    elif letter == "F":
        ball(.90,0,.79,.78,.36,.46,"blue","Fish")
        cone(.15,0,.79,.40,.67,"purple",4,rot=(0,math.pi/2,0))
        cone(.90,0,1.30,.24,.50,"yellow",4)
        ball(1.42,-.31,.93,.07,.05,.07,"black","Fish eye")
    elif letter == "G":
        for i in range(7):
            xx=.65+(i%3)*.3
            zz=.50+(i//3)*.32
            ball(xx,0,zz,.23,.23,.23,"purple","Grape")
        ball(.92,0,1.47,.27,.12,.12,"green","Leaf")
    elif letter == "H":
        box(.90,0,.52,1.30,1.10,1.10,"cream","House")
        cone(.90,0,1.42,1.04,.85,"red",4,"Roof",rot=(0,0,math.pi/4))
        box(.90,-.57,.15,.32,.05,.46,"brown","Door")
        box(1.30,-.59,.72,.28,.04,.26,"blue","Window")
    elif letter == "I":
        cone(.95,0,.49,.48,.99,"orange",name="Cone",rot=(math.pi,0,0))
        ball(.95,0,1.12,.52,.52,.52,"pink","Ice cream scoop")
        ball(.97,-.1,1.60,.11,.11,.11,"red","Cherry")
    elif letter == "J":
        cylinder(.88,0,.75,.50,1.24,"blue","Jug")
        ring(1.48,0,.81,.39,.08,"yellow",rot=(math.pi/2,0,0))
        cone(.88,0,1.42,.59,.16,"blue")
    elif letter == "K":
        box(.96,0,.99,.95,.07,.95,"purple","Kite diamond").rotation_euler[1]=math.pi/4
        for i in range(3):
            ball(.97,-.03,.3-i*.21,.09,.08,.10,"red","Kite tail")
    elif letter == "L":
        ball(.90,0,.73,.77,.50,.72,"orange","Lion mane")
        ball(1.0,-.35,.80,.52,.26,.51,"yellow","Lion face")
        ball(.83,-.58,.87,.065,.04,.06,"black")
        ball(1.21,-.58,.87,.065,.04,.06,"black")
    elif letter == "N":
        ring(.98,0,.45,.60,.19,"brown")
        for dx in (-.27,0,.27):
            ball(.97+dx,0,.52,.17,.16,.26,"cream","Egg")
    elif letter == "P":
        ball(.88,0,.57,.48,.33,.70,"green","Parrot")
        ball(1.05,0,1.31,.34,.32,.33,"green","Head")
        cone(1.47,-.02,1.27,.18,.34,"orange",rot=(0,math.pi/2,0))
        ball(1.25,-.31,1.42,.06,.035,.06,"black")
        box(.42,.01,.45,.60,.20,.15,"blue","Tail")
    elif letter == "Q":
        ball(.95,0,.56,.48,.44,.48,"cream","Queen face")
        cylinder(.94,0,1.28,.62,.47,"yellow","Crown")
        for xx in (.49,.94,1.39):
            cone(xx,0,1.61,.20,.43,"yellow")
        ball(.75,-.43,.64,.06,.04,.06,"black")
        ball(1.13,-.43,.64,.06,.04,.06,"black")
    elif letter == "R":
        animal("white","pink")
        for xx in (1.1,1.58):
            ball(xx,0,1.68,.15,.14,.43,"white","Long rabbit ear")
    elif letter == "S":
        ball(.95,0,.80,.55,.55,.55,"yellow","Sun")
        for i in range(10):
            theta = i * math.tau/10
            xx=.95+math.cos(theta)*.83
            zz=.8+math.sin(theta)*.83
            cone(xx,0,zz,.16,.46,"orange",rot=(0,math.pi/2-theta,0))
    elif letter == "T":
        animal("orange","orange",stripes=True)
    elif letter == "U":
        ball(.94,0,1.26,.98,.93,.24,"purple","Umbrella canopy")
        cylinder(.94,0,.56,.055,1.19,"gray","Umbrella handle")
        ring(1.12,0,-.04,.22,.05,"gray",rot=(math.pi/2,0,0))
    elif letter == "V":
        box(.90,0,.73,1.45,.83,.80,"blue","Van")
        box(.50,-.44,.92,.42,.04,.30,"white","Window")
        box(1.12,-.44,.92,.42,.04,.30,"white","Window")
        for xx in (.40,1.39):
            cylinder(xx,-.45,.20,.22,.15,"black","Wheel",rot=(math.pi/2,0,0))
    elif letter == "W":
        box(.95,0,.82,.58,.26,1.68,"brown","Watch strap")
        cylinder(.95,-.19,.82,.52,.20,"gray","Watch face",rot=(math.pi/2,0,0))
        cylinder(.95,-.31,.82,.38,.04,"white","Dial",rot=(math.pi/2,0,0))
        box(.98,-.35,.89,.035,.06,.29,"black","Hand")
    elif letter == "X":
        for i, color in enumerate(("red","orange","yellow","green","blue")):
            box(.34 + i*.30,0,.56+i*.09,.23,.82-i*.07,.14,color,"Xylophone bar")
        cylinder(1.24,-.55,1.27,.045,.97,"brown","Mallet",rot=(math.pi/2,.2,0))
        ball(1.24,-1.05,1.27,.12,.12,.12,"yellow","Mallet head")
    elif letter == "Y":
        animal("brown","brown",horns=True)
    elif letter == "Z":
        animal("white","white",stripes=True)

def add_letter(letter):
    bpy.ops.object.text_add(location=(-1.65,0,0.03),rotation=(math.pi/2,0,0))
    obj=bpy.context.object
    obj.name="Alphabet "+letter
    obj.data.body=letter
    obj.data.align_x="CENTER"
    obj.data.size=1.7
    obj.data.extrude=.09
    obj.data.bevel_depth=.01
    bpy.ops.object.convert(target="MESH")
    paint(obj,"purple")

def create_one(letter, target):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    cylinder(0,0,-.59,2.05,.25,"cream","Platform",vertices=32)
    add_letter(letter)
    build_item(letter)
    filepath=str(target/(letter+".glb"))
    bpy.ops.export_scene.gltf(
        filepath=filepath, export_format="GLB", export_apply=True,
        use_selection=False, export_cameras=False, export_lights=False,
        export_extras=False)
    if Path(filepath).stat().st_size < 300:
        raise RuntimeError("Exported GLB unexpectedly small: "+filepath)
    print("Generated",filepath,Path(filepath).stat().st_size)

def main():
    cli=argparse.ArgumentParser()
    cli.add_argument("--output",default="models")
    args=cli.parse_args((__import__("sys").argv[__import__("sys").argv.index("--")+1:])
                            if "--" in __import__("sys").argv else [])
    target=Path(args.output).resolve()
    target.mkdir(parents=True,exist_ok=True)
    for letter, _, _ in WORDS:
        create_one(letter,target)
    metadata=[{"letter":letter,"word":word,"meaning_ne":ne,"model":"./models/"+letter+".glb"} for letter,word,ne in WORDS]
    (target/"manifest.json").write_text(json.dumps(metadata,ensure_ascii=False,indent=2),encoding="utf-8")
    print("SUCCESS: generated",len(metadata),"original Blender GLB models at",target)

if __name__=="__main__":
    main()
