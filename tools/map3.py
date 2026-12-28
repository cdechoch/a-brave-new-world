# Stage 3: adjacency, coasts, sea zones, terrain, rail, rivers, ports, hubs, air regions.
import json,math,random,collections,heapq,warnings
warnings.filterwarnings('ignore')
import numpy as np
from PIL import Image,ImageDraw
from shapely.geometry import shape,Point,LineString,box,mapping
from shapely.ops import unary_union,nearest_points
from shapely.strtree import STRtree
import shapely
random.seed(3)
import os;D=os.environ.get('RAW','raw')+'/'  # folder with the raw downloads
T=json.load(open('topo.json')); G=T['objects'][list(T['objects'])[0]]['geometries']
P=json.load(open('provs.json'))['features']; S=json.load(open('states.json'))
N=len(P); pr=[f['properties'] for f in P]; geo=[shape(f['geometry']) for f in P]
tree=STRtree(geo)
sx,sy=T['transform']['scale']; tx,ty=T['transform']['translate']
arcs=[]
for a in T['arcs']:
    x=y=0;pts=[]
    for d in a: x+=d[0];y+=d[1];pts.append((x*sx+tx,y*sy+ty))
    arcs.append(pts)
alen=[sum(math.dist(a[i],a[i+1]) for i in range(len(a)-1)) for a in arcs]
use=collections.defaultdict(set); garcs={}
def flat(x):
    if isinstance(x,int): yield x
    else:
        for y in x: yield from flat(y)
for g in G:
    i=g['id']; garcs[i]=g.get('arcs',[]) if g['type']=='MultiPolygon' else [g.get('arcs',[])]
    for k in flat(g.get('arcs',[])): use[k if k>=0 else ~k].add(i)
adj=collections.defaultdict(float)
for k,s in use.items():
    s=sorted(s)
    if len(s)==2: adj[(s[0],s[1])]+=alen[k]
adj={k:v for k,v in adj.items() if v>2.2}
nb=collections.defaultdict(set)
for a,b in adj: nb[a].add(b);nb[b].add(a)
coastal={list(s)[0] for k,s in use.items() if len(s)==1}
# ---- sea raster (0.25 degree)
RW,RH=1440,720
im=Image.new('I',(RW,RH),0); dr=ImageDraw.Draw(im)
for i,g in enumerate(geo):
    for q in (g.geoms if g.geom_type=='MultiPolygon' else [g]):
        pts=[((x+180)*4,(90-y)*4) for x,y in q.exterior.coords]
        if len(pts)>2: dr.polygon(pts,fill=i+1)
