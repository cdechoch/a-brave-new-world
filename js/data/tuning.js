// GAMEPLAY APPROXIMATIONS ONLY. sourceType: "game_mechanic".
// Nothing in this file is a real-world claim. Sourced facts live in data/sources.json and data/scenario.json.
// Values marked [doc] come from the Hearts of Iron IV context document; the rest are tuning choices.
export const T = {
  START: Date.UTC(2027, 0, 1),
  PP_BASE: 2, FOCUS_DAYS: 70, FOCUS_PP: 1,              // [doc] +2 PP/day, 70-day focuses at 1 PP/day
  CP_CAP: 80, CP_DAILY: 0.25,                            // [doc] command power cap 80
  MAX_CIV_PER_PROJECT: 15, CIV_OUTPUT: 5,                // [doc] 15 factories per project
  MIL_OUTPUT: 4.5, DOCK_OUTPUT: 2.5,
  EFF_BASE: 0.10, EFF_CAP: 0.50, EFF_GAIN: 0.001,        // daily gain = EFF_GAIN * cap^2 / current (in % points)
  EFF_KEEP_SAME: 0.9, EFF_KEEP_FAMILY: 0.5, EFF_KEEP_OTHER: 0.1,
  RES_PER_CIV: 8,                                        // [doc] trade in units of 8 per civilian factory
  AHEAD: 2,                                              // research time x (1 + 2 per year ahead)
  FORT_PENALTY: 0.15,                                    // [doc] -15% per fort level
  ARMY_CAP: 24, GROUP_CAP: 5,                            // [doc] 24 divisions per general, 5 generals per field marshal
  HIT_DEF: 0.10, HIT_OPEN: 0.40, ORG_DMG: 0.053, HP_DMG: 0.06, ORG_DICE: 4, HP_DICE: 2, DEF_FIRE: 1.3, ORG_K: 0.42, HP_K: 0.7, // last two stretch battles to days or weeks at this map scale
  SITE_CAP: 100,                                         // [doc] one missile per day, 100 per site
  NUKE_AIR_SUP: 0.75,                                    // [doc] 75% air superiority for bomber delivery
  AIR_PER_LEVEL: 200, AIR_MAX: 10,                       // [doc] 2,000 planes at a full base
  WING: 100,                                             // [doc] 100 planes per wing
  FUEL_PER_OIL: 7, FUEL_CAP: 60000, SILO: 40000,
  CONSUMER_MIN: 0.05,
};
// Conversion of sourced statistics into starting factories, divisions and energy.
export const CONV = {
  civ: g => Math.max(1, Math.round(Math.pow(g / 45, 0.70))),               // g = GDP PPP, US$ bn
  mil: (m, a) => Math.round(Math.pow(m / 1.6, 0.62) + a / 1e6 * 6),        // m = military spending US$ bn, a = active troops
  dock: n => Math.round(Math.sqrt(n) * 0.95),                              // n = weighted hull count
  power: twh => Math.pow(twh, 0.75) * 0.32,                                // grid capacity in factory-equivalents
  divs: (act, land) => Math.max(act > 2500 ? 1 : 0, Math.round(act * land / 22000)),
  oil: bbl => Math.pow(bbl / 1e6, 0.8) * 22, coal: (c, g) => Math.pow(c / 10, 0.7) + Math.pow(g / 5, 0.7) * 2,
  steel: x => Math.pow(x, 0.75) * 3.2, aluminium: x => Math.pow(x / 100, 0.8) * 3, rubber: x => Math.pow(x / 100, 0.85) * 5,
  metals: (w, r) => Math.pow(w / 1000, 0.8) * 4 + Math.pow(r / 5000, 0.7) * 5, chromium: x => Math.pow(x / 500, 0.8) * 4,
};
export const LANDSHARE = { USA:.45, GBR:.6, CHN:.5, RUS:.72, UKR:.95, IND:.85, PRK:.85, KOR:.75, JPN:.55, TWN:.65, IRN:.8, ISR:.8, DEU:.6, FRA:.6, SAU:.6 };
export const MOBILISED_RESERVE = { ISR:.35, UKR:0, RUS:.05, IRN:.15 };
export const SHIPYARD_BONUS = { CHN: 12, KOR: 8, JPN: 5 };
export const IDEO = {
  dem: { n: 'Liberal Democracy', s: 'Democratic', c: '#4f7fb3', why: 'Electoral or liberal democracy in the V-Dem coding' },
  auth: { n: 'Authoritarian and Illiberal', s: 'Authoritarian', c: '#8d6a4f', why: 'Electoral autocracy in the V-Dem coding' },
  van: { n: 'Vanguard State-Socialist', s: 'Vanguard', c: '#a8443f', why: 'Single ruling party with a state-socialist constitution' },
  nat: { n: 'Non-Aligned and Multipolar', s: 'Non-Aligned', c: '#8c8a78', why: 'Closed autocracy, monarchy or transitional rule, or a multi-aligned state' },
};
export const VANGUARD = ['CHN', 'VNM', 'LAO', 'CUB', 'PRK'];
// Overrides of the mechanical mapping, shown in the Sources drawer.
export const IDEO_OVERRIDE = {
  IND: ['nat', 'V-Dem codes India as an electoral autocracy, a rating other indices dispute. Placed here for its multi-aligned foreign policy.'],
  UKR: ['dem', 'V-Dem codes 2025 as electoral autocracy while elections are suspended under martial law. Placed with its partners for play.'],
  SGP: ['nat', 'Multi-aligned city-state; placed here for trade and diplomacy rules.'],
};
export const RESN = { oil: 'Oil', coal: 'Coal and gas', steel: 'Steel', alu: 'Aluminium', rub: 'Rubber and polymers', met: 'Tungsten and rare earths', chr: 'Chromium and critical minerals' };
export const RES = Object.keys(RESN);
export const BLD = {
  civ: { n: 'Civilian factory', cost: 10800, slot: 1 }, mil: { n: 'Military factory', cost: 7200, slot: 1 }, dock: { n: 'Naval dockyard', cost: 6400, slot: 1, coast: 1 },
  ref: { n: 'Synthetic refinery', cost: 14500, slot: 1, max: 3 }, silo: { n: 'Fuel storage', cost: 5000, slot: 1, max: 3 }, msl: { n: 'Missile site', cost: 6400, slot: 1, max: 2 },
  fos: { n: 'Gas and coal plant', cost: 5200, max: 8 }, ren: { n: 'Hydro, wind and solar', cost: 6800, max: 8 }, nuc: { n: 'Nuclear reactor', cost: 15000, max: 3, tech: 'nuc1' },
  fac: { n: 'Special project facility', cost: 9000, max: 1 }, infra: { n: 'Infrastructure', cost: 6000, max: 5 }, air: { n: 'Air base', cost: 1250, max: 10 },
  aa: { n: 'Air defence', cost: 2500, max: 5 }, radar: { n: 'Radar station', cost: 3375, max: 6 },
  port: { n: 'Naval base', cost: 3000, max: 10, prov: 1, coast: 1 }, fort: { n: 'Land fort', cost: 500, max: 10, prov: 1 }, cfort: { n: 'Coastal fort', cost: 500, max: 5, prov: 1, coast: 1 },
  hub: { n: 'Supply hub', cost: 12000, max: 1, prov: 1 }, rail: { n: 'Railway upgrade', cost: 1700, max: 5, prov: 1 },
};
export const TERRAIN = { // w = base combat width, x = extra per flank; wider on open ground, narrower in close country
  plains: { n: 'Plains', w: 70, x: 35, atk: 0, mv: 1 }, desert: { n: 'Desert', w: 70, x: 35, atk: 0, mv: 1.05 }, forest: { n: 'Forest', w: 60, x: 30, atk: -.15, mv: 1.5 },
  jungle: { n: 'Jungle', w: 60, x: 30, atk: -.3, mv: 1.5 }, hills: { n: 'Hills', w: 70, x: 35, atk: -.25, mv: 1.5 }, mountain: { n: 'Mountain', w: 50, x: 25, atk: -.5, mv: 2 },
  marsh: { n: 'Marsh', w: 50, x: 25, atk: -.4, mv: 2 }, urban: { n: 'Urban', w: 80, x: 40, atk: -.3, mv: 1.2 },
};
export const XPN = ['Green', 'Trained', 'Regular', 'Seasoned', 'Veteran'], XPM = [-.25, 0, .25, .5, .75];
export const AIRZ = 'Western Europe,2,47|British Isles,-3,54|Iberia and Maghreb,-5,37|Scandinavia,18,64|Baltic,22,57|Central Europe,14,50|Italy and Adriatic,13,43|Balkans,23,43|Poland and Belarus,25,53|Western Ukraine,28,49|Eastern Ukraine,36,48.5|Western Russia,38,56|Volga and Urals,55,56|Arctic Russia,60,68|Caucasus,43,42.5|Anatolia,33,39|Levant,36,33|Egypt and Libya,27,28|Mesopotamia,44,32.5|Persian Gulf,51,27|Iranian Plateau,55,33|Yemen and Aden,46,14.5|Central Asia,65,43|Afghanistan and Pakistan,67,31|Northern India,79,27|Southern India,78,15|Bay of Bengal,90,15|Tibet and Xinjiang,87,36|Siberia,95,60|Eastern Siberia,130,62|Mongolia and Manchuria,115,46|North China,114,37|South China,110,26|Taiwan Strait,120,24|Korea and Yellow Sea,126,37|Japan,138,37|Philippine Sea,125,15|South China Sea,112,12|Indochina,104,16|Indonesia,112,-4|New Guinea,143,-6|Eastern Australia,147,-28|Western Australia,122,-26|New Zealand,174,-41|Central Pacific,-165,18|Alaska,-150,63|Western Canada,-115,56|Eastern Canada,-72,51|US West,-117,39|US Midwest,-94,42|US East,-78,38|Gulf and Caribbean,-85,25|Eastern Caribbean,-68,17|Mexico and Central America,-98,17|Northern Andes,-73,4|Amazon,-60,-5|Eastern Brazil,-45,-15|Southern Cone,-65,-35|West Africa,-5,12|Gulf of Guinea,8,6|Sahara,5,24|Sudan and Chad,27,14|Horn of Africa,43,6|Central Africa,22,-3|East Africa,35,-6|Southern Africa,25,-26|Madagascar,46,-19|North Atlantic,-35,45|Mid-Atlantic,-28,10|South Atlantic,-15,-28|Indian Ocean,75,-15|North Pacific,-170,42|South Pacific,-130,-25|Greenland and Iceland,-32,68';
export const COLORS = { USA:'#5b7d9e', CHN:'#b0574c', RUS:'#5f7f5c', IND:'#c08a4e', GBR:'#a85f6b', FRA:'#5768a3', DEU:'#7d7d78', JPN:'#c9a9a0', UKR:'#d0b558', IRN:'#4e8a78', ISR:'#8fb0c9', TUR:'#9a6b52', KOR:'#7a8fb8', PRK:'#8c4040', TWN:'#6fa58a', SAU:'#7b9a5a', PAK:'#4f7a58', BRA:'#6d9c55', POL:'#c08d95', ITA:'#6e9c70', CAN:'#b8746a', AUS:'#b59a5e', EGY:'#b7a77a', YHO:'#7d5a48', RSF:'#94805a', SDN:'#6b8074', AFG:'#84765e', MEX:'#7c9668', IDN:'#a67a68', ZAF:'#8a9468', NGA:'#6a9a7c', KAZ:'#8fa3a0', VNM:'#a8604e', ESP:'#c2a154', SWE:'#6d93b5', NOR:'#93707c', FIN:'#a9b9c4', ARG:'#8fb3c4', DZA:'#7e9c80', BLR:'#7d8f5c' };
export const MAJORS = ['USA', 'CHN', 'RUS', 'IND', 'JPN', 'DEU', 'GBR', 'FRA'];
export const FEATURED = ['UKR', 'IRN', 'ISR', 'TWN', 'KOR', 'PRK', 'TUR', 'POL', 'SAU', 'PAK', 'BRA', 'ITA', 'CAN', 'AUS', 'EGY', 'IDN', 'VNM', 'NGA', 'ZAF', 'MEX'];
