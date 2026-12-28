#!/usr/bin/env python3
"""Builds data/sources.json and data/scenario.json.
Inputs: clone of github.com/factbook/factbook.json, owid/energy-data CSV, V-Dem v16 extract, web_tables.py.
Usage: python3 build_data.py <dir with fb/, owid-energy-data.csv, vdem25.csv> <build dir> <output data dir>"""
import json,glob,re,csv,sys,html,collections
import web_tables as W
D,B,OUT=sys.argv[1:4]
prov=json.load(open(B+'/prov_final.json')); states=json.load(open(B+'/states_final.json'))
tags=sorted({s['c'] for s in states})
NAMES={}
for f in json.load(open(D+'/ne_10m_admin_0_countries.geojson'))['features']:
    p=f['properties']; NAMES[p['ADM0_A3']]=p['NAME_EN'] or p['NAME']
NAMES.update({'PSE':'Palestine','SSD':'South Sudan','XKX':'Kosovo','SML':'Somaliland','CIV':"Côte d'Ivoire",'CHN':'China','USA':'United States','BHS':'Bahamas','GMB':'Gambia','TUR':'Türkiye','CZE':'Czechia','FSM':'Micronesia','COG':'Congo-Brazzaville','COD':'DR Congo','TLS':'Timor-Leste','YHO':'Houthi-held Yemen','RSF':'RSF-held Sudan','STP':'São Tomé and Príncipe','CPV':'Cabo Verde','SWZ':'Eswatini','GNB':'Guinea-Bissau','MKD':'North Macedonia','TWN':'Taiwan'})
# --- Factbook
fb={}
for fn in glob.glob(D+'/fb/*/*.json'):
    if '/meta/' in fn or '/world/' in fn or '/oceans/' in fn: continue
    d=json.load(open(fn)); g=d.get('Government',{}).get('Country name',{})
    nm=(g.get('conventional short form') or {}).get('text','') or (g.get('conventional long form') or {}).get('text','')
    fb[re.sub('<.*?>','',nm).strip().lower()]=(fn[len(D)+4:],d)
ALIAS={'USA':'united states','CIV':"cote d'ivoire",'COD':'drc','COG':'congo (brazzaville)','MMR':'burma','KOR':'south korea','PRK':'north korea','TUR':'turkey (turkiye)','CZE':'czechia','BHS':'the bahamas','GMB':'the gambia','CPV':'cabo verde','STP':'sao tome and principe','FSM':'none','MKD':'north macedonia','SWZ':'eswatini','RUS':'russia','SYR':'syria','LAO':'laos','VNM':'vietnam','BRN':'brunei','TLS':'timor-leste','XKX':'kosovo','GBR':'united kingdom','MDA':'moldova','IRN':'iran','TWN':'taiwan','BOL':'bolivia','VEN':'venezuela','TZA':'tanzania','NLD':'netherlands','SRB':'serbia','BIH':'bosnia and herzegovina'}
PATH={'ARE':'middle-east/ae.json','TUR':'middle-east/tu.json','CAF':'africa/ct.json','CIV':'africa/iv.json','PSE':'middle-east/we.json'}
def find(t):
    if t in PATH: return (PATH[t],json.load(open(D+'/fb/'+PATH[t])))
    for k in (ALIAS.get(t),NAMES[t].lower()):
        if k and k in fb: return fb[k]
    n=NAMES[t].lower()
    for k in fb:
        if k and (k.startswith(n) or n.startswith(k)) and len(k)>4: return fb[k]
MUL={'million':1e6,'billion':1e9,'trillion':1e12,'thousand':1e3}
def num(s):
    if not s: return None
    s=re.sub('<.*?>','',s).replace(',','')
    m=re.search(r'-?\$?(\d+(?:\.\d+)?)\s*(million|billion|trillion|thousand)?',s)
    return float(m.group(1))*MUL.get(m.group(2) or '',1) if m else None
