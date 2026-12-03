"""Validate exported daily-life Blender GLB assets, including all model names used by lessons."""
import json
import re
import struct
import sys
from pathlib import Path

folder = Path(sys.argv[1] if len(sys.argv) > 1 else "models/life")
source = Path("life-data.js").read_text(encoding="utf-8")
pattern = re.search(r"window\.LIFE_MODEL_TYPES\s*=\s*\[([^\]]+)\]", source)
assert pattern, "LIFE_MODEL_TYPES missing"
expected = re.findall(r"'([^']+)'", pattern.group(1))
items = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
assert len(expected) == 35, f"Expected 35 object types, got {len(expected)}"
assert [entry["name"] for entry in items] == expected, "Manifest names must follow content model types"
for name in expected:
    data=(folder/(name+".glb")).read_bytes()
    assert len(data) > 1000, f"Invalid model: {name}"
    magic, version, size=struct.unpack_from("<4sII",data)
    assert magic == b"glTF" and version == 2 and size == len(data), f"Invalid glTF data: {name}"
    assert data[12:16] != b"", f"Missing GLB chunk: {name}"
print(f"PASS: {len(expected)} daily-life Blender models validated.")
