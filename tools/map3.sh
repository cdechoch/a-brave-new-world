python3 - <<'P'
import json,math,warnings
warnings.filterwarnings('ignore')
import numpy as np
from shapely.geometry import shape,mapping
from shapely.ops import transform
W=16384
def mil(lat): 
    l=np.radians(np.clip(lat,-60,84)); return 1.25*np.log(np.tan(np.pi/4+.4*l))
top=mil(84); 
def pr(x,y): return ( (np.asarray(x)+180)/360*W, (top-mil(np.asarray(y)))/(2*np.pi)*W )
F=json.load(open('provs.json'))
for f in F['features']:
    f['geometry']=mapping(transform(pr,shape(f['geometry']))); f['properties']={'id':f['properties']['id'],'s':f['properties']['s'],'c':f['properties']['c']}
json.dump(F,open('provs_p.json','w'))
print('H',float((top-mil(-60))/(2*np.pi)*W))
P
node_modules/.bin/mapshaper-xl 4gb provs_p.json -snap interval=0.6 -clean sliver-control=1 -simplify visvalingam interval=1.6 keep-shapes -clean -o topo.json format=topojson quantization=16384 id-field=id
node_modules/.bin/mapshaper-xl 4gb topo.json -o provs_c.json format=geojson id-field=id
ls -la topo.json; gzip -c topo.json | wc -c