def yr(s): m=re.search(r'\((\d{4})',s or ''); return m.group(1) if m else ''
def dig(d,*ks):
    for k in ks:
        d=d.get(k) if isinstance(d,dict) else None
        if d is None: return None
    return d
def latest(d): # newest child of a multi-year field
    if not isinstance(d,dict): return None
    if 'text' in d: return d['text']
    ks=sorted([k for k in d if re.search(r'\d{4}$',k)],reverse=True); return dig(d,ks[0],'text') if ks else None
pairs=lambda s:dict((a,float(b)) for a,b in zip(s.split()[::2],s.split()[1::2]))
milex=pairs(W.MILEX);steel=pairs(W.STEEL);alu=pairs(W.ALU);tung=pairs(W.TUNG);ree=pairs(W.REE);chrom=pairs(W.CHROM);rub=pairs(W.RUBBER)
wh={};w=W.WARHEADS.split()
for i in range(0,len(w),3): wh[w[i]]=(int(w[i+1]),int(w[i+2]))
pers={r.split()[0]:list(map(int,r.split()[1:])) for r in W.PERS.split('|')}
eq={r.split()[0]:list(map(int,r.split()[1:])) for r in W.EQUIP.split('|')}
lead={l.split('|')[0]:l.split('|')[1:] for l in W.LEADERS.split('\n')}
vd={r['country_text_id']:r for r in csv.DictReader(open(D+'/vdem25.csv'))}
VM={'PSE':'PSG','XKX':'XKX'}
owid=collections.defaultdict(dict)
for r in csv.DictReader(open(D+'/owid-energy-data.csv')):
    if r['iso_code'] and r['electricity_generation'] and int(r['year'])>=2019: owid[r['iso_code']]=r if not owid.get(r['iso_code']) or int(r['year'])>int(owid[r['iso_code']]['year']) else owid[r['iso_code']]
