import warnings; warnings.filterwarnings('ignore')
# Stage 2: agglomerate admin-1 units into game states, split states into provinces (Voronoi around real cities).
import json,math,random,collections,unicodedata
import numpy as np
from shapely.geometry import shape,mapping,Point,MultiPoint,Polygon,MultiPolygon
from shapely.ops import unary_union,voronoi_diagram,transform
from shapely.strtree import STRtree
from shapely import make_valid,prepare
random.seed(7)
import os;D=os.environ.get('RAW','raw')+'/'  # folder with the raw downloads
F=json.load(open('units_s.json'))['features']
R=6371.0
def area(g): # km2 on the sphere through cylindrical equal-area
    if g.is_empty: return 0
    return transform(lambda x,y:(np.radians(x)*R,np.sin(np.radians(y))*R),g).area
def poly(g):
    g=make_valid(g)
    if g.geom_type in('Polygon','MultiPolygon'): return g
    ps=[q for q in getattr(g,'geoms',[]) if q.geom_type in('Polygon','MultiPolygon')]
    return unary_union(ps) if ps else Polygon()
cities=[]
for f in json.load(open(D+'ne_10m_populated_places_simple.geojson'))['features']:
    p=f['properties']; cities.append((p['longitude'],p['latitude'],p['name'],max(p['pop_max'],0),p['adm0cap'],p['featurecla']))
ctree=STRtree([Point(c[0],c[1]) for c in cities])
TARGET={'RUS':44,'CHN':31,'USA':46,'CAN':13,'BRA':20,'AUS':8,'IND':30,'ARG':10,'KAZ':10,'DZA':8,'COD':11,'SAU':10,'MEX':15,'IDN':16,'SDN':13,'LBY':6,'IRN':20,'MNG':5,'PER':7,'TCD':4,'NER':4,'AGO':5,'MLI':5,'ZAF':8,'COL':8,'ETH':9,'BOL':4,'MRT':3,'EGY':8,'TZA':5,'NGA':10,'VEN':8,'PAK':8,'NAM':3,'MOZ':5,'TUR':18,'CHL':6,'ZMB':4,'MMR':12,'AFG':11,'SOM':5,'CAF':3,'UKR':27,'MDG':4,'BWA':2,'KEN':5,'FRA':16,'YEM':12,'THA':8,'ESP':14,'TKM':4,'CMR':4,'PNG':3,'SWE':6,'UZB':6,'MAR':6,'IRQ':10,'PRY':2,'ZWE':3,'JPN':12,'DEU':14,'COG':2,'FIN':6,'VNM':9,'MYS':4,'NOR':6,'CIV':3,'POL':15,'OMN':4,'ITA':16,'PHL':9,'ECU':3,'BFA':4,'NZL':3,'GAB':2,'GIN':3,'GBR':12,'UGA':3,'GHA':3,'ROU':8,'LAO':3,'GUY':1,'BLR':6,'KGZ':3,'SEN':3,'SYR':10,'KHM':3,'URY':2,'TUN':3,'SUR':1,'BGD':6,'NPL':3,'TJK':3,'GRC':8,'NIC':2,'PRK':8,'MWI':1,'ERI':2,'BEN':2,'HND':2,'LBR':1,'BGR':4,'CUB':4,'GTM':2,'ISL':2,'KOR':10,'HUN':4,'PRT':4,'JOR':3,'SRB':4,'AZE':5,'AUT':5,'ARE':3,'CZE':5,'PAN':1,'SLE':1,'IRL':2,'GEO':5,'LKA':2,'LTU':3,'LVA':3,'TGO':1,'HRV':2,'BIH':2,'CRI':1,'SVK':3,'DOM':1,'EST':3,'DNK':5,'NLD':4,'CHE':3,'TWN':6,'MDA':3,'BEL':3,'ARM':2,'ALB':2,'ISR':6,'LBN':4,'PSE':2,'XKX':1,'SML':2,'SSD':4,'CYP':2,'RWA':1,'BDI':1}
WEIGHT={'UKR':1.75,'TWN':2.0,'KOR':1.7,'PRK':1.5,'ISR':1.5,'LBN':1.5,'PSE':1.0,'BLR':1.1,'LTU':1.1,'LVA':1.0,'EST':1.1,'POL':1.15,'DEU':1.05,'FRA':.95,'GBR':.95,'ITA':1,'ROU':1,'JPN':1.05,'IRN':.95,'IRQ':.95,'SYR':1.05,'YEM':1.1,'TUR':.95,'PAK':.95,'IND':.9,'CHN':.9,'USA':.72,'RUS':.72,'CAN':.42,'AUS':.42,'BRA':.55,'ARG':.5,'KAZ':.6,'SAU':.6,'DZA':.45,'LBY':.45,'SDN':.7,'MNG':.45,'EGY':.65,'FIN':1,'SWE':.75,'NOR':.7,'VNM':.95,'PHL':1,'AFG':.85,'AZE':1,'ARM':1,'GEO':1,'MDA':1}
LOWD=set('COD TCD NER MLI AGO MRT DZA LBY NAM ZMB MOZ TZA BOL PER BWA CAF MDG KEN SOM COG CMR GAB GIN ZWE SSD PNG PRY CHL COL VEN MNG TKM GUY SUR ETH ZAF UGA GHA CIV BFA ECU'.split())
DW=lambda c: .5 if c in LOWD else .72
# ---- group units
by=collections.defaultdict(list)
for f in F:
    g=poly(shape(f['geometry'])); p=f['properties']
    if g.is_empty: continue
    by[p['c']].append(dict(n=p['n'],reg=p['reg'],c0=p['c0'],g=g,a=area(g)))