land=np.array(im)
SEA=[l.split('|') for l in '''North Sea|3|56
Norwegian Sea|4|66
Barents Sea|40|73
Kara Sea|70|76
Laptev and East Siberian Sea|140|76
Chukchi Sea|-172|70
Beaufort Sea|-140|72
Greenland Sea|-8|75
Denmark Strait|-30|64
Labrador Sea|-54|58
Hudson Bay|-85|59
Baltic Sea|19|57.5
Gulf of Finland and Bothnia|21|61.5
Celtic Sea and Western Approaches|-9|50
GIUK Gap|-14|61
Bay of Biscay|-5|45.5
Azores Approaches|-28|40
North Atlantic Lanes|-38|50
Grand Banks|-52|43
US East Coast|-71|37
Sargasso Sea|-58|29
Gulf of Mexico|-90|25.5
Western Caribbean|-80|17
Eastern Caribbean|-67|15
Mid-Atlantic Ridge|-38|20
Canary Current|-19|28
West African Coast|-20|10
Gulf of Guinea|2|2
Angola Basin|5|-14
Brazilian Coast|-33|-8
Rio de la Plata Approaches|-47|-32
South Atlantic|-20|-35
Drake Passage|-62|-55
Cape of Good Hope|15|-37
Western Mediterranean|5|40
Tyrrhenian and Ionian Sea|16|37
Aegean Sea|25|38
Eastern Mediterranean|31|33.5
Black Sea|34|43.2
Caspian Sea|51|41.5
Red Sea|38|20
Gulf of Aden|48|12.5
Persian Gulf|51.5|27
Gulf of Oman|59.5|25
Arabian Sea|64|17
Somali Basin|53|2
Mozambique Channel|41|-18
Madagascar Basin|57|-22
Southern Indian Ocean|70|-40
Central Indian Ocean|76|-8
Laccadive Sea|73.5|9
Bay of Bengal|88|15
Andaman Sea|96|10
Strait of Malacca|100|4
Java Sea|110|-4.5
Timor and Arafura Sea|130|-9.5
Eastern Indian Ocean|100|-18
Great Australian Bight|128|-37
Gulf of Thailand|102|9
South China Sea|112|10
Northern South China Sea|115|18.5
Taiwan Strait|119.3|24.2
East China Sea|125|29
Yellow Sea|122.5|36
Sea of Japan|134|40
Sea of Okhotsk|149|55
Bering Sea|-178|58
Kuril and Aleutian Lanes|165|47
Japanese Pacific Coast|145|35
Philippine Sea|133|19
Luzon Strait|121.5|20.8
Sulu and Celebes Sea|121|6
Banda and Molucca Sea|127|-2
Bismarck and Solomon Sea|152|-6
Coral Sea|156|-17
Tasman Sea|160|-36
Micronesian Waters|155|8
Central Pacific|-175|10
Hawaiian Waters|-157|22
North Pacific Lanes|-170|38
Gulf of Alaska|-145|55
US West Coast|-128|38
Mexican Pacific|-112|18
Panama Approaches|-86|5
Peruvian Coast|-84|-12
Chilean Coast|-80|-36
Polynesian Waters|-150|-15
South Pacific|-130|-42
Fiji and New Zealand Waters|178|-25'''.split('\n')]
SEA=[(n,float(a),float(b)) for n,a,b in SEA]
sea=land==0
# close off lakes: flood from an ocean cell
from scipy import ndimage
lab,_=ndimage.label(sea); 
lab_wrap=lab.copy()
sizes=ndimage.sum(sea,lab,range(lab.max()+1))
ok=set(int(i) for i in np.argsort(-sizes)[:1]); 
def lb(lon,lat):
    x=int((lon+180)*4);y=int((90-lat)*4)
    for r in range(0,12):
        for dy in range(-r,r+1):
            for dx in range(-r,r+1):
                yy=min(RH-1,max(0,y+dy));xx=(x+dx)%RW
                if sea[yy,xx] and sizes[lab[yy,xx]]>60: return xx,yy
    raise Exception((lon,lat))
dist=np.full((RH,RW),1e9);own=np.full((RH,RW),-1);h=[]
for k,(n,a,b) in enumerate(SEA):
    x,y=lb(a,b); dist[y,x]=0;own[y,x]=k;heapq.heappush(h,(0,y,x))
lat=[90-(y+.5)/4 for y in range(RH)]; cl=[max(.05,math.cos(math.radians(l))) for l in lat]
while h:
    d,y,x=heapq.heappop(h)
    if d>dist[y,x]: continue
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
        yy=y+dy;xx=(x+dx)%RW
        if yy<0 or yy>=RH or not sea[yy,xx]: continue
        nd=d+math.hypot(dy,dx*cl[y])
        if nd<dist[yy,xx]: dist[yy,xx]=nd;own[yy,xx]=own[y,x];heapq.heappush(h,(nd,yy,xx))
# sea adjacency
sadj=collections.Counter()
for y in range(RH-1):
    for x in range(RW):
        a=own[y,x]
        if a<0: continue
        for b in(own[y,(x+1)%RW],own[y+1,x]):
            if b>=0 and b!=a: sadj[tuple(sorted((int(a),int(b))))]+=1
sn={n:i for i,(n,_,_) in enumerate(SEA)}
sadj={k for k,v in sadj.items() if v>=3}
STR=[('Western Mediterranean','Canary Current','Strait of Gibraltar',None),('Western Mediterranean','Bay of Biscay','Strait of Gibraltar',None),('Aegean Sea','Black Sea','Turkish Straits','TUR'),('Eastern Mediterranean','Red Sea','Suez Canal','EGY'),('Red Sea','Gulf of Aden','Bab-el-Mandeb',None),('Persian Gulf','Gulf of Oman','Strait of Hormuz',None),('Western Caribbean','Panama Approaches','Panama Canal','PAN'),('North Sea','Baltic Sea','Danish Straits',None),('Tyrrhenian and Ionian Sea','Western Mediterranean','Strait of Sicily',None),('Baltic Sea','Gulf of Finland and Bothnia','Northern Baltic',None),('Yellow Sea','Sea of Japan','Tsushima Strait',None)]
strait=[]
for a,b,n,o in STR:
    k=tuple(sorted((sn[a],sn[b]))); sadj.add(k); strait.append([k[0],k[1],n,o])
