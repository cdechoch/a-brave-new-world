// The clock: hourly combat and movement, daily economy and politics. Saving and loading.
import { W, S, C, day, hooks, clamp, rnd, fmtDate } from '../core.js';
import { aggregate, refresh, rebuildWars, calcStateCtl, enemies, note, clearPairs } from './country.js';
import { resources, energy, production, construction, fuel, research, projects, market } from './economy.js';
import { moveHour, battleHour, divDaily, invasions, logistics, supplyMap, runArmies, divsOf } from './land.js';
import { airDaily, navalDaily, weather, missilesDaily, warheads, nuke } from './airsea.js';
import { capCheck, occupationDaily, factionDaily, autonomyDaily, agency } from './diplo.js';
import { polDaily } from './politics.js';
import { aiDaily } from './ai.js';
// A day's work is spread over its 24 hours so a phone never has to do it all in one frame. Every stage runs exactly once per day.
export function daily(h) {
  const G = S.G, d = day();
  if (h === 0) { clearPairs(); aggregate(); let i = 0; for (const t in G.C) { const c = G.C[t]; i++; if (c.dirty || (d + i) % 12 === 0) { refresh(c); c.dirty = 0; } } resources(); weather(); }
  else if (h <= 10) { let i = 0; for (const t in G.C) { if (i++ % 10 !== h - 1) continue; const c = G.C[t]; if (!c.alive) continue; energy(c); production(c); construction(c); research(c); projects(c); warheads(c); const L = divsOf(t); if (enemies(t).size && L.length) supplyMap(t); divDaily(c, L); logistics(c); if (c.inv?.length) invasions(c); c.fuelUse = (c.fuelArmy || 0) + (c.fuelAir || 0) + (c.fuelNav || 0); fuel(c); if (c.ag || c.agencyB) agency(c); for (const x in c.att) { const e = C(x); if (e?.alive && enemies(x).size) c.xp.a += .06; else delete c.att[x]; } } }
  else if (h === 11) airDaily(); else if (h === 12) { navalDaily(); missilesDaily(); } else if (h === 13) { market(); occupationDaily(); factionDaily(); autonomyDaily(); }
  else if (h === 14) { polDaily(); capCheck(); if (G.hormuz && !(C('IRN')?.alive && enemies('IRN').size)) G.hormuz = 0; }
  else if (h <= 20) aiDaily(h - 15, 6); else if (h <= 22) runArmies(h - 21, 2);
  else if (d % 30 === 0) { const p = C(G.player); G.hist.push([d, Math.round(p.A.civ), Math.round(p.A.mil), Math.round(G.tension.v), Math.round(p.stabE * 100), Math.round(p.wsE * 100)]); if (G.hist.length > 240) G.hist.shift(); }
}
export function hour() { const G = S.G; G.hour++; moveHour(); battleHour(); if (G.later?.length) { const r = G.later.filter(x => x.h <= G.hour); if (r.length) { G.later = G.later.filter(x => x.h > G.hour); for (const x of r) if (x.k === 'nuke' && C(x.c)?.alive && C(x.c).nukes > 0) nuke(C(x.c), x.p, 'msl', true); } } daily(G.hour % 24); }
const DROP = ['front', 'sup', 'occ', 'hot', 'mapDirty', 'airP'], DROPC = ['A', 'R', 'E', 'm', 'mStab', 'made']; // caches that are rebuilt on load
export function serialize() { const G = { ...S.G, C: {} }; for (const k of DROP) delete G[k]; for (const t in S.G.C) { const c = { ...S.G.C[t] }; for (const k of DROPC) delete c[k]; G.C[t] = c; } return JSON.stringify(G, (k, v) => k[0] === '_' ? undefined : typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1e5) / 1e5 : v); }
export function deserialize(txt) { const G = JSON.parse(txt); if (!G || !G.C || !G.ctrl || G.ctrl.length !== W.N) throw new Error('This file is not a save from this version of the game.'); G.sup = {}; G.hot = {}; G.occ = null; G.front = null; S.G = G; G.paused = true; for (let s = 0; s < G.S.length; s++) calcStateCtl(s); rebuildWars(); aggregate(); for (const t in G.C) refresh(G.C[t]); resources(); for (const t in G.C) if (G.C[t].alive) energy(G.C[t]); return G; }
