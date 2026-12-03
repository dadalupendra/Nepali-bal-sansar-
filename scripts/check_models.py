"""Validate Blender-generated models before publishing to GitHub Pages."""
import json
import struct
import sys
from pathlib import Path

folder = Path(sys.argv[1] if len(sys.argv)>1 else "models")
items=json.loads((folder/"manifest.json").read_text(encoding="utf-8"))
assert len(items)==26, "Expected 26 A-Z objects"
assert [x["letter"] for x in items]==list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
for item in items:
    path = folder/(item["letter"]+".glb")
    data=path.read_bytes()
    assert len(data)>1000, f"{path} is too small"
    magic, version, size=struct.unpack_from("<4sII",data)
    assert magic==b"glTF",f"{path} is not glTF binary"
    assert version==2, f"{path} glTF version should be 2"
    assert size==len(data),f"{path} length mismatch"
    assert b"JSON" in data[:32], f"{path} is missing JSON header"
print(f"PASS: {len(items)} Blender generated GLB 3D assets verified.")
