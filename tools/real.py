"""Build the air viewer from the upstream SOG or recover its exact bytes from a previous build."""
from pathlib import Path
import base64,hashlib,re,tempfile,sys
R=Path(__file__).resolve().parents[1]
v=R/'research/viewer/public'
model=R/'research/xdu-south-campus-cropped-8.0m.sog'
path=R/'reality.html'
lite='--lite' in sys.argv
if lite:path=R/'reality-lite.html'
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
with tempfile.TemporaryDirectory(dir=R) as temp:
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