WK=lambda t:'https://en.wikipedia.org/wiki/'+t
R={
'wiki_leaders':['wikipedia','List of current heads of state and government','Wikipedia contributors',2026,WK('List_of_current_heads_of_state_and_government'),''],
'wiki_personnel':['wikipedia','List of countries by number of military and paramilitary personnel','Wikipedia contributors',2026,WK('List_of_countries_by_number_of_military_and_paramilitary_personnel'),'Table attributes its figures to the IISS; page references The Military Balance 2024 and 2025.'],
'wiki_equipment':['wikipedia','List of countries by level of military equipment','Wikipedia contributors',2026,WK('List_of_countries_by_level_of_military_equipment'),'Dated: the page says most figures come from The Military Balance 2020. War losses since 2022 are not reflected.'],
'sipri_milex':['scholarly','Trends in World Military Expenditure, 2025','Stockholm International Peace Research Institute (SIPRI)',2026,'https://www.sipri.org/sites/default/files/2026-04/2604_milex_2025.pdf','Values read through the Wikipedia table that reproduces them.'],
'sipri_nuclear':['scholarly','SIPRI Yearbook 2026, chapter 8: World nuclear forces','Hans M. Kristensen and Matt Korda, SIPRI',2026,'https://www.sipri.org/sites/default/files/YB26%2008%20World%20Nuclear%20Forces.pdf','Per-state stockpiles read from Wikipedia, List of states with nuclear weapons; they sum to the 9,745 SIPRI total for January 2026.'],
'sipri_top100':['scholarly','The SIPRI Top 100 Arms-producing and Military Services Companies, 2025','SIPRI',2026,'https://www.sipri.org/publications/2026/sipri-fact-sheets/sipri-top-100-arms-producing-and-military-services-companies-2025','Company names only. All game bonuses attached to them are invented tuning values.'],
'wiki_steel':['wikipedia','List of countries by steel production','Wikipedia contributors, citing the World Steel Association',2026,WK('List_of_countries_by_steel_production'),'Crude steel, 2025, million tonnes.'],
'wiki_alu':['wikipedia','List of countries by primary aluminium production','Wikipedia contributors, citing USGS Mineral Commodity Summaries',2026,WK('List_of_countries_by_primary_aluminium_production'),'Latest value in the 2022 to 2024 range, thousand tonnes.'],
'usgs_tungsten':['government','Mineral Commodity Summaries 2026: Tungsten','U.S. Geological Survey',2026,'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-tungsten.pdf','Mine production, 2025, tonnes of tungsten content.'],
'usgs_rare':['government','Mineral Commodity Summaries 2026: Rare Earths','U.S. Geological Survey',2026,'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-rare-earths.pdf','Mine production, 2025, tonnes REO equivalent.'],
'usgs_chromium':['government','Mineral Commodity Summaries 2026: Chromium','U.S. Geological Survey',2026,'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-chromium.pdf','Mine production, 2025 estimate, thousand tonnes.'],
'vdem':['scholarly','V-Dem Country-Year Dataset v16 (variable v2x_regime, Regimes of the World)','Varieties of Democracy (V-Dem) Institute, University of Gothenburg',2026,'https://github.com/vdeminstitute/vdemdata','Coding year 2025. 0 closed autocracy, 1 electoral autocracy, 2 electoral democracy, 3 liberal democracy.'],
'owid_energy':['scholarly','Energy dataset (electricity generation)','Our World in Data, from Ember and the Energy Institute Statistical Review',2026,'https://github.com/owid/energy-data','Terawatt-hours, latest year available per country.'],
'wiki_alliances':['wikipedia','List of military alliances','Wikipedia contributors',2026,WK('List_of_military_alliances'),''],
'wiki_csto':['wikipedia','Collective Security Treaty Organization','Wikipedia contributors',2026,WK('Collective_Security_Treaty_Organization'),'Armenia\'s voting rights were suspended on 11 November 2026.'],
'wiki_conflicts':['wikipedia','List of ongoing armed conflicts','Wikipedia contributors',2026,WK('List_of_ongoing_armed_conflicts'),''],
'wiki_ukr_occ':['wikipedia','Russian-occupied territories of Ukraine','Wikipedia contributors',2026,WK('Russian-occupied_territories_of_Ukraine'),'About 19 percent of Ukraine as of 21 December 2026. The game rounds the front line to whole provinces.'],
'wiki_iran_war':['wikipedia','2026 Iran war','Wikipedia contributors',2026,WK('2026_Iran_war'),''],
'wiki_houthi':['wikipedia','Houthi-Saudi conflict','Wikipedia contributors',2026,WK('Houthi%E2%80%93Saudi_conflict'),''],
'wiki_yemen26':['wikipedia','2026 Yemen offensives','Wikipedia contributors',2026,WK('2026_Yemen_offensives'),''],
'wiki_lebanon':['wikipedia','2026 Lebanon war','Wikipedia contributors',2026,WK('2026_Lebanon_war'),''],
'wiki_afpak':['wikipedia','2026 Afghanistan-Pakistan war','Wikipedia contributors',2026,WK('2026_Afghanistan%E2%80%93Pakistan_war'),''],
'ukho_sudan':['government','Country policy and information note: security situation, Sudan, July 2026','UK Home Office',2026,'https://www.gov.uk/government/publications/sudan-country-policy-and-information-notes/country-policy-and-information-note-security-situation-sudan-july-2026-accessible',''],
'cfr_2027':['scholarly','Conflicts to Watch in 2027 (Preventive Priorities Survey)','Center for Preventive Action, Council on Foreign Relations',2026,'https://www.cfr.org/reports/conflicts-to-watch-in-2027',''],
'cia_sunset':['government','Spotlighting The World Factbook as We Bid a Fond Farewell','Central Intelligence Agency',2026,'https://www.cia.gov/stories/story/spotlighting-the-world-factbook-as-we-bid-a-fond-farewell/','The Factbook closed on 4 February 2026, so country figures come from the public-domain archive.'],
'natural_earth':['scholarly','Natural Earth 1:10m and 1:50m vector data (admin, railroads, ports, rivers, populated places)','Natural Earth, public domain; supported by the North American Cartographic Information Society',None,'https://github.com/nvkelso/natural-earth-vector','Boundaries show de facto control as Natural Earth draws it and imply no view on sovereignty. Public domain. Retrieved 2026-12-27.'],
'nasa':['government','Blue Marble and topography imagery (terrain classes sampled from the copies in the three-globe npm package)','NASA, redistributed by three-globe',None,'https://github.com/vasturiano/three-globe',''],
'hoi4_wiki':['wikipedia','Hearts of Iron IV','Wikipedia contributors',2026,WK('Hearts_of_Iron_IV'),'Mechanical blueprint, together with the beginner guide in the supplied context document.'],
'tuning':['game_mechanic','Gameplay tuning constant','A Brave New World (js/data/tuning.js)',2026,'','Not a real-world claim.'],
'UNVERIFIED':['game_mechanic','UNVERIFIED - NEEDS CITATION','',None,'','No government, scholarly or Wikipedia source was confirmed for this value.'],
}
C={}
WIKIREG={'CHN','VNM','LAO','CUB','PRK'}
nof=[]
for t in tags+['YHO','RSF']:
    F={};cod=[]
    def put(k,v,ref,asOf='',unit=''):
        if v is None: return
        F[k]={'v':v,'ref':ref}
        if asOf: F[k]['asOf']=str(asOf)
        if unit: F[k]['unit']=unit
    x=find(t) if t not in('YHO','RSF') else None
    name=NAMES[t]
    if x:
        path,d=x; ref='fb_'+t
        R[ref]=['government','The World Factbook: '+name,'Central Intelligence Agency',2026,'https://github.com/factbook/factbook.json/blob/master/'+path,'Archived public-domain copy. The CIA stopped publishing the Factbook on 4 February 2026.']
        g=lambda *k:(dig(d,*k,'text'))
        s=g('People and Society','Population','total'); put('population',num(s),ref,yr(s))
        s=latest(dig(d,'Economy','Real GDP (purchasing power parity)')); put('gdpPPP',(num(s) or 0)/1e9 or None,ref,yr(s),'US$ bn')
        s=latest(dig(d,'Military and Security','Military expenditures')); put('milexPct',num(s),ref,yr(s),'% GDP')
        s=g('Energy','Petroleum','total petroleum production'); put('oil',num(s),ref,yr(s),'bbl/day')
        s=g('Energy','Petroleum','refined petroleum consumption'); put('oilUse',num(s),ref,yr(s),'bbl/day')
        s=g('Energy','Coal','production'); put('coal',(num(s) or 0)/1e6 if s else None,ref,yr(s),'Mt')
        s=g('Energy','Natural gas','production'); put('gas',(num(s) or 0)/1e9 if s else None,ref,yr(s),'bcm')
        mix={}
        for k,q in (dig(d,'Energy','Electricity generation sources') or {}).items():
            if isinstance(q,dict) and q.get('text'): mix[k]=num(q['text']);ms=q['text']
        if mix:
            put('mix',{'fossil':mix.get('fossil fuels',0),'nuclear':mix.get('nuclear',0),'renew':round(sum(v or 0 for k,v in mix.items() if k not in('fossil fuels','nuclear')),1)},ref,yr(ms),'% of capacity')
        ev=[g('Government','Executive branch','expected date of next election'),g('Government','Legislative branch','expected date of next election')]
        for lk in ('Legislative branch - lower chamber',): ev.append(g('Government',lk,'expected date of next election'))
        ev=[re.sub('<.*?>','',html.unescape(q)) for q in ev if q]
        if ev: put('election',' / '.join(ev)[:120],ref)
        s=g('Government','Government type'); put('government',re.sub('<.*?>','',html.unescape(s)).split(';')[0][:80] if s else None,ref)
        s=g('Government','Capital','name'); put('capital',re.sub('<.*?>','',html.unescape(s)).split(';')[0].split('(')[0].strip()[:60] if s else None,ref)
        bg=re.sub(r'<.*?>','',html.unescape(g('Introduction','Background') or '')); sent=re.split(r'(?<=[.])\s+(?=[A-Z])',bg.strip())
        txt=''
        for q in sent:
            if len(txt)+len(q)>430: break
            txt+=(' ' if txt else '')+q
        if txt: cod.append({'t':txt.replace('—',', ').replace('–','-').replace(' -- ',', '),'ref':ref})
    else: nof.append(t)
    if t in lead: put('leader',lead[t][1],'wiki_leaders','2026-12');put('leaderTitle',lead[t][0],'wiki_leaders','2026-12')
    if t in milex: put('milex',milex[t],'sipri_milex',2025,'US$ bn')
    elif 'milexPct' in F and 'gdpPPP' in F: pass
    if t in wh: put('warheads',wh[t][0],'sipri_nuclear','2026-01');put('warheadsDeployed',wh[t][1],'sipri_nuclear','2026-01')
    if t in pers: put('active',pers[t][0],'wiki_personnel');put('reserve',pers[t][1],'wiki_personnel');put('para',pers[t][2],'wiki_personnel')
    if t in eq: put('equip',eq[t],'wiki_equipment',2020)
    for dd,k,rf,y,u in((steel,'steel','wiki_steel',2025,'Mt'),(alu,'aluminium','wiki_alu',2024,'kt'),(tung,'tungsten','usgs_tungsten',2025,'t'),(ree,'rareEarths','usgs_rare',2025,'t REO'),(chrom,'chromium','usgs_chromium',2025,'kt')):
        if t in dd: put(k,dd[t],rf,y,u)
    if t in rub: put('rubber',rub[t],'UNVERIFIED',2023,'kt')
    if t in owid and owid[t]: put('twh',round(float(owid[t]['electricity_generation']),2),'owid_energy',owid[t]['year'],'TWh')
    v=vd.get(VM.get(t,t))
    if v and v['v2x_regime']!='': put('regime',int(float(v['v2x_regime'])),'vdem',2025);put('libdem',round(float(v['v2x_libdem']),3) if v['v2x_libdem'] else None,'vdem',2025)
    C[t]={'name':name,'f':F,'codex':cod}