print('sea zones',len(SEA),'links',len(sadj)); 
iso=[SEA[i][0] for i in range(len(SEA)) if not any(i in k for k in sadj)]; print('isolated',iso)
# fill land cells with nearest zone and polygonise
ind=ndimage.distance_transform_edt(own<0,return_distances=False,return_indices=True); full=own[tuple(ind)]
W=16384
def mil(l): l=math.radians(max(-60,min(84,l))); return 1.25*math.log(math.tan(math.pi/4+.4*l))
top=mil(84); X=lambda lon:(lon+180)/360*W; Y=lambda la:(top-mil(la))/(2*math.pi)*W
feats=[]
for k in range(len(SEA)):
    boxes=[]
    ys,xs=np.where(full==k)
    rows=collections.defaultdict(list)
    for y,x in zip(ys,xs): rows[y].append(x)
    for y,xx in rows.items():
        la0=90-y/4;la1=90-(y+1)/4
        if la1>84 or la0<-60: continue
        xx=sorted(xx);s=xx[0];p=s
        for q in xx[1:]+[None]:
            if q is None or q!=p+1:
                boxes.append(box(X(s/4-180),Y(la0),X((p+1)/4-180),Y(la1))); s=q
            p=q if q is not None else p
    feats.append({'type':'Feature','id':k,'properties':{'id':k},'geometry':mapping(unary_union(boxes))})
json.dump({'type':'FeatureCollection','features':feats},open('sea.json','w'))
# coastal provinces -> zones
pz=collections.defaultdict(collections.Counter)
for k,s in use.items():
    if len(s)!=1: continue
    i=list(s)[0]
    for (x,y) in arcs[k][::3]:
        lon=x/W*360-180
        # invert miller
        m=top-y/W*2*math.pi; la=math.degrees((math.atan(math.exp(m/1.25))-math.pi/4)/.4)
        cx=int((lon+180)*4)%RW;cy=min(RH-1,max(0,int((90-la)*4)))
        for r in range(0,4):
            f=False
            for dy in range(-r,r+1):
                for dx in range(-r,r+1):
                    yy=min(RH-1,max(0,cy+dy));o=own[yy,(cx+dx)%RW]
                    if o>=0: pz[i][int(o)]+=1;f=True
            if f: break
pzone={i:[z for z,n in c.most_common(3) if n>=2 or z==c.most_common(1)[0][0]] for i,c in pz.items()}
print('coastal',len(pzone))
# ---- strait crossings between nearby provinces
xl=set()
for i in range(N):
    if i not in pzone: continue
    for j in tree.query(geo[i].buffer(.5)):
        j=int(j)
        if j<=i or j in nb[i] or j not in pzone: continue
        d=geo[i].distance(geo[j]); same=pr[i]['c']==pr[j]['c']
        lim=.42 if same else .062
        if d>lim or d==0 and not same: 
            if ({pr[i]['c'],pr[j]['c']}=={'BHR','SAU'} and d<.4) or ({pr[i]['c'],pr[j]['c']}=={'UKR','RUS'} and d<.25) or ({pr[i]['c'],pr[j]['c']}=={'DNK','SWE'} and d<.1): pass
            else: continue
        a,b=nearest_points(geo[i],geo[j])
        if d>1e-6:
            L=LineString([a,b]); on=sum(geo[int(q)].intersection(L).length for q in tree.query(L) if int(q) not in(i,j))
            if on>.12*L.length: continue
        xl.add((i,j))
# keep at most the 3 shortest crossings per province
cnt=collections.Counter();keep=[]
for i,j in sorted(xl,key=lambda k:geo[k[0]].distance(geo[k[1]])):
    if cnt[i]<3 and cnt[j]<3: keep.append((i,j));cnt[i]+=1;cnt[j]+=1
xl=keep;print('strait crossings',len(xl),[ (pr[i]['n'],pr[j]['n']) for i,j in xl if pr[i]['c']!=pr[j]['c']])
for a,b in xl: nb[a].add(b);nb[b].add(a)
# ---- terrain
el=np.array(Image.open('node_modules/three-globe/example/img/earth-topology.png')).astype(float)
bm=np.array(Image.open('node_modules/three-globe/example/img/earth-blue-marble.jpg').convert('RGB')).astype(float)
def samp(g,n=60):
    x0,y0,x1,y1=g.bounds;o=[];t=0
    while len(o)<n and t<n*30:
        t+=1;x=random.uniform(x0,x1);y=random.uniform(y0,y1)
        if shapely.contains_xy(g,x,y): o.append((x,y))
    if not o: c=g.representative_point();o=[(c.x,c.y)]
    return o
