// Technologies, laws, advisors, doctrines, special projects, MIOs, decisions, events. All game_mechanic values.
export const MOD = { // key: [label, kind] kind p = percent, n = number, s = percent points added
  pp: ['Political power gain', 'p'], ppd: ['Daily political power', 'n'], stab: ['Stability', 's'], ws: ['War support', 's'], out: ['Factory output', 'p'], dout: ['Dockyard output', 'p'],
  con: ['Construction speed', 'p'], cg: ['Consumer goods', 's'], rec: ['Recruitable population', 's'], res: ['Research speed', 'p'], cap: ['Production efficiency cap', 's'], gain: ['Efficiency growth', 'p'], keep: ['Efficiency retention', 's'],
  rgain: ['Resource extraction', 'p'], pow: ['Power generation', 'p'], use: ['Power demand', 'p'], fuel: ['Fuel gain', 'p'], atk: ['Division attack', 'p'], def: ['Division defence', 'p'], brk: ['Breakthrough', 'p'], org: ['Organisation', 'p'], orgr: ['Organisation recovery', 'p'],
  spd: ['Division speed', 'p'], sup: ['Supply consumption', 'p'], ent: ['Max entrenchment', 'n'], plan: ['Max planning bonus', 's'], plans: ['Planning speed', 'p'], air: ['Air attack', 'p'], aird: ['Air defence of wings', 'p'], cas: ['Ground support', 'p'], airr: ['Air range', 'p'],
  nav: ['Naval attack', 'p'], navd: ['Naval defence', 'p'], subk: ['Submarine attack', 'p'], cnv: ['Convoy protection', 'p'], inv: ['Naval invasion preparation', 'p'], xa: ['Daily army XP', 'n'], xn: ['Daily navy XP', 'n'], xr: ['Daily air XP', 'n'], cp: ['Command power gain', 'p'], cpc: ['Command power cap', 'n'],
  jus: ['War goal justification time', 'p'], ten: ['Tension caused', 'p'], int: ['Intelligence network growth', 'p'], enc: ['Encryption', 'p'], dec: ['Decryption', 'p'], ctr: ['Counter-intelligence', 'p'], resi: ['Resistance target', 's'], cmp: ['Compliance gain', 'p'],
  aa: ['State air defence', 'p'], msl: ['Missile interception', 's'], nuk: ['Warhead production', 'p'], trn: ['Training time', 'p'], ex: ['Resources to market', 's'], drift: ['Regime stability', 'p'], mpw: ['Casualty recovery', 'p'], init: ['Faction initiative', 'p'], proj: ['Special project speed', 'p'], slot: ['Building slots', 'p'], aid: ['Daily fuel', 'n'], aidr: ['Resource needs met by partners', 's'], sab: ['Building damage per day', 'n'], pl: ['Political power per day lost', 'n'],
};
export const TCAT = { inf: 'Infantry, drones and EW', sup: 'Support', arm: 'Armour', art: 'Artillery and missiles', nav: 'Naval', air: 'Air', ele: 'Electronics and cyber', ind: 'Industry', eng: 'Energy' };
// id|category|name|year|base days|requires|effects|column|row
const TX = `inf1|inf|Infantry kit I|2020|100|||0|0
inf2|inf|Infantry kit II|2027|150|inf1|eq:inf:2|0|1
inf3|inf|Networked infantry kit|2030|190|inf2|eq:inf:3|0|2
mtnt|inf|Mountain and arctic warfare|2024|110|inf1|bat:mtn;def:.02|1|1
mart|inf|Littoral regiments|2025|130|inf1|bat:mar;inv:.1|2|1
abnt|inf|Air assault forces|2025|130|inf1|bat:abn|3|1
dro1|inf|FPV drones|2023|100||bat:drn|4|0
dro2|inf|Fibre-guided drones|2027|140|dro1|eq:drone:2;atk:.02|4|1
dro3|inf|Autonomous swarms|2030|200|dro2|eq:drone:3;atk:.04|4|2
ew1|inf|Battlefield EW|2022|110||sup:ews|5|0
ew2|inf|Cognitive EW|2029|170|ew1|eq:ew:2;dec:.1;def:.03|5|1
eng1|sup|Combat engineers|2015|80||sup:eng|0|0
eng2|sup|Breaching robotics|2028|140|eng1|ent:3;brk:.04|0|1
rec1|sup|Drone reconnaissance|2020|90||sup:rec|1|0
rec2|sup|Persistent surveillance|2028|140|rec1|plans:.15;orgr:.04|1|1
log1|sup|Logistics companies|2015|90||sup:log|2|0
log2|sup|Predictive logistics|2028|150|log1|sup:-.1|2|1
hos1|sup|Field hospitals|2015|90||sup:hos|3|0
hos2|sup|Forward surgical teams|2028|140|hos1|mpw:.15|3|1
mnt1|sup|Maintenance companies|2015|90||sup:mnt|4|0
mnt2|sup|Additive repair|2029|150|mnt1|orgr:.05;out:.02|4|1
cuas|sup|Counter-drone companies|2026|140||supc:cua;def:.02|5|0
mp1|sup|Military police|2015|70||sup:mip|6|0
mp2|sup|Civil affairs teams|2028|130|mp1|resi:-.05;cmp:.1|6|1
apc1|arm|IFV I|2010|100||bat:mech|0|0
apc2|arm|IFV II|2026|150|apc1|eq:apc:2|0|1
apc3|arm|Optionally crewed IFV|2031|200|apc2|eq:apc:3|0|2
mbt1|arm|Third-generation MBT|2005|100||bat:arm|1|0
mbt2|arm|MBT upgrade package|2025|160|mbt1|eq:mbt:2|1|1
mbt3|arm|Next-generation MBT|2031|230|mbt2|eq:mbt:3|1|2
lt1|arm|Light armour I|2012|90||bat:lar|2|0
lt2|arm|Light armour II|2028|150|lt1|eq:lt:2|2|1
aps1|arm|Active protection|2026|150|mbt1|mod:arm:aps;def:.02|3|1
hyb1|arm|Hybrid vehicle drive|2029|160|apc2|mod:eng:hyb;fuel:.05|3|2
art1|art|Towed howitzers|2000|80||bat:art|0|0
art2|art|Digital fire control|2028|140|art1|eq:art:2|0|1
spg1|art|Self-propelled howitzers|2010|100||bat:spg|1|0
spg2|art|Autoloading howitzers|2027|150|spg1|eq:spg:2|1|1
mlr1|art|Rocket artillery|2010|100||bat:mlrs|2|0
mlr2|art|Precision rockets|2026|160|mlr1|eq:mlrs:2|2|1
mlr3|art|Deep-strike rockets|2030|200|mlr2|eq:mlrs:3|2|2
at1|art|Anti-tank missiles|2010|90||bat:at|3|0
at2|art|Top-attack missiles|2026|140|at1|eq:atgm:2|3|1
sam1|art|Air defence systems|2010|100||bat:sam;sup:aac|4|0
sam2|art|Layered air defence|2027|160|sam1|eq:sam:2;aa:.1|4|1
sam3|art|Directed-energy defence|2032|230|sam2|eq:sam:3;msl:.1|4|2
msl1|art|Cruise and short-range missiles|2015|130||bld:msl;mslr:1000|5|0
msl2|art|Medium-range missiles|2027|180|msl1|mslr:2500|5|1
msl3|art|Intermediate-range missiles|2031|240|msl2|mslr:5500|5|2
nav1|nav|Modern surface combatants|2010|110|||0|0
nav2|nav|Integrated fire control|2027|170|nav1|nav:.08|0|1
nav3|nav|Distributed lethality|2031|210|nav2|nav:.1;navd:.05|0|2
sub1|nav|Quiet submarines|2010|110||subk:.05|1|0
sub2|nav|Air-independent propulsion|2027|170|sub1|subk:.12|1|1
asw1|nav|Networked anti-submarine warfare|2027|160|nav1|cnv:.15|2|1
carr|nav|Carrier strike groups|2015|180|nav1|ship:cv|3|1
amph|nav|Amphibious lift|2020|130|nav1|inv:.15;ship:lha|4|1
nav_usv|nav|Uncrewed surface vessels|2027|150|nav1|ship:usv|5|1
mine|nav|Smart mines|2026|130||navd:.05|5|0
ftr1|air|Fourth-generation fighters|2000|90|||0|0
ftr2|air|Fifth-generation fighters|2020|210|ftr1|eq:ftr:2|0|1
ftr3|air|Sixth-generation fighters|2033|300|ftr2|eq:ftr:3|0|2
cas1|air|Strike aircraft|2000|90|||1|0
cas2|air|Networked strike|2026|160|cas1|eq:cas:2|1|1
uca1|air|Uncrewed combat aircraft|2018|110||air:.02|2|0
uca2|air|Loyal wingmen|2029|190|uca1|eq:ucav:2|2|1
bmb1|air|Strategic bombers|1990|180|cas1|wing:bmb|3|1
bmb2|air|Stealth bombers|2027|260|bmb1|eq:bmb:2|3|2
mpa1|air|Maritime strike|2000|90||wing:mpa|4|0
mpa2|air|Long-range anti-ship strike|2028|160|mpa1|eq:mpa:2|4|1
aar1|air|Aerial refuelling|2015|130|ftr1|airr:.1;mod:fue:aar|5|1
aew1|air|Airborne early warning|2020|140|ftr1|air:.06|5|0
rad1|ele|Radar networks|2010|90||bld:radar|0|0
rad2|ele|AESA radar|2022|140|rad1|mod:rad:aesa;air:.04|0|1
com1|ele|Data centres|2020|110||res:.04|1|0
com2|ele|Applied machine learning|2026|170|com1|res:.06|1|1
com3|ele|Decision support AI|2029|210|com2|res:.06;plans:.2|1|2
cyb1|ele|Cyber command|2018|110||dec:.1;enc:.1|2|0
cyb2|ele|Offensive cyber tools|2026|160|cyb1|dec:.15;int:.1|2|1
cyb3|ele|Zero-trust networks|2028|160|cyb1|enc:.25;ctr:.15|3|1
sat1|ele|Satellite navigation and ISR|2015|130||int:.05;atk:.02|4|0
sat2|ele|Proliferated satellite constellations|2028|200|sat1|atk:.03;plans:.1|4|1
too1|ind|Industrial automation|2018|110||cap:.05|0|0
too2|ind|Smart factories|2026|160|too1|cap:.1;gain:.1|0|1
too3|ind|Lights-out manufacturing|2030|210|too2|cap:.1;out:.05|0|2
dis1|ind|Distributed production|2027|150|too1|keep:.1;out:.05|1|1
con1|ind|Modular construction|2020|110||con:.1|2|0
con2|ind|Robotic construction|2028|160|con1|con:.1|2|1
exc1|ind|Deep extraction|2020|110||rgain:.1|3|0
exc2|ind|Mineral recycling|2027|150|exc1|rgain:.1|3|1
exc3|ind|Automated mining|2031|190|exc2|rgain:.1|3|2
ref1|ind|Synthetic polymers|2015|120||bld:ref|4|0
ref2|ind|Advanced refining|2027|160|ref1|fuel:.15|4|1
yrd1|ind|Digital shipyards|2025|150|con1|dout:.1|5|1
slt1|ind|Industrial zoning|2027|150|con1|slot:.2|5|2
grd1|eng|Grid modernisation|2020|110||pow:.06|0|0
grd2|eng|Smart grid|2027|150|grd1|pow:.08;use:-.03|0|1
fos1|eng|Combined-cycle gas|2010|90||bld:fos|1|0
fos2|eng|Carbon capture|2030|170|fos1|pow:.05;stab:.02|1|1
ren1|eng|Utility-scale renewables|2015|100||bld:ren|2|0
ren2|eng|Grid storage|2027|160|ren1|pow:.1|2|1
nuc1|eng|Reactor engineering|2010|160||bld:nuc|3|0
nuc2|eng|Reactor life extension|2027|160|nuc1|pow:.06|3|1
eff1|eng|Industrial efficiency|2026|140|grd1|use:-.08|4|1`;
export const TECH = {};
for (const l of TX.split('\n')) { const [id, c, n, y, d, q, fx, x, yy] = l.split('|'); const e = { mods: {}, un: [] }; for (const f of fx.split(';').filter(Boolean)) { const [k, a, b] = f.split(':'); if (b !== undefined || ['bat', 'sup', 'supc', 'bld', 'ship', 'wing', 'mslr'].includes(k) && isNaN(+a) || k === 'mslr') e.un.push([k, a, b]); else e.mods[k] = +a; } TECH[id] = { id, c, n, y: +y, d: +d, q: q ? q.split(',') : [], ...e, x: +x, r: +yy }; }