C['YHO']['host']='YEM';C['RSF']['host']='SDN'
def note(t,txt,ref): C[t]['codex'].append({'t':txt,'ref':ref})
if 'population' in C['PSE']['f']:
    gz=json.load(open(D+'/fb/middle-east/gz.json')); q=num(dig(gz,'People and Society','Population','total','text')); C['PSE']['f']['population']['v']+=q or 0; C['PSE']['codex'].append({'t':'Population adds the separate Factbook entries for the West Bank and the Gaza Strip. Areas of Israeli control inside both are not drawn on the map.','ref':'fb_PSE'})
note('RUS','At war with Ukraine since the 2022 full-scale invasion. Russia held about 19 percent of Ukraine in late December 2026, and a short holiday truce had just lapsed as the scenario opens.','wiki_ukr_occ')
note('UKR','Fights on with roughly 19 percent of its territory occupied, including Crimea and almost all of Luhansk. The CFR survey ranks a failure to end this war among the top risks for 2027.','wiki_ukr_occ')
note('IRN','At war with the United States and Israel since 28 February 2026. A June memorandum collapsed on 8 July, fighting resumed, and the Strait of Hormuz stayed heavily restricted in December.','wiki_iran_war')
note('USA','Leads the campaign and naval blockade against Iran while NATO as an alliance is not a belligerent.','wiki_iran_war')
note('ISR','At war with Iran, and holding a belt of southern Lebanon under a temporary ceasefire with Hezbollah.','wiki_lebanon')
for t in('SAU','ARE','KWT','BHR'): note(t,'Listed as a belligerent against Iran after Iranian strikes on its territory in 2026.','wiki_iran_war')
note('LBN','Israel occupies parts of the south under a temporary ceasefire dating from April 2026.','wiki_lebanon')
note('SDN','Civil war since April 2023. The army holds the north, east, centre and Khartoum.','ukho_sudan')
note('RSF','Controls nearly all of Darfur and much of West Kordofan. Governs through a parallel administration.','ukho_sudan')
note('YHO','Holds Sanaa and most of the northern highlands. Fighting with Saudi-backed government forces escalated through 2026.','wiki_yemen26')
note('YEM','The internationally recognised government holds the former south, Marib and parts of the north.','wiki_houthi')
note('PAK','In open conflict with Afghanistan since February 2026, with new air strikes in late December.','wiki_afpak')
note('AFG','In open conflict with Pakistan since February 2026; holiday truces did not end it.','wiki_afpak')
note('CHN','CFR experts rate a severe cross-strait crisis as moderately likely and high impact for 2027.','cfr_2027')
note('TWN','CFR experts rate a severe cross-strait crisis as moderately likely and high impact for 2027.','cfr_2027')
note('IND','CFR experts see a moderate chance of renewed fighting with Pakistan over Kashmir in 2027.','cfr_2027')
note('CUB','CFR experts flag government collapse under United States pressure as a top-tier risk for 2027.','cfr_2027')
note('ETH','CFR experts flag a possible war with Eritrea over Red Sea access in 2027.','cfr_2027')
note('SAU','Signed a Strategic Mutual Defence Agreement with Pakistan in 2025.','wiki_alliances')
note('ARM','Froze its CSTO participation in 2024 and lost its vote there in November 2026.','wiki_csto')
refs={k:dict(zip(['sourceType','title','author','year','url','note'],v)) for k,v in R.items()}
unv=[(t,'milex') for t in C if 'milex' not in C[t]['f'] and 'milexPct' not in C[t]['f']]
for t,k in unv: C[t].setdefault('gaps',[]).append(k)
for t in C:
    for k in('leader','population','gdpPPP','active','regime','twh'):
        if k not in C[t]['f']: C[t].setdefault('gaps',[]).append(k)