marsh={'Brest','Pinsk','Bor','Bentiu','Malakal','Khulna','Barisal','Surgut','Nizhnevartovsk','Khanty-Mansiysk','Basra','Nasiriyah'}
ter=[];dbg=[]
for i,g in enumerate(geo):
    s=samp(g); e=np.array([el[min(1023,int((90-y)/180*1024)),int((x+180)/360*2048)%2048] for x,y in s]); c=np.array([bm[min(2047,int((90-y)/180*2048)),int((x+180)/360*4096)%4096] for x,y in s]).mean(0)
    la=abs(g.centroid.y); p=pr[i]; r,gg,b=c; me=e.mean();sd=e.std(); lum=c.mean()
    green=gg-r
    if (p['top']>1.4e6 and p['a']<16000) or p['top']>6e6 or (p['top']>8e5 and p['a']<5000): t='urban'
    elif p['n'] in marsh: t='marsh'
    elif me>95 or (me>55 and sd>18): t='mountain'
    elif r>b*1.35 and lum>105 and la<48: t='desert'
    elif sd>10 or me>42: t='hills'
    elif lum<52 and la<24 : t='jungle'
    elif (lum<39 and la>=24) or (la>=57 and lum<60): t='forest'
    elif r>b*1.5 and lum>95 and la<40: t='desert'
    else: t='plains'
    ter.append(t);dbg.append((p['c'],p['n'],t,round(me),round(sd),[int(q) for q in c]))
print(collections.Counter(ter))
json.dump(dbg,open('terr_dbg.json','w'))
# ---- rail
rail=collections.Counter();rq=collections.defaultdict(int);line_draw=[]
rf=json.load(open(D+'ne_10m_railroads.geojson'))['features']
for f in rf:
    g=f['geometry']; 
    if not g: continue
    pp=f['properties']; q=1+(pp.get('mult_track')==1 or pp.get('mult_track')==2)+(pp.get('electric')==1)
    for L in (g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]):
        seq=[]
        ls=LineString(L) if len(L)>1 else None
        if ls is None: continue
        n=max(2,int(ls.length/.06)); pts=[ls.interpolate(k/(n-1),normalized=True) for k in range(n)]
        r=tree.query(pts,predicate='intersects'); own_=[-1]*n
        for a,b in zip(*r): own_[a]=int(b)
        last=-1
        for o in own_:
            if o>=0 and o!=last:
                if last>=0 and o in nb[last]: k=tuple(sorted((last,o))); rail[k]+=1; rq[k]=max(rq[k],q)
                last=o
railE=[[a,b,min(5,max(1,rq[(a,b)]-(0 if n>1 else 0)+(1 if n>=6 else 0)+(1 if n>=16 else 0)))] for (a,b),n in rail.items()]
print('rail edges',len(railE),collections.Counter(r[2] for r in railE))
# ---- rivers
riv=[f for f in json.load(open(D+'ne_50m_rivers_lake_centerlines.geojson'))['features'] if f['geometry'] and f['properties'].get('featurecla','').startswith(('River','Lake'))]
rs_=[f['properties'].get('scalerank',9) for f in riv]; rl=[shape(f['geometry']) for f in riv]; rt=STRtree(rl)
river=[]
cxy=[(g.representative_point().x,g.representative_point().y) for g in geo]
pos=[tuple(p['seed']) if geo[i].buffer(.02).contains(Point(p['seed'])) else cxy[i] for i,p in enumerate(pr)]
for (a,b) in adj:
    L=LineString([pos[a],pos[b]])
    if any(rs_[int(k)]<=5 and rl[int(k)].crosses(L) for k in rt.query(L)): river.append([a,b])
print('river crossings',len(river))
rdraw=[]
for g in rl:
    for L in(g.geoms if g.geom_type=='MultiLineString' else [g]):
        L=L.simplify(.08); rdraw.append([[round(X(x)),round(Y(y))] for x,y in L.coords])
lakes=[]
for f in json.load(open(D+'ne_50m_lakes.geojson'))['features']:
    g=shape(f['geometry'])
    if g.area<.25: continue
    for q in(g.geoms if g.geom_type=='MultiPolygon' else [g]):
        q=q.simplify(.05); lakes.append([[round(X(x)),round(Y(y))] for x,y in q.exterior.coords])
