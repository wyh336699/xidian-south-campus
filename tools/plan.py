"""Local campus axes, +X towards the east gate and +Z towards the southern fields.
Source: © OpenStreetMap contributors, ODbL 1.0, way 287806713 and surrounding ways.
"""
import xml.etree.ElementTree as ET,math,json,pathlib
from PIL import Image, ImageDraw,ImageFont
root=pathlib.Path(__file__).resolve().parents[1]
xml=ET.parse(root/'research/campus.osm')
def point(n):
 x=(float(n.get('lon'))-108.8304775)*92251
 y=(34.1265311-float(n.get('lat')))*110926
 a=math.radians(27.45)
 return (round(x*math.cos(a)+y*math.sin(a),1),round(-x*math.sin(a)+y*math.cos(a),1))
nodes={n.get('id'):point(n) for n in xml.findall('node')}
def tags(w):return {a.get('k'):a.get('v') for a in w.findall('tag')}
def points(w):return [nodes[e.get('ref')]for e in w.findall('nd')]
boundary=points(xml.find("way[@id='287806713']"))
def inside(p):
 v=False
 x,y=p
 for (x0,y0),(x1,y1) in zip(boundary,boundary[1:]):
  if (y0>y)!=(y1>y) and x<(x1-x0)*(y-y0)/(y1-y0)+x0:v=not v
 return v
def bbox(pts):
 x,y=zip(*pts)
 x1,x2,y1,y2=min(x),max(x),min(y),max(y)
 return [round(a,1) for a in ((x1+x2)/2,(y1+y2)/2,x2-x1,y2-y1)]
roads=[];build=[];areas=[]
for w in xml.findall('way'):
 t=tags(w)
 pts=points(w)
 if not any(inside(p) for p in pts):continue
 n=t.get('name','')
 b=bbox(pts)
 if 'building'in t:build.append([n,b,pts])
 elif 'highway'in t:
  if t['highway'] in ['trunk','primary','secondary','motorway'] or max(b[2:])>1500:continue
  roads.append([t['highway'],pts,n])
 elif 'leisure' in t or 'natural'in t or 'landuse'in t:areas.append([n,t.get('leisure',t.get('natural',t.get('landuse'))),b,pts])
def report():
 for i,(n,b,p) in enumerate(build):print(i,n,b)
 for i,(n,k,b,p) in enumerate(areas):
  if n or k not in ('grass','forest','wood'):print(i,n,k,b)
 for nd in xml.findall('node'):
  t=tags(nd);n=t.get('name','')
  if n and any(x in n for x in ['楼','钟','馆','门','礼仪','谷']):print(n,point(nd))
 print('boundary',boundary)
 print('roads',len(roads),set(t for t,p,n in roads))
 img=Image.new('RGB',(1600,1600),'#f1ecde');d=ImageDraw.Draw(img)
 def q(p):return (p[0]+875,p[1]+548)
 d.polygon(list(map(q,boundary)),'#cae4c6')
 for i,(n,k,b,pts) in enumerate(areas):
  if k not in ('grass','forest','wood'):d.polygon(list(map(q,pts)),'#96c4be')
 for k,p,n in roads:
  d.line(list(map(q,p)),'white',4 if k in ('path','footway','cycleway','steps') else 12,joint='curve')
 try:font=ImageFont.truetype('arial.ttf',17)
 except OSError:font=ImageFont.load_default()
 for i,(n,b,p) in enumerate(build):
  d.polygon(list(map(q,p)),'#ce9981',outline='#875e49')
  d.text(q(b),str(i),fill='#181817',anchor='mm',font=font)
 for x in range(-800,701,100):
  d.text(q((x,-525)),str(x),fill='black')
  for z in range(-500,1000,100):
   d.ellipse((x+873,z+546,x+877,z+550),'#566b7e')
   if x==-800:d.text(q((x,z)),str(z),fill='black')
 img.save(root/'research/plan.png')
if __name__=='__main__':
 report()
 (root/'src/plan.json').write_text(json.dumps(dict(boundary=boundary,roads=roads,buildings=build,areas=areas),separators=(',',':'),ensure_ascii=False),'utf8')