export const LAWS = {
  cons: { n: 'Conscription law', o: [
    { id: 'dis', n: 'Minimal Force', m: { rec: .003 }, c: 150 }, { id: 'vol', n: 'All-Volunteer Force', m: { rec: .01 }, c: 150 }, { id: 'lim', n: 'Selective Service', m: { rec: .02 }, c: 150 },
    { id: 'ext', n: 'Extended Conscription', m: { rec: .04, stab: -.02 }, c: 150, ws: .3 }, { id: 'srv', n: 'Service by Requirement', m: { rec: .07, out: -.05, con: -.05, trn: .1, stab: -.04 }, c: 150, ws: .45, war: 1 },
    { id: 'all', n: 'General Mobilisation', m: { rec: .12, out: -.12, con: -.15, trn: .25, stab: -.07 }, c: 200, ws: .6, war: 1 }, { id: 'scr', n: 'Total Call-Up', m: { rec: .18, out: -.25, con: -.3, trn: .5, stab: -.12 }, c: 300, ws: .7, war: 1 }] },
  econ: { n: 'Economy law', o: [
    { id: 'civ', n: 'Civilian Economy', m: { cg: .32, con: -.1, fuel: -.1 }, c: 150 }, { id: 'ear', n: 'Rearmament Programme', m: { cg: .27 }, c: 150, ws: .15 }, { id: 'par', n: 'Partial Mobilisation', m: { cg: .22, out: .05, con: .05 }, c: 150, ws: .35 },
    { id: 'war', n: 'War Economy', m: { cg: .17, out: .1, con: .1, fuel: .1 }, c: 150, ws: .5, war: 1 }, { id: 'tot', n: 'Total Mobilisation', m: { cg: .1, out: .15, con: .1, rec: -.03, fuel: .2, stab: -.05 }, c: 250, ws: .75, war: 1 }] },
  trade: { n: 'Trade law', o: [
    { id: 'fre', n: 'Open Markets', m: { ex: .8, con: .1, res: .1, out: .1, enc: -.1 }, c: 150 }, { id: 'exp', n: 'Export Focus', m: { ex: .5, con: .06, res: .05, out: .06 }, c: 150 },
    { id: 'lim', n: 'Managed Trade', m: { ex: .25, con: .02, res: .01, out: .02 }, c: 150 }, { id: 'clo', n: 'Closed Economy', m: { ex: 0, enc: .1 }, c: 150 }] },
  occ: { n: 'Occupation law', o: [
    { id: 'loc', n: 'Local Autonomy', m: { cmp: .3 }, c: 50, y: .4, rs: -.1 }, { id: 'civ', n: 'Civilian Oversight', m: {}, c: 50, y: .6, rs: 0 }, { id: 'mil', n: 'Military Governor', m: { cmp: -.3 }, c: 50, y: .75, rs: .12 }, { id: 'har', n: 'Resource Requisition', m: { cmp: -.7, ten: .1 }, c: 50, y: .95, rs: .3 }] },
};
export const ADV = { // political slot x3, theorist, chiefs, high command x3. Roles only: no real people are named.
  pol: { n: 'Political advisers', max: 3, o: { ind: ['Industrial strategist', 150, { con: .1 }], def: ['Defence production tsar', 150, { out: .08 }], eco: ['Market technocrat', 150, { cg: -.03, rgain: .05 }], dip: ['Coalition diplomat', 100, { ten: -.15, init: .15 }], stb: ['Consensus builder', 150, { stab: .1 }], hwk: ['National security hawk', 150, { ws: .1, jus: -.15 }], pwr: ['Party organiser', 150, { pp: .15 }], ene: ['Energy security adviser', 150, { pow: .1, fuel: .1 }], sec: ['Intelligence coordinator', 150, { ctr: .2, int: .15 }] } },
  the: { n: 'Theorist', max: 1, o: { arm: ['Manoeuvre theorist', 150, { xa: .07 }], nvl: ['Sea-control theorist', 150, { xn: .07 }], aer: ['Air-power theorist', 150, { xr: .07 }], phy: ['Strategic weapons physicist', 200, { nuk: .2, proj: .15 }] } },
  chf: { n: 'Service chiefs', max: 3, o: { ca1: ['Chief of Army, offence', 100, { atk: .06, xa: .05 }, 'a'], ca2: ['Chief of Army, defence', 100, { def: .08, xa: .05 }, 'a'], cn1: ['Chief of Navy, blue water', 100, { nav: .08, xn: .05 }, 'n'], cn2: ['Chief of Navy, convoy defence', 100, { cnv: .15, xn: .05 }, 'n'], cf1: ['Chief of Air Force, superiority', 100, { air: .08, xr: .05 }, 'f'], cf2: ['Chief of Air Force, ground support', 100, { cas: .1, xr: .05 }, 'f'] } },
  hic: { n: 'High command', max: 3, o: { log: ['Logistics director', 100, { sup: -.1 }], arm: ['Armour inspector', 100, { brk: .1 }], ifn: ['Infantry inspector', 100, { def: .05, atk: .03 }], pln: ['Operations planner', 100, { plans: .2, plan: .05 }], cp: ['Joint staff director', 100, { cp: .25, cpc: 20 }], amph: ['Amphibious planner', 100, { inv: .2 }] } },
};
export const DOCT = { // each step costs army, navy or air XP (100 base, per the context document)
  a: { n: 'Land doctrine', paths: { mw: { n: 'Manoeuvre Warfare', d: 'Fast armoured thrusts and deep encirclement.', s: [['Combined arms teams', { brk: .08, spd: .05 }], ['Mission command', { plans: .2, org: .05 }], ['Deep penetration', { brk: .1, spd: .08 }], ['Exploitation', { atk: .08, orgr: .08 }], ['Operational tempo', { atk: .07, plan: .1 }]] },
    sf: { n: 'Precision Firepower', d: 'Artillery, rockets and drones do the killing.', s: [['Integrated fires', { atk: .06 }], ['Sensor-to-shooter links', { atk: .06, cas: .08 }], ['Distributed batteries', { def: .06, atk: .04 }], ['Air-land integration', { cas: .15, orgr: .05 }], ['Fire dominance', { atk: .1 }]] },
    gb: { n: 'Prepared Battle', d: 'Dig in, plan, and strike on schedule.', s: [['Layered defence', { ent: 5, def: .05 }], ['Staff planning', { plan: .15, plans: .1 }], ['Obstacle belts', { def: .08, ent: 5 }], ['Set-piece assault', { plan: .15, atk: .04 }], ['Methodical advance', { org: .08, atk: .06 }]] },
    ma: { n: 'Mass and Attrition', d: 'Numbers, reserves and low supply use.', s: [['Rolling mobilisation', { rec: .01, trn: -.1 }], ['Echeloned reserves', { orgr: .12, sup: -.08 }], ['Infiltration tactics', { atk: .05, def: .05 }], ['Drone saturation', { atk: .07 }], ['People in arms', { rec: .02, org: .06 }]] } } },
  n: { n: 'Naval doctrine', paths: { fb: { n: 'Carrier Strike', d: 'Decide battles with aircraft.', s: [['Carrier air plans', { nav: .06 }], ['Layered screens', { navd: .08 }], ['Long-range strike', { nav: .1 }], ['Fleet network', { nav: .08, navd: .05 }]] }, ti: { n: 'Sea Denial', d: 'Submarines, mines and missiles.', s: [['Undersea ambush', { subk: .12 }], ['Wolfpack data links', { subk: .12 }], ['Missile saturation', { nav: .08 }], ['Archipelago defence', { navd: .1, subk: .08 }]] }, be: { n: 'Sea Lines of Communication', d: 'Escorts and amphibious reach.', s: [['Escort groups', { cnv: .15 }], ['Hunter-killer groups', { cnv: .15, nav: .04 }], ['Expeditionary logistics', { inv: .2 }], ['Forward basing', { navd: .06, inv: .1 }]] } } },
  f: { n: 'Air doctrine', paths: { sd: { n: 'Strategic Strike', d: 'Reach factories, grids and depots.', s: [['Target systems analysis', { airr: .05 }], ['Stand-off strike', { cas: .05, air: .04 }], ['Suppression of defences', { aird: .08 }], ['Global reach', { airr: .1, air: .06 }]] }, bs: { n: 'Battlefield Support', d: 'Aircraft as flying artillery.', s: [['Forward controllers', { cas: .1 }], ['Dispersed bases', { aird: .06 }], ['On-call strikes', { cas: .12 }], ['Joint air tasking', { cas: .08, air: .05 }]] }, oi: { n: 'Air Dominance', d: 'Win the sky first.', s: [['Fighter weapons school', { air: .08 }], ['Beyond-visual-range tactics', { air: .08 }], ['Integrated air defence', { aa: .15, aird: .05 }], ['Crewed and uncrewed teaming', { air: .1 }]] } } },
};
export const OFFICER = { // officer corps spirits: one of each group, bought with branch XP
  acad: { n: 'Academy', b: 'a', o: { wc: ['Written exams', { plans: .1 }], fld: ['Field exercises', { xa: .05 }], jnt: ['Joint schools', { cp: .1 }] } }, army: { n: 'Army spirit', b: 'a', o: { ini: ['Initiative', { spd: .05, orgr: .05 }], stw: ['Steadfast', { def: .05 }], bld: ['Bold action', { atk: .05 }] } },
  navy: { n: 'Navy spirit', b: 'n', o: { hun: ['Hunters', { nav: .05 }], con: ['Convoy first', { cnv: .1 }], sil: ['Silent service', { subk: .08 }] } }, airs: { n: 'Air spirit', b: 'f', o: { ace: ['Ace culture', { air: .05 }], grd: ['Ground crews', { aird: .05 }], clo: ['Close cooperation', { cas: .08 }] } },
};
// Special projects. f = facility domain, days at scientist level 1
export const PROJ = {
  shield: { n: 'National missile shield', f: 'aero', d: 420, m: { msl: .35 }, q: 'sam2', t: 'Layered interceptors and sensors. Intercepts 35% more incoming missiles.' },
  hyper: { n: 'Hypersonic glide vehicle', f: 'aero', d: 360, m: { atk: .01 }, un: 'hyper', q: 'msl2', t: 'Missiles become twice as hard to intercept and hit harder.' },
  isr: { n: 'Space surveillance constellation', f: 'aero', d: 300, m: { int: .2, plans: .15, atk: .03 }, q: 'sat1', t: 'Reveals enemy divisions near your fronts.' },
  asat: { n: 'Counter-space programme', f: 'aero', d: 340, m: { enc: .2, dec: .1 }, q: 'sat2', t: 'Protects your satellites and threatens theirs.' },
  smr: { n: 'Small modular reactors', f: 'nuclear', d: 330, m: { pow: .15 }, q: 'nuc1', t: 'Compact reactors raise power generation 15%.' },
  weap: { n: 'Weapons-grade enrichment', f: 'nuclear', d: 520, un: 'nuke', q: 'nuc1', bad: 1, t: 'Allows warhead production from reactors. Raises world tension and draws sanctions.' },
  triad: { n: 'Warhead modernisation', f: 'nuclear', d: 380, m: { nuk: .5 }, q: 'nuc2', needNuke: 1, t: 'Faster warhead production for existing nuclear states.' },
  fus: { n: 'Fusion pilot plant', f: 'nuclear', d: 900, m: { pow: .35, stab: .03 }, q: 'nuc2', t: 'Late-game energy breakthrough.' },
  swarm: { n: 'Autonomous naval swarm', f: 'naval', d: 320, m: { nav: .08, navd: .06 }, q: 'nav_usv', t: 'Uncrewed escorts strengthen every task force.' },
  xlu: { n: 'Extra-large uncrewed submarine', f: 'naval', d: 380, m: { subk: .2 }, q: 'sub2', t: 'Long-endurance uncrewed submarines.' },
  gen6: { n: 'Sixth-generation air system', f: 'aero', d: 480, m: { air: .12, aird: .08 }, q: 'ftr2', t: 'Prototype family of crewed and uncrewed aircraft.' },
  laser: { n: 'Directed-energy weapons', f: 'land', d: 340, m: { def: .05, aa: .15 }, q: 'cuas', t: 'Cheap shots against drones and rockets.' },
  exo: { n: 'Robotic ground combat system', f: 'land', d: 360, m: { atk: .06, mpw: .15 }, q: 'dro2', t: 'Robotic assault vehicles reduce casualties.' },
  quant: { n: 'Quantum-safe cryptography', f: 'land', d: 300, m: { enc: .4 }, q: 'cyb3', t: 'Makes your ciphers far harder to break.' },
};
export const DOM = { aero: 'Aerospace', nuclear: 'Nuclear', naval: 'Naval', land: 'Land and electronic' };
// MIO names come from the SIPRI Top 100 (ref sipri_top100). The traits are game_mechanic.
export const MIOS = { USA: [['Lockheed Martin', 'air'], ['RTX', 'msl'], ['General Dynamics', 'land'], ['HII', 'nav']], CHN: [['AVIC', 'air'], ['NORINCO', 'land'], ['CSSC', 'nav'], ['CASC', 'msl']], RUS: [['Rostec', 'land'], ['United Shipbuilding Corp.', 'nav']], GBR: [['BAE Systems', 'land'], ['Babcock', 'nav'], ['Rolls-Royce', 'air']], FRA: [['Dassault Aviation', 'air'], ['Naval Group', 'nav'], ['Thales', 'msl']], DEU: [['Rheinmetall', 'land'], ['ThyssenKrupp', 'nav'], ['Diehl', 'msl']], ITA: [['Leonardo', 'air'], ['Fincantieri', 'nav']], IND: [['Hindustan Aeronautics', 'air'], ['Bharat Electronics', 'msl'], ['Mazagon Dock', 'nav']], JPN: [['Mitsubishi Heavy Industries', 'land'], ['Kawasaki Heavy Industries', 'air']], KOR: [['Hanwha', 'land'], ['LIG Nex1', 'msl'], ['Korea Aerospace Industries', 'air']], ISR: [['Israel Aerospace Industries', 'air'], ['Rafael', 'msl'], ['Elbit Systems', 'land']], TUR: [['Baykar', 'air'], ['Roketsan', 'msl'], ['Aselsan', 'land']], UKR: [['Ukrainian Defense Industry', 'land']], POL: [['PGZ', 'land']], SWE: [['Saab', 'air']], TWN: [['NCSIST', 'msl']], ARE: [['EDGE Group', 'msl']], NOR: [['Kongsberg', 'msl']], CZE: [['Czechoslovak Group', 'land']], ESP: [['Navantia', 'nav']], SGP: [['ST Engineering', 'land']], FIN: [['Patria', 'land']], CAN: [['CAE', 'air']] };
export const MIOK = { land: ['inf', 'drone', 'sup', 'ew', 'truck', 'apc', 'mbt', 'lt', 'art', 'spg', 'atgm', 'train'], msl: ['mlrs', 'sam', 'atgm', 'drone'], air: ['ftr', 'cas', 'ucav', 'bmb', 'mpa', 'trn'], nav: ['conv', 'corv', 'ff', 'dd', 'cg', 'lha', 'cv', 'ssk', 'ssn', 'usv'] };
export const MIOT = [['Lean lines', 'Production cost -6%', { cost: -.06 }], ['Skilled workforce', 'Efficiency growth +20%', { gain: .2 }], ['Quality control', 'Equipment quality +6%', { q: .06 }], ['Flexible tooling', 'Efficiency kept on switching +15 points', { keep: .15 }], ['Scale economies', 'Production cost -8%', { cost: -.08 }], ['Design bureau', 'Equipment quality +8%', { q: .08 }]];
// Generic national spirits used by focuses, scenario set-up and events
export const SPIRIT0 = {
  internal1: { n: 'Localised insurgency', m: { stab: -.05, resi: .05 } }, internal2: { n: 'Internal armed conflict', m: { stab: -.12, out: -.08, pp: -.1 } }, internal3: { n: 'Civil war conditions', m: { stab: -.2, out: -.18, con: -.15, pp: -.2 } },
};
// Decisions: id, name, group, cost, cooldown days, effects (see effects.js), condition key
export const DEC = [
  { id: 'prop', n: 'Information campaign', g: 'Home front', c: 50, cd: 120, e: { spirit: ['prop', 'Information campaign', { ws: .08 }, 120] }, t: 'War support rises for four months.' },
  { id: 'rally', n: 'National unity address', g: 'Home front', c: 50, cd: 150, e: { stab: .06 }, t: 'A one-off stability gain.' },
  { id: 'bonds', n: 'War bonds', g: 'Home front', c: 60, cd: 180, war: 1, e: { spirit: ['bonds', 'War bonds', { cg: -.05, out: .03 }, 180] }, t: 'Citizens fund the war effort.' },
  { id: 'media', n: 'Emergency media rules', g: 'Home front', c: 75, cd: 200, not: 'dem', e: { stab: .05, ws: .03, ideoSelf: .04 }, t: 'Tight control of information.' },
  { id: 'reform', n: 'Anti-corruption drive', g: 'Home front', c: 100, cd: 365, e: { spirit: ['reform', 'Anti-corruption drive', { out: .04, cg: -.02 }, 365] }, t: 'Output rises for a year.' },
  { id: 'elect', n: 'Call early elections', g: 'Regime', c: 75, cd: 365, only: 'dem', e: { election: 1, stab: -.03 }, t: 'Hold a vote now.' },
  { id: 'open', n: 'Political liberalisation', g: 'Regime', c: 75, cd: 90, not: 'dem', e: { ideo: ['dem', .06], stab: -.03 }, t: 'Democratic support +6%.' },
  { id: 'close', n: 'Centralise executive power', g: 'Regime', c: 75, cd: 90, not: 'auth', e: { ideo: ['auth', .06], stab: -.03 }, t: 'Authoritarian support +6%.' },
  { id: 'vang', n: 'Build a vanguard party', g: 'Regime', c: 75, cd: 90, not: 'van', e: { ideo: ['van', .06], stab: -.03 }, t: 'Vanguard support +6%.' },
  { id: 'multi', n: 'Declare strategic autonomy', g: 'Regime', c: 75, cd: 90, not: 'nat', e: { ideo: ['nat', .06], stab: -.03 }, t: 'Non-aligned support +6%.' },
  { id: 'refer', n: 'Hold a regime referendum', g: 'Regime', c: 100, cd: 200, cond: 'refer', e: { regime: 1 }, t: 'Needs a rival movement above 50% support.' },
  { id: 'steelp', n: 'Prospect for steel', g: 'Resources', c: 40, cd: 300, e: { resource: ['steel', 10] }, t: 'Adds 10 steel in your largest state.' },
  { id: 'aluP', n: 'Expand bauxite mining', g: 'Resources', c: 40, cd: 300, e: { resource: ['alu', 8] }, t: 'Adds 8 aluminium.' },
  { id: 'metP', n: 'Open a rare earth mine', g: 'Resources', c: 60, cd: 300, e: { resource: ['met', 6] }, t: 'Adds 6 tungsten and rare earths.' },
  { id: 'oilP', n: 'Offer drilling leases', g: 'Resources', c: 50, cd: 300, e: { resource: ['oil', 8] }, t: 'Adds 8 oil.' },
  { id: 'fuelR', n: 'Release strategic fuel reserve', g: 'Resources', c: 40, cd: 180, e: { fuel: 12000 }, t: 'Adds 12,000 fuel.' },
  { id: 'gridE', n: 'Emergency grid repairs', g: 'Resources', c: 40, cd: 120, e: { spirit: ['grid', 'Emergency grid repairs', { pow: .12 }, 120] }, t: 'Power generation +12% for four months.' },
  { id: 'drill', n: 'Snap readiness exercise', g: 'Military', c: 25, cp: 20, cd: 90, e: { axp: 15, xpall: .15 }, t: 'Costs command power. Divisions gain experience.' },
  { id: 'reserv', n: 'Recall reservists', g: 'Military', c: 60, cd: 240, e: { mpct: .0025, stab: -.02 }, t: 'Adds manpower at once.' },
  { id: 'skirm', n: 'Border skirmish', g: 'Military', c: 40, cp: 15, cd: 120, cond: 'skirm', e: { skirmish: 1 }, t: 'Test a neighbour you have a war goal or claim on. May win the border state.' },
  { id: 'posture', n: 'Raise nuclear readiness', g: 'Military', c: 50, cd: 180, cond: 'nuke', e: { tension: 4, spirit: ['posture', 'Raised nuclear readiness', { ws: .05 }, 180], deter: 1 }, t: 'Raises tension. Rivals hesitate before attacking.' },
  { id: 'integ', n: 'Integrate a compliant state', g: 'Territory', c: 80, cd: 60, cond: 'integ', e: { integrate: 1 }, t: 'Adds a core on an occupied state with compliance of 80 or more.' },
  { id: 'aidp', n: 'Reconstruction fund', g: 'Territory', c: 60, cd: 180, cond: 'occ', e: { complAll: 8 }, t: 'Compliance +8 in every occupied state.' },
  { id: 'human', n: 'Humanitarian corridor', g: 'Diplomacy', c: 40, cd: 180, e: { tension: -2, relAll: 5 }, t: 'Lowers world tension by 2.' },
  { id: 'summit', n: 'Host a peace summit', g: 'Diplomacy', c: 100, cd: 365, e: { tension: -5, relAll: 8 }, t: 'Lowers world tension by 5.' },
  { id: 'bopP', n: 'Back the government camp', g: 'Balance of power', c: 35, cd: 60, cond: 'bop', e: { bop: 15 }, t: 'Moves the balance 15 points right.' },
  { id: 'bopM', n: 'Back the rival camp', g: 'Balance of power', c: 35, cd: 60, cond: 'bop', e: { bop: -15 }, t: 'Moves the balance 15 points left.' },
];
// Balance of power: [left camp, right camp, left mods, right mods]
export const BOP = {
  USA: ['Congress', 'White House', { stab: .05, pp: -.05 }, { pp: .1, jus: -.1 }], CHN: ['Provinces and firms', 'Party centre', { con: .08, stab: -.03 }, { pp: .08, res: .03, con: -.04 }], RUS: ['Economic bloc', 'Security bloc', { cg: -.04, out: .04 }, { ws: .1, ctr: .15 }],
  IND: ['States', 'Union government', { con: .06 }, { pp: .08 }], IRN: ['Civil government', 'Revolutionary Guard', { stab: .08, cg: -.03 }, { ws: .12, ten: .1 }], ISR: ['Civil institutions', 'Security cabinet', { stab: .08, res: .03 }, { ws: .1, atk: .03 }], PAK: ['Parliament', 'General staff', { stab: .06 }, { def: .05, cp: .15 }], TUR: ['Opposition cities', 'Presidency', { stab: .05 }, { pp: .1 }],
  UKR: ['Civil society', 'Wartime command', { stab: .08 }, { atk: .03, ws: .06 }], DEU: ['Fiscal caution', 'Rearmament camp', { cg: -.02, stab: .04 }, { out: .06, ws: .05 }], GBR: ['Treasury', 'Defence staff', { cg: -.03 }, { out: .05, xn: .04 }], FRA: ['Assembly', 'Presidency', { stab: .06 }, { pp: .1 }], JPN: ['Constitutional restraint', 'Defence normalisation', { stab: .08 }, { rec: .005, ws: .08 }], TWN: ['Status quo camp', 'Sovereignty camp', { stab: .08, cg: -.02 }, { ws: .12, def: .04 }],
  _: ['Civil ministries', 'Armed forces', { stab: .05, con: .04 }, { ws: .06, out: .03 }],
};
export const AUTON = [['Autonomous partner', .1, 0], ['Associated state', .25, 200], ['Protectorate', .5, 400], ['Integrated subject', .75, 600]]; // name, factory share to overlord, points to be freed from previous tier
export const TRAITS = { // general traits, unlocked with command power
  man: ['Armour leader', { brk: .15 }], inf: ['Infantry leader', { def: .08, atk: .05 }], eng: ['Combat engineer', { fort: .2, river: .15 }], urb: ['Urban assault specialist', { urban: .2 }], mnt: ['Mountaineer', { mountain: .2, hills: .1 }], jng: ['Jungle specialist', { jungle: .2, marsh: .1 }], log: ['Logistics wizard', { sup: -.2 }], org: ['Organiser', { plans: .25 }], amp: ['Amphibious commander', { sea: .25 }], fir: ['Fires coordinator', { atk: .1 }],
};
export const ACTIONS_MIL = { // command-power abilities for a general
  push: ['Force attack', 25, 'Attack +20% and organisation loss +10% for 5 days', { atk: .2 }, 5], hold: ['Hold at all costs', 25, 'Defence +20% for 7 days', { def: .2 }, 7], rush: ['Rapid staff planning', 30, 'Planning bonus jumps to its maximum', { plan: 1 }, 1], resu: ['Emergency resupply', 20, 'Supply reset to full for 3 days', { sup: 1 }, 3],
};
