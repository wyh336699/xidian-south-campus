"""Build the air viewer from the upstream SOG or recover its exact bytes from a previous build."""
from pathlib import Path
import argparse,base64,hashlib,re,tempfile
R=Path(__file__).resolve().parents[1]
v=R/'research/viewer/public'
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--lite',action='store_true',help='Build a local-file picker and omit model bytes')
cli.add_argument('--model',type=Path,help='Path to the original cropped SOG file')
cli.add_argument('--output',type=Path,help='Output HTML path')
args=cli.parse_args()
model=args.model or R/'research/xdu-south-campus-cropped-8.0m.sog'
lite=args.lite
path=(args.output or R/('reality-lite.html' if lite else 'reality.html')).resolve()
if path.suffix.lower()!='.html' or path==model.resolve():
 raise ValueError('Choose an HTML destination different from the model')
path.parent.mkdir(parents=True,exist_ok=True)
checksum='db8fd155c23b635c56407844cc0468e8d23ed004b4e758fde7c9906a78486533'
def chunks():
 if model.is_file():
  with model.open('rb') as d:
   while part:=d.read(393216):
    yield part
 elif path.is_file():
  with path.open('rb') as d:
   for line in d:
    matched=re.fullmatch(rb's\("([A-Za-z0-9+/=]+)"\);',line.strip())
    if matched:
     yield base64.b64decode(matched[1],validate=True)
 else:
  raise FileNotFoundError(f'Expected {model} or a built reality.html')
head=(R/'src/air.html').read_text('utf8')
source=(v/'index.js').read_text('utf8').replace('//# sourceMappingURL=index.js.map','')
assert '</script>' not in source
html=head.replace('/*VIEWER_CSS*/',(v/'index.css').read_text('utf8')).replace('/*VIEWER*/',source)
notice='\n\n'.join((v.parent/f).read_text('utf8') for f in ['LICENSE','THIRD_PARTY_NOTICES.md'])
html=html.replace('</body>', '<script type="text/plain" id="viewer-licenses">\n'+notice.replace('</script>','<\\/script>')+'\n</script></body>')
before,after=html.split('/*MODEL*/')
if lite:
 picker=(R/'src/model-picker.js').read_text('utf8').replace('/*EXPECTED_HASH*/',checksum)
 path.write_bytes((before+picker+after).encode('utf8'))
 print(path.name,path.stat().st_size)
 raise SystemExit(0)
with tempfile.TemporaryDirectory(dir=path.parent) as temp:
 build=Path(temp)/path.name
 with build.open('wb') as f:
  f.write(before.encode('utf8'))
  m=hashlib.sha256()
  for part in chunks():
   m.update(part)
   f.write(b's("'+base64.b64encode(part)+b'");\n')
  if m.hexdigest()!=checksum:
   raise ValueError('SOG checksum mismatch, keeping the existing build')
  f.write(after.encode('utf8'))
 build.replace(path)
print(path.name,path.stat().st_size)
