"""Make a portable, offline distribution. Public photos stay in the project workspace."""
import hashlib
import json
import re
import subprocess
import sys
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
source_only = '--source' in sys.argv
out = root / ("西电南校区源码.zip" if source_only else "西电南校区漫游.zip")
viewer = root / ("reality-lite.html" if source_only else "reality.html")
if source_only:
    subprocess.run([sys.executable, str(root / "tools/real.py"), "--lite"], check=True)
elif viewer.stat().st_size < 119294631:
    raise SystemExit("Please build the offline viewer first with python tools/real.py and the original SOG.")
files = [
    "index.html", "README.md", "使用说明.txt",
    "vendor/LICENSE", "vendor/build/three.module.min.js", "vendor/build/three.core.min.js",
    "research/viewer/LICENSE", "research/viewer/THIRD_PARTY_NOTICES.md",
    "research/viewer/public/index.js", "research/viewer/public/index.css",
    "research/license_model.txt", "research/references.json", "research/SHA256SUMS",
    "research/校园动物.md", "research/项目说明.md",
    "materials/SOURCES.md",
    "materials/asphalt_02_diff_1k.jpg",
    "materials/asphalt_02_disp_1k.jpg",
    "materials/bark_brown_02_diff_1k.jpg",
    "materials/bark_brown_02_disp_1k.jpg",
    "materials/concrete_floor_02_diff_1k.jpg",
    "materials/concrete_floor_02_nor_gl_1k.jpg",
    "materials/leafy_grass_diff_1k.jpg",
    "tools/lighting.cjs",
    "tools/portraits.cjs", "tools/animals.cjs",
    "tools/real.py", "tools/build.py", "tools/plan.py", "tools/package.py",
    "tools/test.cjs", "tools/verify.cjs", "tools/routes.cjs", "tools/mouse.cjs",
    "tools/atlas.cjs", "tools/bird.cjs", "tools/gallery.cjs", "tools/air.cjs", "tools/thumbs.cjs", "tools/access.cjs",
]
files += sorted(p.relative_to(root).as_posix() for p in (root / "src").iterdir()
                if p.is_file() and p.suffix in (".css", ".html", ".js", ".json"))
for view in json.loads((root / 'src/previews.json').read_text('utf8')):
    files.append('views/%d.webp' % view['id'])
    if view['station']:
        files.append('views/%d-above.webp' % view['id'])
if source_only and viewer.stat().st_size>12582912:
    raise ValueError('Source archive must use the model-free viewer')
gallery = (root / "建模资料.html").read_bytes().decode("utf8").replace("const localPhotos=true;", "const localPhotos=false;")
if "const localPhotos=false;" not in gallery:
    raise ValueError("Gallery template needs updating before packaging")
materials = json.loads((root / "research/references.json").read_text("utf8"))
if not all(item["source"].startswith("https://") for item in materials):
    raise ValueError("Check gallery source addresses")
osm = (root / "research/campus.osm").read_bytes()
osm = re.sub(rb' (?:user|uid|changeset)="[^"]+"', b'', osm)

def digest(stream):
    h = hashlib.sha256()
    while part := stream.read(1024 * 1024):
        h.update(part)
    return h.hexdigest()

with TemporaryDirectory(dir=root) as d:
    dest = Path(d) / out.name
    with zipfile.ZipFile(dest, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=5) as package:
        for name in files:
            package.write(root / name, name)
        package.write(viewer, "reality.html")
        if source_only:
            package.writestr(".gitignore","qa/\n*.zip\n*.sog\n*.mp4\nreality-lite.html\ntools/esbuild.exe\nnode_modules/\n__pycache__/\nresearch/plan.png\n")
            package.writestr(".gitattributes","* -text\n")
        package.writestr("建模资料.html", gallery.encode("utf8"))
        package.writestr("research/campus.osm", osm)
    with zipfile.ZipFile(dest) as package:
        if bad := package.testzip():
            raise RuntimeError("Corrupt member " + bad)
        for name in ("index.html", "reality.html", "src/plan.json"):
            with package.open(name) as a, (viewer if name == "reality.html" else root / name).open("rb") as b:
                if digest(a) != digest(b):
                    raise RuntimeError("Content mismatch " + name)
        print(len(package.namelist()), "files,", len(materials), "references, verified")
    dest.replace(out)
with out.open("rb") as data:
    print(out.name, out.stat().st_size, "bytes. SHA256", digest(data))
