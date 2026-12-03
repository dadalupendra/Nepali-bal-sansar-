"""Create low-poly learning objects for Kids Daily Life World using Blender Python.
Usage: blender --background --factory-startup --python scripts/blender_life.py -- --output models/life
Every asset is an original, procedural topic illustration, not a realistic medical or safety simulation.
"""
import argparse
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
import blender_generate as b

KINDS = [
    "vegetables","fruit","rice","egg","milk","water","plate","soap",
    "toothbrush","clock","book","phone","eyes","bed","ball","lock","people",
    "bag","pencil","light","star","helmet","tree","traffic","fire","firstaid",
    "shield","face","heart","toy","broom","shirt","coins","bin","animal"
]

def sphere(x, z, radius, color, y=0, name="Round"):
    return b.ball(x,y,z,radius,radius,radius,color,name)
def box(x,z,w,h,d,color,name="Block",y=0):
    return b.box(x,y,z,w,d,h,color,name)
def tube(x,z,radius,height,color,name="Tube",y=0):
    return b.cylinder(x,y,z,radius,height,color,name=name)
def cone(x,z,radius,height,color,name="Cone",y=0):
    return b.cone(x,y,z,radius,height,color,name=name)

def make(kind):
    # Models use Z as the up axis; GLB exporter handles viewer conversion.
    if kind=="vegetables":
        for i,color in enumerate(("green","orange","purple")):
            x=.55+i*.45
            sphere(x,.60,.28,color,name="Vegetable")
            tube(x,1.02,.08,.45,"green","Stalk")
    elif kind=="fruit":
        sphere(.85,.75,.68,"red")
        tube(.85,1.48,.055,.35,"brown")
        b.ball(1.15,0,1.58,.30,.13,.10,"green","Leaf")
    elif kind=="rice":
        tube(.95,.37,.93,.48,"blue","Bowl")
        b.ball(.95,0,.72,.83,.72,.31,"white","Cooked rice")
    elif kind=="egg":
        b.ball(.95,0,.70,.68,.49,.80,"white","Egg")
        sphere(.99,.61,.25,"yellow",y=-.47,name="Yolk")
    elif kind=="milk":
        box(.95,.78,.83,1.50,.73,"white","Milk carton")
        box(.95,1.48,.86,.33,.74,"blue","Carton top")
        box(.95,.72,.91,.35,.78,"blue","Label")
    elif kind=="water":
        b.ball(.95,0,.56,.48,.45,.49,"blue","Water drop")
        cone(.95,1.25,.46,.95,"blue")
    elif kind=="plate":
        tube(.95,.48,1.0,.15,"white","Plate")
        tube(.95,.55,.67,.10,"cream","Plate middle")
        b.ring(.95,0,.60,.90,.08,"blue")
    elif kind=="soap":
        box(.91,.45,1.46,.62,.90,"pink","Soap bar")
        for x,z,r in ((.45,1.20,.18),(.98,1.30,.27),(1.47,1.04,.15)):
            sphere(x,z,r,"blue",name="Bubble")
    elif kind=="toothbrush":
        box(.86,.66,.17,1.40,.15,"blue","Toothbrush handle")
        box(.86,1.47,.45,.41,.17,"white","Brush head")
        for x in (.69,.81,.93,1.05):box(x,1.76,.07,.28,.07,"green","Bristle")
    elif kind=="clock":
        tube(.94,.79,1.0,.25,"blue","Clock rim",y=.0).rotation_euler.x=math.pi/2
        tube(.94,.79,.84,.27,"white","Clock dial",y=-.08).rotation_euler.x=math.pi/2
        box(.99,.99,.10,.55,.09,"black","Minute hand",y=-.25)
        box(1.15,.72,.40,.09,.09,"black","Hour hand",y=-.26)
    elif kind=="book":
        for z, color in ((.36,"blue"),(.58,"red"),(.80,"green")):
            box(.92,z,1.66,.23,1.13,color,"Book")
            box(.98,z,1.5,.12,1.17,"white","Pages")
    elif kind=="phone":
        box(.96,.83,.88,1.78,.20,"black","Phone")
        box(.96,.87,.72,1.43,.23,"blue","Screen",y=-.03)
        sphere(.96,.16,.055,"white",y=-.11)
    elif kind=="eyes":
        for x in (.48,1.42):
            b.ball(x,0,.74,.47,.27,.39,"white","Eye")
            sphere(x,.77,.21,"blue",y=-.30)
            sphere(x,.77,.10,"black",y=-.49)
    elif kind=="bed":
        box(.95,.48,2.00,.42,1.10,"brown","Bed base")
        box(.95,.81,1.9,.25,1.03,"blue","Blanket")
        box(.32,1.02,.60,.20,.91,"white","Pillow")
        for x in (.10,1.81):box(x,.18,.12,.40,.10,"brown","Bed leg")
    elif kind=="ball":
        sphere(.95,.72,.83,"orange")
        b.ring(.95,-.55,.72,.60,.055,"white",rot=(math.pi/2,0,0))
    elif kind=="lock":
        box(.95,.58,1.19,.96,.45,"blue","Lock body")
        b.ring(.95,0,1.11,.42,.13,"gray",rot=(math.pi/2,0,0))
    elif kind=="people":
        for x,color in ((.45,"blue"),(1.42,"pink")):
            sphere(x,1.35,.33,"cream")
            cone(x,.63,.38,.82,color,"Person")
            for off in (-.16,.16):box(x+off,.17,.13,.37,.12,"black","Shoe")
    elif kind=="bag":
        box(.95,.72,1.32,1.25,.65,"purple","School bag")
        box(.95,.40,1.08,.39,.72,"blue","Front pocket")
        b.ring(.95,0,1.38,.25,.07,"brown",rot=(math.pi/2,0,0))
    elif kind=="pencil":
        tube(.95,.79,.19,1.75,"yellow","Pencil")
        cone(.95,-.12,.19,.48,"brown","Pencil tip",y=0).rotation_euler.x=math.pi
        tube(.95,1.74,.20,.18,"pink","Eraser")
    elif kind=="light":
        sphere(.95,1.0,.55,"yellow")
        tube(.95,.31,.23,.52,"gray","Bulb base")
        for i in range(8):
            angle=i*math.tau/8
            sphere(.95+math.cos(angle)*.86,1.0+math.sin(angle)*.86,.115,"orange")
    elif kind=="star":
        sphere(.95,.80,.42,"yellow")
        for i in range(5):
            angle=i*math.tau/5
            sphere(.95+math.cos(angle)*.51,.80+math.sin(angle)*.51,.27,"yellow")
    elif kind=="helmet":
        b.ball(.95,0,.71,.93,.68,.65,"blue","Helmet")
        box(.95,.41,1.62,.17,.93,"blue","Helmet edge")
        box(1.52,.08,.12,.52,.13,"black","Strap")
    elif kind=="tree":
        tube(.95,.37,.20,1.35,"brown","Trunk")
        for x,z,r in ((.62,1.22,.53),(1.33,1.28,.53),(.95,1.66,.57)):sphere(x,z,r,"green")
    elif kind=="traffic":
        box(.95,.91,.70,2.04,.51,"black","Traffic light")
        for z,color in ((1.55,"red"),(.92,"yellow"),(.30,"green")):
            sphere(.95,z,.21,color,y=-.34)
        tube(.95,-.28,.12,.45,"gray","Pole")
    elif kind=="fire":
        cone(.78,.67,.44,1.23,"red",rot if False else "Flame")
        cone(1.16,.62,.43,1.05,"orange","Flame")
        cone(.96,.52,.25,.85,"yellow","Flame")
    elif kind=="firstaid":
        box(.95,.73,1.62,1.24,.64,"white","First aid box")
        box(.95,.76,.22,.85,.69,"red","Cross vertical")
        box(.95,.76,.82,.22,.69,"red","Cross horizontal")
    elif kind=="shield":
        box(.95,.73,1.15,1.50,.23,"blue","Safety shield")
        box(.95,.77,.22,.90,.30,"white","Shield mark")
        box(.95,.75,.78,.20,.32,"white","Shield mark")
    elif kind=="face":
        sphere(.95,.87,.86,"cream","Face")
        for x in (.64,1.26):sphere(x,1.07,.08,"black",y=-.72)
        b.ring(.95,-.67,.57,.27,.035,"red",rot=(math.pi/2,0,0))
    elif kind=="heart":
        sphere(.62,1.09,.54,"red")
        sphere(1.26,1.09,.54,"red")
        cone(.95,.48,.78,1.23,"red","Heart point",y=0).rotation_euler.x=math.pi
    elif kind=="toy":
        box(.61,.39,.55,.56,.55,"red","Toy block")
        box(1.22,.52,.55,.80,.55,"green","Toy block")
        sphere(.95,1.22,.32,"yellow")
    elif kind=="broom":
        tube(.96,.98,.08,1.68,"brown","Handle")
        box(.95,.19,.95,.36,.31,"orange","Brush")
    elif kind=="shirt":
        box(.94,.80,1.15,1.29,.22,"blue","Shirt")
        box(.12,1.11,.54,.40,.25,"blue","Left sleeve")
        box(1.74,1.11,.54,.40,.25,"blue","Right sleeve")
    elif kind=="coins":
        for x,z,n in ((.42,.40,2),(.94,.58,4),(1.45,.46,3)):
            for i in range(n):tube(x,z+i*.14,.29,.12,"yellow","Coin")
    elif kind=="bin":
        box(.95,.67,1.18,1.19,.81,"green","Waste bin")
        box(.95,1.34,1.34,.14,.95,"gray","Bin lid")
    elif kind=="animal":
        b.animal("brown","brown")
    else: raise ValueError("Unknown model: "+kind)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--output",default="models/life")
    args=parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    folder=Path(args.output).resolve()
    folder.mkdir(parents=True,exist_ok=True)
    for name in KINDS:
        bpy.ops.object.select_all(action="SELECT")
        bpy.ops.object.delete(use_global=False)
        b.cylinder(.9,0,-.62,1.95,.24,"cream",name="Display platform",vertices=28)
        make(name)
        target=folder/(name+".glb")
        bpy.ops.export_scene.gltf(filepath=str(target),export_format="GLB",
            export_apply=True,use_selection=False,export_cameras=False,export_lights=False)
        assert target.stat().st_size>1000, str(target)
        print("Life model generated",name,target.stat().st_size)
    (folder/"manifest.json").write_text(json.dumps(
        [{"name":name,"model":"./models/life/"+name+".glb"} for name in KINDS],indent=2
    ),encoding="utf-8")
    print("SUCCESS:",len(KINDS),"daily-life Blender models exported")

if __name__=="__main__":
    main()
