# Stage 4: compact export used by the game (data/world.json)
import json,collections,re,os
T=json.load(open('topo.json')); w=json.load(open('world_raw.json')); Sx=json.load(open('sea_t.json'))
P=w['prov'];S=w['states']
def geoms(T,n):
    g=T['objects'][list(T['objects'])[0]]['geometries']; out=[[] for _ in range(n)]
    for q in g:
        polys=q.get('arcs',[]) if q['type']=='MultiPolygon' else [q.get('arcs',[])]
        out[q['id']]=polys
    return out
def intarcs(T):
    sx,sy=T['transform']['scale'];tx,ty=T['transform']['translate'];o=[]
    for a in T['arcs']:
        x=y=0;px=py=0;r=[];first=True
        for d in a:
            x+=d[0];y+=d[1];X=round(x*sx+tx);Y=round(y*sy+ty)
            if first: r+=[X,Y];first=False
            elif (X,Y)!=(px,py): r+=[X-px,Y-py]
            px,py=X,Y
        if len(r)<4: r+=[0,0]
        o.append(r)
    return o
FIX={"Luhans'k":'Luhansk',"Donets'k":'Donetsk','Zaporizhzhya':'Zaporizhzhia','Kiev':'Kyiv Oblast','Kiev City':'Kyiv','Odessa':'Odesa',"L'viv":'Lviv','Mykolayiv':'Mykolaiv',"Khmel'nyts'kyy":'Khmelnytskyi',"Ternopil'":'Ternopil',"Dnipropetrovs'k":'Dnipropetrovsk','Vinnytsya':'Vinnytsia',"Ivano-Frankivs'k":'Ivano-Frankivsk','Kirovohrad':'Kirovohrad','Maga Buryatdan':'Magadan',"Primor'ye":'Primorye',"Tyumen'":'Tyumen',"Arkhangel'sk":'Arkhangelsk',"Perm'":'Perm',"Tver'":'Tver',"Yaroslavl'":'Yaroslavl',"Stavropol'":'Stavropol','City of St. Petersburg':'St. Petersburg','Moskva':'Moscow','Chita':'Zabaykalsky','Buryat':'Buryatia','Inner Mongol':'Inner Mongolia','Xizang':'Xizang (Tibet)','K.P.':'Khyber Pakhtunkhwa','F.A.T.A.':'Former FATA','F.C.T.':'Islamabad','Baluchistan':'Balochistan','Sind':'Sindh','Northern Areas':'Gilgit-Baltistan','Chiayi City':'Chiayi','Taichung City':'Taichung','Taipei City':'Taipei','Kaohsiung City':'Kaohsiung','South Kordufan':'South and West Kordofan','North Kordufan':'North Kordofan','Eastern Darfur':'East Darfur','Western Darfur':'West Darfur','Southern Darfur':'South Darfur','Gedarif':'Gedaref','HaDarom':'Southern District','HaZafon':'Northern District','HaMerkaz':'Central District','Ta`izz':'Taiz',"Sana'a":'Sanaa',"Ma'rib":'Marib','`Asir':'Asir','Moskva':'Moscow','Sjaælland':'Zealand','Bayern':'Bavaria','Sachsen':'Saxony','Nordrhein-Westfalen':'North Rhine-Westphalia','Niedersachsen':'Lower Saxony','Hessen':'Hesse','Thüringen':'Thuringia','Rheinland-Pfalz':'Rhineland-Palatinate','Sachsen-Anhalt':'Saxony-Anhalt','Homs (Hims)':'Homs','Hasaka (Al Haksa)':'Hasakah','Ar Raqqah':'Raqqa','Dayr Az Zawr':'Deir ez-Zor','Ash Sharqiyah':'Eastern Province','Ar Riyad':'Riyadh','Makkah':'Mecca','Al Madinah':'Medina',"Kangwŏn-do":'Kangwon',"P'yŏngan-bukto":'North Pyongan',"P'yŏngyang":'Pyongyang','Hamgyŏng-namdo':'South Hamgyong','Hamgyŏng-bukto':'North Hamgyong','Hwanghae-bukto':'North Hwanghae','Chagang-do':'Chagang',"Hilmand":'Helmand','Hirat':'Herat','Paktya':'Paktia','Lombardia':'Lombardy','Toscana':'Tuscany','Piemonte':'Piedmont','Sardegna':'Sardinia','Al Hudaydah':'Hodeidah','Transcarpathia':'Zakarpattia','Yamal-Nenets':'Yamalo-Nenets','Khanty-Mansiy':'Khanty-Mansi','Kerala':'Kerala'}
def clean(s): return s.replace('`','').strip()
for s in S: s['n']=FIX.get(s['n'],clean(s['n']))
PF={2066:('Ramallah',10),1259:('West Jerusalem',20)}
sn0=json.load(open('states.json'))
for i,p in enumerate(P):
    o=sn0[p['s']]['n']
    if p['n'].startswith(o+' '): p['n']=S[p['s']]['n']+p['n'][len(o):]
    p['n']=clean(p['n']).replace('Kryvyy Rih','Kryvyi Rih').replace('Mykolayiv','Mykolaiv')
    if p['c']=='PSE' and p['n'] in('Jerusalem',): p['n'],p['vp']='Ramallah',10
    if p['c']=='ISR' and p['n']=='Jerusalem south': p['n'],p['vp'],p['cap']='West Jerusalem',20,1
    elif p['c']=='ISR' and p['cap']: p['cap']=0
    if p['n']=='Al Qunaytirah': p['n']='Golan Heights'
pg=geoms(T,len(P)); sg=geoms(Sx,len(w['sea']))
C=lambda k:[p[k] for p in P]
out=dict(W=16384,H=8340,arcs=intarcs(T),seaArcs=intarcs(Sx),poly=pg,seaPoly=sg,
 p=dict(n=C('n'),s=C('s'),a=C('a'),vp=C('vp'),t=C('t'),z=C('z'),port=C('port'),hub=[i for i,p in enumerate(P) if p['hub']],cap=[i for i,p in enumerate(P) if p['cap']],x=C('x'),y=C('y'),pop=C('pop')),
 s=[dict(n=s['n'],c=s['c'],a=round(s['a'])) for s in S],
 adj=[x for a in w['adj'] for x in a],strait=w['strait'],rail=[x for a in w['rail'] for x in a],river=[x for a in w['river'] for x in a],rivers=w['rdraw'],lakes=w['lakes'],sea=w['sea'],sadj=w['sadj'],chokes=w['chokes'])
os.makedirs('../data',exist_ok=True)
json.dump(out,open('../data/world.json','w'),separators=(',',':'),ensure_ascii=False)
json.dump([dict(p,i=i) for i,p in enumerate(P)],open('prov_final.json','w')); json.dump(S,open('states_final.json','w'))
b=os.path.getsize('../data/world.json');print('world.json',b, {k:len(json.dumps(v)) for k,v in out.items()})
