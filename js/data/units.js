// Equipment archetypes, battalions, support companies, ships. All stats are game_mechanic tuning values.
// Tier: [name, year, quality multiplier, cost, resources]
const r = (steel = 0, alu = 0, rub = 0, met = 0, chr = 0, oil = 0) => { const o = {}; if (steel) o.steel = steel; if (alu) o.alu = alu; if (rub) o.rub = rub; if (met) o.met = met; if (chr) o.chr = chr; if (oil) o.oil = oil; return o; };
export const EQ = {
  inf: { n: 'Infantry kit', g: 'land', t: [['Infantry kit I', 2020, 1, .55, r(2)], ['Infantry kit II', 2027, 1.2, .66, r(2, 1)], ['Networked infantry kit', 2030, 1.42, .8, r(2, 1, 0, 1)]] },
  drone: { n: 'Drones and loitering munitions', g: 'land', t: [['FPV drones I', 2023, 1, 1.4, r(0, 1, 1, 1)], ['Fibre-guided drones', 2027, 1.35, 1.6, r(0, 1, 1, 1)], ['Autonomous swarms', 2030, 1.8, 2, r(0, 1, 1, 2)]] },
  sup: { n: 'Support equipment', g: 'land', t: [['Support equipment', 2018, 1, 4, r(1, 1)]] },
  ew: { n: 'Electronic warfare sets', g: 'land', t: [['EW sets I', 2022, 1, 5, r(0, 1, 0, 2)], ['Cognitive EW', 2029, 1.4, 6.5, r(0, 1, 0, 3)]] },
  truck: { n: 'Trucks and utility vehicles', g: 'land', t: [['Utility trucks', 2015, 1, 2.5, r(1, 0, 1)]] },
  apc: { n: 'Infantry fighting vehicles', g: 'land', t: [['IFV I', 2010, 1, 9, r(3, 1, 1)], ['IFV II', 2026, 1.25, 11, r(3, 1, 1, 1)], ['Optionally crewed IFV', 2031, 1.5, 14, r(3, 2, 1, 1)]], d: 'afv' },
  mbt: { n: 'Main battle tanks', g: 'land', t: [['MBT, third generation', 2005, 1, 16, r(4, 0, 1, 1, 1)], ['MBT, upgraded', 2025, 1.25, 20, r(4, 0, 1, 2, 1)], ['Next-generation MBT', 2031, 1.55, 26, r(4, 1, 1, 2, 2)]], d: 'afv' },
  lt: { n: 'Light armour', g: 'land', t: [['Light armour I', 2012, 1, 8, r(2, 1, 1)], ['Light armour II', 2028, 1.3, 10, r(2, 1, 1, 1)]], d: 'afv' },
  art: { n: 'Towed artillery', g: 'land', t: [['Towed howitzers', 2000, 1, 3.8, r(2, 0, 0, 1)], ['Digital fire control', 2028, 1.25, 4.5, r(2, 0, 0, 1)]] },
  spg: { n: 'Self-propelled howitzers', g: 'land', t: [['Self-propelled howitzers I', 2010, 1, 12, r(3, 0, 1, 1)], ['Autoloading howitzers', 2027, 1.3, 15, r(3, 1, 1, 1)]], d: 'afv' },
  mlrs: { n: 'Rocket artillery', g: 'land', t: [['Rocket artillery I', 2010, 1, 11, r(2, 1, 1, 1)], ['Precision rockets', 2026, 1.35, 13, r(2, 1, 1, 2)], ['Deep-strike rockets', 2030, 1.65, 16, r(2, 2, 1, 2)]] },
  atgm: { n: 'Anti-tank missiles', g: 'land', t: [['Anti-tank missiles I', 2010, 1, 4.2, r(1, 1, 0, 1)], ['Top-attack missiles', 2026, 1.35, 5, r(1, 1, 0, 2)]] },
  sam: { n: 'Air defence systems', g: 'land', t: [['Air defence I', 2010, 1, 7, r(1, 1, 0, 1)], ['Layered air defence', 2027, 1.35, 9, r(1, 1, 0, 2)], ['Directed-energy defence', 2032, 1.8, 11, r(1, 1, 0, 3)]] },
  train: { n: 'Rail logistics sets', g: 'land', t: [['Rail logistics sets', 2010, 1, 60, r(5, 0, 1)]] },
  ftr: { n: 'Fighters', g: 'air', t: [['Fighter, fourth generation', 2000, 1, 30, r(0, 4, 1, 1)], ['Fighter, fifth generation', 2020, 1.45, 44, r(0, 4, 1, 3)], ['Fighter, sixth generation', 2033, 2.1, 62, r(0, 5, 1, 4)]], d: 'air', rg: 1500, up: 1 },
  cas: { n: 'Strike aircraft and attack helicopters', g: 'air', t: [['Strike aircraft I', 2000, 1, 26, r(1, 3, 1, 1)], ['Strike aircraft II', 2026, 1.35, 34, r(1, 3, 1, 2)]], d: 'air', rg: 1100, up: 1 },
  ucav: { n: 'Uncrewed combat aircraft', g: 'air', t: [['Uncrewed combat aircraft I', 2018, 1, 11, r(0, 2, 1, 1)], ['Loyal wingmen', 2029, 1.6, 15, r(0, 2, 1, 2)]], d: 'air', rg: 1300, up: .3 },
  bmb: { n: 'Strategic bombers', g: 'air', t: [['Strategic bomber I', 1990, 1, 90, r(0, 6, 2, 2)], ['Stealth bomber', 2027, 1.6, 130, r(0, 7, 2, 4)]], d: 'air', rg: 7000, up: 2 },
  mpa: { n: 'Maritime strike aircraft', g: 'air', t: [['Maritime strike I', 2000, 1, 34, r(0, 4, 1, 1)], ['Maritime strike II', 2028, 1.35, 42, r(0, 4, 1, 2)]], d: 'air', rg: 2600, up: 1 },
  trn: { n: 'Transport aircraft', g: 'air', t: [['Transport aircraft', 1990, 1, 45, r(0, 4, 2)]], rg: 4000, up: 1 },
  conv: { n: 'Convoys', g: 'nav', t: [['Merchant convoys', 1990, 1, 70, r(2)]] },
};
export const SHIP = { // hp, org, la light attack, ha heavy attack, tp torpedo, aa, df, sp, dt detection, vis, cost, mp, res, screen/capital/sub
  corv: { n: 'Corvette', role: 'screen', hp: 45, la: 5, ha: 2, tp: 3, aa: 3, vis: 9, dt: 12, sp: 28, cost: 700, mp: 90, r: { steel: 2 } , y: 2000 },
  ff: { n: 'Frigate', role: 'screen', hp: 75, la: 9, ha: 5, tp: 6, aa: 8, vis: 12, dt: 20, sp: 28, cost: 1300, mp: 180, r: { steel: 3, met: 1 }, y: 2005 },
  dd: { n: 'Destroyer', role: 'screen', hp: 125, la: 15, ha: 13, tp: 8, aa: 20, vis: 16, dt: 28, sp: 31, cost: 2500, mp: 320, r: { steel: 3, met: 1, chr: 1 }, y: 2010 },
  cg: { n: 'Cruiser', role: 'capital', hp: 190, la: 18, ha: 24, tp: 8, aa: 30, vis: 24, dt: 32, sp: 31, cost: 4200, mp: 380, r: { steel: 4, met: 1, chr: 1 }, y: 2010 },
  lha: { n: 'Amphibious ship', role: 'capital', hp: 210, la: 3, ha: 2, tp: 0, aa: 8, vis: 36, dt: 15, sp: 23, cost: 3600, mp: 700, r: { steel: 4, chr: 1 }, y: 2005, lift: 1 },
  cv: { n: 'Aircraft carrier', role: 'capital', hp: 480, la: 4, ha: 4, tp: 0, aa: 24, vis: 48, dt: 40, sp: 31, cost: 13000, mp: 4200, r: { steel: 5, met: 2, chr: 3 }, y: 2015, deck: 60 },
  ssk: { n: 'Diesel-electric submarine', role: 'sub', hp: 45, la: 0, ha: 3, tp: 22, aa: 0, vis: 3, dt: 14, sp: 20, cost: 1500, mp: 60, r: { steel: 3, met: 1 }, y: 2005 },
  ssn: { n: 'Nuclear submarine', role: 'sub', hp: 90, la: 0, ha: 14, tp: 34, aa: 0, vis: 4, dt: 24, sp: 32, cost: 4800, mp: 130, r: { steel: 4, met: 2, chr: 2 }, y: 2010, tech: 'nuc1' },
  usv: { n: 'Uncrewed surface vessel', role: 'screen', hp: 14, la: 2, ha: 3, tp: 7, aa: 1, vis: 4, dt: 10, sp: 40, cost: 260, mp: 5, r: { alu: 1, met: 1 }, y: 2027, tech: 'nav_usv' },
};
// Battalions: w combat width, org, hp, sa soft, ha hard, df defence, br breakthrough, ar armour, pr piercing, hd hardness, sp km/h, su supply, fu fuel, mp, e equipment
const b = (n, w, org, hp, sa, ha, df, br, ar, pr, hd, sp, su, fu, mp, e, pk, x = {}) => ({ n, w, org, hp, sa, ha, df, br, ar, pr, hd, sp, su, fu, mp, e, pk, ...x });
export const BAT = {
  inf: b('Light infantry', 2, 60, 25, 8, 5, 27, 3, 0, 60, 0, 5, .07, 0, 1000, { inf: 100 }, 'inf'),
  mot: b('Motorised infantry', 2, 60, 25, 9, 6, 26, 5, 2, 62, .1, 12, .1, .4, 1000, { inf: 100, truck: 40 }, 'inf'),
  mech: b('Mechanised infantry', 2, 60, 30, 13, 9, 32, 12, 28, 74, .55, 10, .14, 1, 950, { inf: 100, apc: 42 }, 'apc'),
  arm: b('Armoured', 2, 12, 4, 24, 24, 10, 38, 90, 95, .95, 9, .24, 2.6, 520, { mbt: 44 }, 'mbt'),
  lar: b('Light armour', 2, 14, 4, 17, 8, 8, 27, 36, 40, .75, 13, .16, 1.5, 480, { lt: 46 }, 'lt'),
  gar: b('Gendarmerie', 1, 45, 18, 3.5, 1, 12, 1.5, 0, 18, 0, 6, .04, .1, 700, { inf: 60, truck: 8 }, 'inf', { sup: 12 }),
  mar: b('Marines', 2, 68, 25, 9, 5, 26, 7, 0, 60, 0, 6, .08, 0, 1000, { inf: 130 }, 'inf', { amph: .5, tr: { marsh: .2 } }),
  mtn: b('Mountain troops', 2, 68, 25, 8, 5, 28, 5, 0, 60, 0, 5, .06, 0, 1000, { inf: 130 }, 'inf', { tr: { mountain: .3, hills: .2 } }),
  abn: b('Airborne', 2, 70, 24, 9, 5, 25, 7, 0, 60, 0, 6, .06, 0, 1000, { inf: 140 }, 'inf', { para: 1 }),
  drn: b('Drone battalion', 1, 22, 8, 23, 14, 10, 6, 0, 80, 0, 8, .09, .1, 420, { drone: 90, truck: 10 }, 'drone', { rec: 2 }),
  art: b('Towed artillery', 3, 0, .8, 27, 2, 10, 6, 0, 6, 0, 5, .2, 0, 500, { art: 36 }, 'art'),
  spg: b('Self-propelled artillery', 3, 0, 1.2, 36, 4, 12, 12, 14, 10, .55, 9, .24, 1.2, 480, { spg: 30 }, 'spg'),
  mlrs: b('Rocket artillery', 3, 0, .8, 44, 5, 8, 15, 0, 12, .15, 10, .26, .9, 420, { mlrs: 18, truck: 10 }, 'mlrs'),
  at: b('Anti-tank', 1, 0, .8, 5, 23, 8, 2, 0, 115, 0, 6, .1, .1, 420, { atgm: 36 }, 'atgm'),
  sam: b('Air defence', 1, 0, .8, 5, 6, 6, 2, 0, 30, .1, 9, .12, .4, 420, { sam: 18 }, 'sam', { aa: 26 }),
};
export const SUP = {
  eng: { n: 'Engineers', e: { sup: 30, inf: 10 }, mp: 300, su: .02, fx: { ent: 4, river: .25, fort: .15, df: 4 } }, rec: { n: 'Reconnaissance drones', e: { sup: 15, drone: 20 }, mp: 250, su: .02, fx: { rec: 3, spdT: .05 } },
  ews: { n: 'EW and signals', e: { sup: 15, ew: 14 }, mp: 280, su: .02, fx: { init: .15, ew: 1 } }, log: { n: 'Logistics', e: { sup: 15, truck: 20 }, mp: 300, su: 0, fx: { suP: -.18, fuP: -.12 } },
  hos: { n: 'Field hospital', e: { sup: 30, truck: 10 }, mp: 400, su: .02, fx: { trick: .25 } }, mnt: { n: 'Maintenance', e: { sup: 25, truck: 10 }, mp: 300, su: .02, fx: { rel: .15 } },
  aac: { n: 'Air defence battery', e: { sam: 8 }, mp: 250, su: .03, fx: { aa: 14 } }, fsb: { n: 'Fires support battery', e: { art: 12 }, mp: 300, su: .05, fx: { sa: 16 } },
  mip: { n: 'Military police', e: { sup: 10, inf: 40 }, mp: 400, su: .02, fx: { sup: .2 } }, cua: { n: 'Counter-drone company', e: { ew: 10, sam: 3 }, mp: 200, su: .02, fx: { cua: 1 }, tech: 'cuas' },
};
// Designer modules. m = stat multipliers, c = cost factor, x = extra resources
export const DESIGN = {
  afv: { n: 'Armoured vehicle', for: ['mbt', 'apc', 'lt', 'spg'], slots: {
    gun: { n: 'Main weapon', o: { std: ['Standard gun', {}, 0], hv: ['High-velocity gun', { ha: 1.22, pr: 1.18 }, .12], how: ['Programmable airburst', { sa: 1.2 }, .1], msl: ['Gun-launched missiles', { ha: 1.32, pr: 1.25, sa: .95 }, .2, { met: 1 }] } },
    arm: { n: 'Protection', o: { std: ['Composite armour', {}, 0], era: ['Reactive armour', { ar: 1.2, sp: .95 }, .1], aps: ['Active protection', { ar: 1.12, hp: 1.2 }, .22, { met: 1 }], lgt: ['Light armour', { ar: .8, sp: 1.15 }, -.12] } },
    eng: { n: 'Propulsion', o: { std: ['Diesel', {}, 0], tur: ['Gas turbine', { sp: 1.2, fu: 1.35 }, .08], hyb: ['Hybrid drive', { fu: .72, rel: 1.05 }, .14, { met: 1 }] } },
    sen: { n: 'Electronics', o: { std: ['Thermal optics', {}, 0], net: ['Battlefield network', { br: 1.15, sa: 1.05 }, .12, { met: 1 }], cua: ['Counter-drone suite', { df: 1.15, hp: 1.1 }, .14] } } } },
  air: { n: 'Airframe', for: ['ftr', 'cas', 'ucav', 'bmb', 'mpa'], slots: {
    wpn: { n: 'Weapons bay', o: { std: ['Mixed load', {}, 0], bvr: ['Long-range air-to-air', { aa: 1.25, ag: .85 }, .1, { met: 1 }], pgm: ['Precision ground attack', { ag: 1.28, aa: .9 }, .1], asm: ['Anti-ship missiles', { nv: 1.4, ag: .9 }, .12] } },
    rad: { n: 'Radar', o: { std: ['Pulse-Doppler', {}, 0], aesa: ['AESA radar', { aa: 1.12, dt: 1.3 }, .12, { met: 1 }] } },
    str: { n: 'Structure', o: { std: ['Conventional skin', {}, 0], lo: ['Low-observable shaping', { df: 1.3, rg: .95 }, .25, { met: 1 }], lgt: ['Lightweight frame', { df: .92, rg: 1.1 }, -.06] } },
    fue: { n: 'Fuel system', o: { std: ['Internal tanks', {}, 0], ext: ['Extended range tanks', { rg: 1.3, df: .95 }, .06], aar: ['Aerial refuelling probe', { rg: 1.18 }, .05] } } } },
  nav: { n: 'Warship', for: ['corv', 'ff', 'dd', 'cg', 'lha', 'cv', 'ssk', 'ssn'], slots: {
    bat: { n: 'Main battery', o: { std: ['Standard battery', {}, 0], vls: ['Expanded missile cells', { ha: 1.3, aa: 1.15 }, .18, { met: 1 }], tor: ['Heavy torpedo fit', { tp: 1.35 }, .1] } },
    sns: { n: 'Sensors', o: { std: ['Standard radar and sonar', {}, 0], tas: ['Towed array sonar', { dt: 1.4 }, .08], int: ['Integrated air defence radar', { aa: 1.35, dt: 1.15 }, .16, { met: 1 }] } },
    hul: { n: 'Hull', o: { std: ['Steel hull', {}, 0], sth: ['Low-signature hull', { vis: .7 }, .15], arm: ['Hardened hull', { hp: 1.2, sp: .95 }, .12, { chr: 1 }] } },
    prp: { n: 'Propulsion', o: { std: ['Standard plant', {}, 0], ie: ['Integrated electric drive', { sp: 1.12, fu: .8 }, .12], eco: ['Economical plant', { fu: .7, sp: .94 }, -.05] } } } },
};
export const TPL0 = { // starting templates
  inf: { n: 'Infantry Division', b: ['inf', 'inf', 'inf', 'inf', 'inf', 'inf', 'inf', 'art', 'art'], s: ['eng', 'rec'] },
  mot: { n: 'Motorised Division', b: ['mot', 'mot', 'mot', 'mot', 'mot', 'mot', 'art', 'drn'], s: ['eng', 'rec', 'log'] },
  mech: { n: 'Mechanised Division', b: ['mech', 'mech', 'mech', 'mech', 'arm', 'arm', 'spg', 'drn', 'sam'], s: ['eng', 'rec', 'ews', 'log', 'mnt'] },
  arm: { n: 'Armoured Division', b: ['arm', 'arm', 'arm', 'arm', 'arm', 'mech', 'mech', 'mech', 'mech', 'spg'], s: ['eng', 'rec', 'ews', 'log', 'mnt'] },
  mar: { n: 'Marine Division', b: ['mar', 'mar', 'mar', 'mar', 'mar', 'mar', 'drn', 'art'], s: ['eng', 'rec', 'log'] },
  abn: { n: 'Airborne Division', b: ['abn', 'abn', 'abn', 'abn', 'abn', 'abn', 'drn'], s: ['eng', 'rec'] },
  gar: { n: 'Garrison Brigade', b: ['gar', 'gar', 'gar', 'gar'], s: ['mip'] },
};