json.dump({'meta':{'compiled':'2026-12-27','bookmark':'2027-01-01','note':'Every field points to a citation in refs. Fields listed in gaps had no confirmed source; the game fills them with tuning values and flags them UNVERIFIED.'},'refs':refs,'countries':C},open(OUT+'/sources.json','w'),ensure_ascii=False,separators=(',',':'))
print('countries',len(C),'no factbook',nof); print('gaps',{t:C[t]['gaps'] for t in C if 'gaps' in C[t]})
print(json.dumps(C['UKR'],ensure_ascii=False)[:1500])
# ---- scenario
ix={}
for p in prov: ix.setdefault((p['c'],p['n']),p['i'])
RU=[('UKR',n) for n in('Luhansk','Lysychansk','Donetsk','Mariupol','Kherson southeast','Melitopol','Sevastopol','Kerch')]
stid={ (s['c'],s['n']):i for i,s in enumerate(states)}
rs=[p['i'] for p in prov if p['c']=='SDN' and ('Darfur' in states[p['s']]['n'] or p['n'] in('Muglad','En Nuhud','Northern northwest'))]
ho=[p['i'] for p in prov if p['c']=='YEM' and (states[p['s']]['n'] in('Sanaa','Dhamar','Hajjah','Hodeidah') or p['n'] in('Al Jawf west','Rida'))]
NATO='ALB BEL BGR CAN HRV CZE DNK EST FIN FRA DEU GRC HUN ISL ITA LVA LTU LUX MNE NLD MKD NOR POL PRT ROU SVK SVN ESP SWE TUR GBR USA'.split()
scen={'date':'2027-01-01',
'control':[{'by':'RUS','provs':[ix[k] for k in RU],'ref':'wiki_ukr_occ'},{'by':'ISR','provs':[ix[('LBN','Nabatiye et Tahta')]],'ref':'wiki_lebanon'}],
'split':[{'tag':'RSF','from':'SDN','provs':rs,'ref':'ukho_sudan'},{'tag':'YHO','from':'YEM','provs':ho,'ref':'wiki_houthi'}],
'factions':[{'id':'nato','name':'NATO','leader':'USA','members':NATO,'ref':'wiki_alliances','ideology':'dem'},
{'id':'csto','name':'CSTO','leader':'RUS','members':['RUS','BLR','KAZ','KGZ','TJK'],'ref':'wiki_csto','ideology':'auth'},
{'id':'gcc','name':'Peninsula Shield','leader':'SAU','members':['SAU','ARE','KWT','BHR','QAT','OMN'],'ref':'wiki_alliances','ideology':'nat'},
{'id':'aes','name':'Alliance of Sahel States','leader':'MLI','members':['MLI','BFA','NER'],'ref':'wiki_alliances','ideology':'nat'}],
'treaties':[['USA','JPN',1951],['USA','PHL',1951],['USA','AUS',1951],['AUS','NZL',1951],['USA','KOR',1953],['CHN','PRK',1961],['RUS','PRK',2024],['SAU','PAK',2025],['TUR','PAK',2026],['TUR','SAU',2026],['TUR','AZE',2010],['AUS','PNG',2025],['AUS','FJI',2026],['USA','FSM',1994]],
'treatyRef':'wiki_alliances',
'wars':[{'name':'Russo-Ukrainian War','a':['RUS'],'d':['UKR'],'since':'2022-02-24','ref':'wiki_ukr_occ'},
{'name':'2026 Iran War','a':['USA','ISR','SAU','ARE','KWT','BHR'],'d':['IRN'],'since':'2026-02-28','ref':'wiki_iran_war'},
{'name':'Yemeni Civil War','a':['YHO'],'d':['YEM','SAU'],'since':'2014-09-21','ref':'wiki_yemen26'},
{'name':'Sudanese Civil War','a':['RSF'],'d':['SDN'],'since':'2023-04-15','ref':'ukho_sudan'},
{'name':'Afghanistan-Pakistan War','a':['PAK'],'d':['AFG'],'since':'2026-02-21','ref':'wiki_afpak'}],
'internal':{'MMR':3,'SOM':3,'COD':3,'MLI':3,'BFA':3,'NER':2,'NGA':2,'ETH':2,'CMR':1,'CAF':1,'HTI':2,'COL':1,'ECU':1,'MEX':2,'SYR':2,'PAK':1,'MOZ':1,'SSD':2,'IRQ':1,'LBY':2,'TCD':1},'internalRef':'wiki_conflicts',
'flashpoints':[{'a':'CHN','d':'TWN','w':3,'n':'Taiwan Strait'},{'a':'RUS','d':'EST','w':1,'n':'Russia and NATO'},{'a':'PRK','d':'KOR','w':1.5,'n':'Korean Peninsula'},{'a':'IND','d':'PAK','w':2,'n':'Kashmir'},{'a':'ETH','d':'ERI','w':2,'n':'Red Sea access'},{'a':'ISR','d':'SYR','w':1,'n':'Syria'},{'a':'CHN','d':'PHL','w':1.2,'n':'South China Sea'},{'a':'RWA','d':'COD','w':1.5,'n':'Eastern Congo'}],'flashRef':'cfr_2027',
'hormuz':'restricted'}
json.dump(scen,open(OUT+'/scenario.json','w'),ensure_ascii=False,separators=(',',':'))
print('RSF',len(rs),'Houthi',len(ho))