# ---- ports
port=collections.Counter()
for f in json.load(open(D+'ne_10m_ports.geojson'))['features']:
    p=Point(f['geometry']['coordinates'][:2]); best=None;bd=.6
    for j in tree.query(p.buffer(.6)):
        j=int(j); d=geo[j].distance(p)
        if d<bd and j in pzone: bd=d;best=j
    if best is not None: port[best]+= {3:4,4:3,5:3,6:2,7:2,8:1}.get(f['properties']['scalerank'],1)
bc=collections.defaultdict(list)
for i in pzone: bc[pr[i]['c']].append(i)
for c,L in bc.items():
    if not any(port[i] for i in L): port[max(L,key=lambda i:pr[i]['pop'])]=2
print('ports',len([1 for v in port.values() if v]))
# ---- vp + hubs
vp=[]
bs=collections.defaultdict(list)
for i,p in enumerate(pr): bs[p['s']].append(i)
for i,p in enumerate(pr):
    t=p['top']; v=30 if t>1.2e7 else 20 if t>5e6 else 12 if t>2.5e6 else 8 if t>1.2e6 else 5 if t>5e5 else 3 if t>2e5 else 1 if t>7e4 else 0
    if p['cap']: v=max(v,10)+10
    vp.append(v)
for s,L in bs.items():
    if not any(vp[i] for i in L): vp[max(L,key=lambda i:pr[i]['pop'])]=1
rn=collections.defaultdict(list)
for a,b,l in railE: rn[a].append(b);rn[b].append(a)
hub=set()
order=sorted(range(N),key=lambda i:-(vp[i]*10+len(rn[i])*3+min(port[i],10)*3+ (500 if pr[i]['cap'] else 0)))
def near(i,h,c,maxd):
    seen={i};fr=[i]
    for d in range(maxd):
        nx=[]
        for q in fr:
            for z in nb[q]:
                if z not in seen:
                    seen.add(z);nx.append(z)
                    if z in h and pr[z]['c']==c: return True
        fr=nx
    return False
for i in order:
    if not(pr[i]['cap'] or vp[i]>=1 or rn[i] or port[i]): continue
    if pr[i]['cap'] or not near(i,hub,pr[i]['c'],1 if vp[i]>=3 and pr[i]['a']<60000 else 2): hub.add(i)
print('hubs',len(hub))
# make sure every hub that has land route is joined to rail: add level-1 links along shortest path to nearest railed hub
def bfs(i,goal,c):
    prev={i:None};q=collections.deque([i])
    while q:
        u=q.popleft()
        if u!=i and goal(u):
            path=[u]
            while prev[path[-1]] is not None: path.append(prev[path[-1]])
            return path
        for z in nb[u]:
            if z not in prev and pr[z]['c']==c: prev[z]=u;q.append(z)
rs={(a,b) for a,b,_ in railE}
caps={}
for i,p in enumerate(pr):
    if p['cap']: caps.setdefault(p['c'],i)
for c in {p['c'] for p in pr}:
    if c not in caps: caps[c]=max((i for i in range(N) if pr[i]['c']==c),key=lambda i:pr[i]['pop']); hub.add(caps[c])
added=0
for i in sorted(hub):
    c=pr[i]['c']; comp={caps[c]};q=[caps[c]]
    while q:
        u=q.pop()
        for z in rn[u]:
            if z not in comp and pr[z]['c']==c: comp.add(z);q.append(z)
    if i in comp: continue
    path=bfs(i,lambda u:u in comp,c)
    if path and len(path)<9:
        for a,b in zip(path,path[1:]):
            k=tuple(sorted((a,b)))
            if k not in rs: rs.add(k);railE.append([k[0],k[1],1]);rn[a].append(b);rn[b].append(a);added+=1
print('low-capacity links added',added,'total rail',len(railE))
out=dict(prov=[dict(n=p['n'],s=p['s'],c=p['c'],a=round(p['a']),pop=p['pop'],vp=vp[i],t=ter[i],z=pzone.get(i,[]),port=min(10,port[i]),hub=int(i in hub),cap=int(caps.get(p['c'])==i),x=round(X(pos[i][0])),y=round(Y(pos[i][1])),lon=round(pos[i][0],2),lat=round(pos[i][1],2)) for i,p in enumerate(pr)],
 adj=[[a,b] for a,b in adj],strait=[list(k) for k in xl],rail=railE,river=river,rdraw=rdraw,lakes=lakes,
 sea=[dict(n=n,x=round(X(a)),y=round(Y(b)),lon=a,lat=b) for n,a,b in SEA],sadj=[list(k) for k in sadj],chokes=strait,states=S)
json.dump(out,open('world_raw.json','w'))
