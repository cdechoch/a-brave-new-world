# Stage 1: tag admin-1 units with a game country and a grouping region, then simplify with mapshaper.
import json,subprocess
import os;D=os.environ.get('RAW','raw')+'/'  # folder with the raw downloads
a=json.load(open(D+'ne_10m_admin_1_states_provinces.geojson'))['features']
b=json.load(open(D+'ne_10m_admin_0_countries.geojson'))['features']
sovfix={'US1':'USA','FR1':'FRA','GB1':'GBR','CH1':'CHN','DN1':'DNK','NL1':'NLD','NZ1':'NZL','AU1':'AUS','FI1':'FIN','KA1':'KAZ','CU1':'CUB','IS1':'ISR'}
sov={f['properties']['ADM0_A3']:sovfix.get(f['properties']['SOV_A3'],f['properties']['SOV_A3']) for f in b}
sov.update({'PSX':'PSE','SDS':'SSD','KOS':'XKX','SOL':'SML','SAH':'MAR','KAS':'IND','CYN':'CYP','ISR':'ISR','PSE':'PSE'})
drop={'ATA','PGA','SCR','SER','BJN','CLP','CNM','SPI','BRT','ATF','IOA','HMD','SGS','WLF','PCN','UMI','IOT','NFK','BRI','ESB','WSB','USG','KAB','CSI','ATC'}
micro={'MCO','VAT','SMR','LIE','NRU','TUV','AND','KNA','MHL','PLW','MDV','GRD','VCT','ATG','BRB','LCA','DMA','SYC','STP','TON','FSM','KIR','MLT','BHR','SGP'}
keep_small={'BHR','SGP','MLT','MDV','BRB','STP','TON','SYC','LCA','DMA','GRD','VCT','ATG','KIR','FSM'} # drawn with a marker
scot={'Highlands and Islands','North Eastern','Eastern','South Western'}
out=[];tags=set()
for f in a:
    p=f['properties'];c0=p['adm0_a3']
    if c0 in drop or not f['geometry']: continue
    c=sov.get(c0,c0)
    n=p['name'] or p.get('name_en') or c0
    if n in('Crimea','Sevastopol'): c='UKR'
    if c in micro-keep_small: continue
    reg=None
    r=p.get('region')
    if c=='GBR' and c0=='GBR':
        reg='Scotland' if r in scot else 'Wales' if r in('West Wales and the Valleys','East Wales') else {'East':'East of England','North East':'North East England','North West':'North West England','South East':'South East England','South West':'South West England','Greater London':'Greater London'}.get(r,r)
    elif c0 in('FRA','ITA','ESP','PHL','SVN','LVA') : reg=r
    elif c0=='JPN': reg={'Kyushu':'Kyushu','Kinki':'Kansai'}.get(r,r) or ('Kyushu' if p['latitude']<34.2 else 'Kanto')
    name=n
    if c0!=c and c0 not in('PSX','SDS','KOS','SOL') and c0 in sov and sov[c0]==c and c0!='CYN' and c0!='SAH': reg=reg or 'DEP_'+c0
    out.append({'type':'Feature','properties':{'c':c,'c0':c0,'n':name,'reg':reg},'geometry':f['geometry']}); tags.add(c)
print(len(out),len(tags),sorted(tags))
json.dump({'type':'FeatureCollection','features':out},open('units.json','w'))
subprocess.run('node_modules/.bin/mapshaper-xl 4gb units.json -clean -simplify visvalingam weighted 4.5% keep-shapes -clean -o units_s.json format=geojson precision=0.0005',shell=True,check=True)