def pop_in(g):
    s=0
    for i in ctree.query(g):
        if g.covers(Point(cities[i][0],cities[i][1])): s+=cities[i][3]
    return s
states=[]
FIXKEEP={'UKR':{'Crimea','Sevastopol'},'RUS':{'Kaliningrad'},'PSE':{'Gaza Strip','West Bank'},'GEO':{'Abkhazia'},'CYP':{'Northern Cyprus'},'IND':{'Jammu and Kashmir','Ladakh'},'LBN':{'South Lebanon','An Nabatiyah'},'MAR':{'Western Sahara'}}
for c,us in sorted(by.items()):
    groups={}
    for u in us:
        k=u['reg'] or u['n']+'#'+str(id(u))
        if u['reg'] and u['reg'].startswith('DEP_') and u['a']<900 and u['c0'] not in('GUM','HKG'): continue
        groups.setdefault(k,[]).append(u)
    L=[]
    for k,m in groups.items():
        g=unary_union([u['g'] for u in m]); big=max(m,key=lambda u:u['a'])
        nm=k if (big['reg'] and not k.startswith('DEP_')) else {'DEP_GRL':'Greenland','DEP_PRI':'Puerto Rico','DEP_NCL':'New Caledonia','DEP_FLK':'Falkland Islands (Malvinas)','DEP_FRO':'Faroe Islands','DEP_GUM':'Guam','DEP_HKG':'Hong Kong','DEP_PYF':'French Polynesia'}.get(k,big['n'])
        L.append(dict(n=nm,g=g,a=sum(u['a'] for u in m),p=pop_in(g),fix=k.startswith('DEP_') or nm in FIXKEEP.get(c,())))
    if c=='UKR':
        cr=[s for s in L if s['n'] in('Crimea','Sevastopol')]; L=[s for s in L if s not in cr]
        if cr: L.append(dict(n='Crimea',g=unary_union([s['g'] for s in cr]),a=sum(s['a'] for s in cr),p=sum(s['p'] for s in cr),fix=True))
        for s in L:
            if s['n']=='Kiev City': s['p']+=1
    if c=='LBN':
        so=[s for s in L if s['n'] in('South Lebanon','An Nabatiyah')]; L=[s for s in L if s not in so]
        L.append(dict(n='South Lebanon',g=unary_union([s['g'] for s in so]),a=sum(s['a'] for s in so),p=sum(s['p'] for s in so),fix=True))
    if c=='AUS': pass
    T=TARGET.get(c, 1 if sum(s['a'] for s in L)<45000 else 2)
    tot=sum(s['a'] for s in L)
    while len(L)>T:
        cand=[s for s in L if not s['fix']]
        if len(cand)<2: break
        s=min(cand,key=lambda s:(s['a']/tot*len(L))**.6*(1+ (s['p']/2.5e6)))
        best=None;bl=-1
        b=s['g'].buffer(.02)
        for t in cand:
            if t is s: continue
            if t['g'].distance(s['g'])<.02:
                l=b.intersection(t['g']).area/(t['a']**.25)
                if l>bl: bl=l;best=t
        if best is None: best=min((t for t in cand if t is not s),key=lambda t:t['g'].distance(s['g']))
        hi=s if s['p']>best['p']*1.3 else best
        m=dict(n=hi['n'],g=unary_union([s['g'],best['g']]).buffer(0),a=s['a']+best['a'],p=s['p']+best['p'],fix=False)
        L=[t for t in L if t is not s and t is not best]+[m]
    for s in L: s['c']=c; states.append(s)
print('states',len(states))
# ---- split into provinces
NAMEFIX={'Kiev':'Kyiv','Kharkiv':'Kharkiv','Odessa':'Odesa','Zaporizhzhya':'Zaporizhzhia','Lvov':'Lviv'}
def scale(g):
    y=g.centroid.y; return max(.12,math.cos(math.radians(y)))
provs=[]
K=0.040
per=collections.defaultdict(list)
for i,s in enumerate(states): s['id']=i; per[s['c']].append(s)
def rnd_pts(g,n):
    x0,y0,x1,y1=g.bounds; out=[]; prepare(g); t=0
    while len(out)<n and t<n*400:
        t+=1; P=Point(random.uniform(x0,x1),random.uniform(y0,y1))
        if g.contains(P): out.append((P.x,P.y))
    return out
for c,L in per.items():
    A=sum(s['a'] for s in L); N=max(len(L),round(K*math.sqrt(A)*WEIGHT.get(c,DW(c))))
    if c in('ISR','LBN','TWN','KWT'): N=max(N,8 if c!='KWT' else 2)
    w=[ (s['a']**.55)*(1+.25*math.log10(1+s['p']/1e5)) for s in L]; W=sum(w)
    if c in('GRL',): pass
    for s,wi in zip(L,w):
        n=max(1,round(N*wi/W))
        if s['n']=='Greenland': n=4
        if s['n'] in('Nunavut','Northwest Territories'): n=min(n,5)
        sc=scale(s['g']); g=s['g']
        cs=sorted([cities[i] for i in ctree.query(g) if g.covers(Point(cities[i][0],cities[i][1]))],key=lambda q:-(q[3]+(5e7 if q[4]==1 else 0)))
        seeds=[];names=[]
        ddeg=math.sqrt(max(s['a'],1)/n)/111*.62
        for q in cs:
            if len(seeds)>=n: break
            if all(math.hypot((q[0]-e[0])*sc,q[1]-e[1])>ddeg for e in seeds): seeds.append((q[0],q[1])); names.append(q)
        if len(seeds)<n:
            pool=rnd_pts(g,60*n)
            while len(seeds)<n and pool:
                if not seeds: P=g.representative_point(); seeds.append((P.x,P.y)); names.append(None); continue
                b=max(pool,key=lambda q:min(math.hypot((q[0]-e[0])*sc,q[1]-e[1]) for e in seeds)); 
                # pull halfway from the farthest point to its cluster to even out cells
                near=min(seeds,key=lambda e:math.hypot((b[0]-e[0])*sc,b[1]-e[1])); P=(b[0]*.72+near[0]*.28,b[1]*.72+near[1]*.28)
                if not g.contains(Point(P)): P=b
                seeds.append(P); names.append(None)
        if len(seeds)==1: cells=[g]
        else:
            sq=lambda x,y:(np.asarray(x)*sc,y); us_=lambda x,y:(np.asarray(x)/sc,y)
            gs=transform(sq,g); vd=voronoi_diagram(MultiPoint([(x*sc,y) for x,y in seeds]),envelope=gs.envelope.buffer(2))
            cells=[None]*len(seeds)
            for cell in vd.geoms:
                for k,(x,y) in enumerate(seeds):
                    if cells[k] is None and cell.covers(Point(x*sc,y)): cells[k]=transform(us_,cell); break
            cells=[poly(g.intersection(q)) if q is not None else Polygon() for q in cells]
        cen=g.centroid
        for q,nm,sd in zip(cells,names,seeds):
            if q.is_empty: continue
            q=poly(q)
            if q.geom_type=='MultiPolygon':
                ps=sorted(q.geoms,key=lambda z:-z.area); mx=area(ps[0]); q=MultiPolygon([z for z in ps if area(z)>min(120,mx*.5) or z is ps[0]])
            top=[t for t in cs if q.covers(Point(t[0],t[1]))]
            pp=sum(t[3] for t in top); cap=any(t[4]==1 for t in top); big=top[0] if top else None
            if big: name=big[2]
            else:
                ang=math.degrees(math.atan2(sd[1]-cen.y,(sd[0]-cen.x)*sc))%360; name=s['n']+' '+['east','northeast','north','northwest','west','southwest','south','southeast'][int((ang+22.5)//45)%8]
            provs.append(dict(s=s['id'],c=c,n=NAMEFIX.get(name,name),g=q,pop=pp,cap=cap,seed=(big[0],big[1]) if big else sd,a=area(q),top=big[3] if big else 0))
print('provinces',len(provs)); print(collections.Counter(p['c'] for p in provs).most_common(40))
feat=[{'type':'Feature','id':i,'properties':{k:v for k,v in p.items() if k!='g'}|{'id':i},'geometry':mapping(p['g'])} for i,p in enumerate(provs)]
json.dump({'type':'FeatureCollection','features':feat},open('provs.json','w'))
json.dump([{k:v for k,v in s.items() if k not in('g','fix')} for s in states],open('states.json','w'))
