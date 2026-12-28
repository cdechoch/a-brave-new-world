// Country state helpers: modifiers, aggregates, war and relation queries, effect engine.
import { W, S, C, clamp, hooks, day, nid, rnd, pick, nm, pct, num, spct } from '../core.js';
import { T, BLD, RESN, IDEO, XPM, CONV } from '../data/tuning.js';
import { EQ, SHIP } from '../data/units.js';
import { TECH, LAWS, ADV, DOCT, OFFICER, PROJ, MOD, BOP, TCAT, DOM } from '../data/rules.js';

export const law = (c, k) => LAWS[k].o.find(o => o.id === c.laws[k]);
const IDM = { dem: { res: .03, jus: .6, stab: .03 }, auth: { jus: -.2, ctr: .1, ws: .03 }, van: { jus: -.1, ctr: .15, stab: .04 }, nat: { jus: 0, ten: -.1, pp: .03 } };
export function collect(c) { // every modifier with its origin, used for totals and for tooltips
  const o = []; const add = (src, m, k = 1) => { for (const x in m) o.push([x, m[x] * k, src]); };
  for (const k in c.laws) add(law(c, k).n, law(c, k).m);
  for (const g in ADV) for (const id of c.adv[g] || []) add(ADV[g].o[id][0], ADV[g].o[id][2]);
  for (const s of c.spirits) add(s.n, s.m);
  for (const t in c.tech) if (TECH[t]) add(TECH[t].n, TECH[t].mods);
  for (const b in c.doct) { const d = c.doct[b]; if (d.p) DOCT[b].paths[d.p].s.slice(0, d.n).forEach(s => add(s[0], s[1])); }
  for (const g in c.officer) add(OFFICER[g].o[c.officer[g]][0], OFFICER[g].o[c.officer[g]][1]);
  for (const p in c.proj.done) add(PROJ[p].n, PROJ[p].m || {});
  add(IDEO[c.ideo].s + ' government', IDM[c.ideo]);
  if (c.bop) { const b = BOP[c.tag] || BOP._; if (Math.abs(c.bop.v) > 25) add(c.bop.v < 0 ? b[0] : b[1], c.bop.v < 0 ? b[2] : b[3], Math.abs(c.bop.v) > 60 ? 1.5 : 1); if (Math.abs(c.bop.v) > 85) add('Balance of power crisis', { stab: -.15 }); }
  const f = faction(c.tag); if (f) { if (f.up.res) add(f.name + ' shared research', { res: .04 }); if (f.up.log) add(f.name + ' combined logistics', { sup: -.06 }); if (f.up.int) add(f.name + ' intelligence sharing', { int: .1, dec: .1 }); if (f.up.cmd) add(f.name + ' joint command', { plans: .1, org: .03 }); }
  if (c.warN > 0) add('At war', { ws: c.defWar ? .15 : -.02 }); if (S.G.tension.v > 40) add('World tension', { ws: .05 });
  if (c.tag === S.G.player) { const d = S.G.opts.diff; if (d < 0) add('Difficulty', { out: .1, atk: .1, def: .1, pp: .1 }); if (d > 0) add('Difficulty', { out: -.08 * d, atk: -.05 * d }); } else { if (S.G.opts.boost?.[c.tag]) add('Custom strength', { out: .1 * S.G.opts.boost[c.tag], atk: .05 * S.G.opts.boost[c.tag], def: .05 * S.G.opts.boost[c.tag] }); if (S.G.opts.diff > 0) add('Difficulty', { out: .06 * S.G.opts.diff }); }
  return o;
}
export function refresh(c) { // recompute totals; stability and war support feed back once
  const m = {}, l = collect(c); for (const [k, v] of l) m[k] = (m[k] || 0) + v;
  c.stabE = clamp(c.stab + (m.stab || 0), 0, 1); c.wsE = clamp(c.ws + (m.ws || 0), 0, 1);
  const s = (c.stabE - .5) * 2, x = [];
  if (s > 0) x.push(['out', .1 * s], ['dout', .1 * s], ['pp', .1 * s], ['cg', -.04 * s]); else x.push(['out', .4 * s], ['dout', .4 * s], ['pp', .2 * s], ['con', .3 * s], ['resi', -.1 * s]);
  x.push(['cp', c.wsE - .5]);
  for (const [k, v] of x) m[k] = (m[k] || 0) + v; c.m = m; c.mStab = x;
  return m;
}
export const explain = (c, k) => { const l = collect(c).filter(x => x[0] === k && Math.abs(x[1]) > 1e-6).map(x => [x[2], x[1]]); for (const [a, v] of c.mStab || []) if (a === k && Math.abs(v) > 1e-4) l.push([k === 'cp' ? 'War support' : 'Stability', v]); return l; };
export const mod = (c, k) => c.m[k] || 0;
export const fmtMod = (k, v) => { const [n, t] = MOD[k] || [k, 'n']; return `${n} ${t === 'n' ? (v > 0 ? '+' : '') + (Math.abs(v) < 1 ? v.toFixed(2) : Math.round(v)) : spct(v, Math.abs(v) < .1 ? 1 : 0)}`; };
export const descMods = m => Object.keys(m).map(k => fmtMod(k, m[k])).join(', ');

// ---- political geography
export const alive = c => c && c.alive;
export const stOwn = s => S.G.S[s].o;
export function stateCtl(s) { return S.G.sctl[s]; }
export function calcStateCtl(s) { const w = {}; let b = null, bv = -1; for (const p of W.sp[s]) { const t = S.G.ctrl[p]; w[t] = (w[t] || 0) + 1 + W.prov.vp[p] * .4 + (p === W.sc[s] ? 1.5 : 0); if (w[t] > bv) { bv = w[t]; b = t; } } S.G.sctl[s] = b; return b; }
export function setCtrl(p, t) { const G = S.G; if (G.ctrl[p] === t) return; const old = G.ctrl[p]; G.ctrl[p] = t; const s = W.prov.s[p], a = G.sctl[s], b = calcStateCtl(s); if (a !== b) { const st = G.S[s]; if (b !== st.o) { st.res0 = Math.min(st.res0 ?? 20, 30); if (!st.cores.includes(b)) { st.resi = Math.max(st.resi, 15); } } G.aggDirty = 1; } G.mapDirty = (G.mapDirty || 0) + 1; G.front = null; hooks.dirty('map'); return old; }
export const isCore = (s, t) => S.G.S[s].cores.includes(t);
export const statesOf = t => { const o = []; const x = S.G.sctl; for (let i = 0; i < x.length; i++) if (x[i] === t) o.push(i); return o; };

// ---- wars and relations
export function rebuildWars() { PC.clear(); const G = S.G, h = {}; for (const w of G.wars) for (const a of w.a) for (const d of w.d) { (h[a] ||= new Set()).add(d); (h[d] ||= new Set()).add(a); } G.hot = h; for (const t in G.C) { const c = G.C[t]; c.warN = h[t]?.size || 0; c.defWar = G.wars.some(w => w.d.includes(t)); c.dirty = 1; } G.front = null; G.sup = {}; }
export const enemies = t => S.G.hot[t] || EMPTY; const EMPTY = new Set();
export const atWar = (a, b) => !!S.G.hot[a]?.has(b);
export const faction = t => S.G.factions.find(f => f.m.includes(t));
export const sameFaction = (a, b) => { const f = faction(a); return !!f && f.m.includes(b); };
const PC = new Map(); export const clearPairs = () => PC.clear();
const memo = (k, f) => { let v = PC.get(k); if (v === undefined) PC.set(k, v = f()); return v; };
export const allied = (a, b) => a === b || memo('A' + a + b, () => allied_(a, b));
function allied_(a, b) { if (a === b) return true; const ca = C(a), cb = C(b); if (ca.over === b || cb.over === a || (ca.over && ca.over === cb.over)) return true; if (sameFaction(a, b)) return true; for (const w of S.G.wars) if ((w.a.includes(a) && w.a.includes(b)) || (w.d.includes(a) && w.d.includes(b))) return true; return false; }
export const coBel = (a, b) => a === b || memo('C' + a + b, () => coBel_(a, b));
const coBel_ = (a, b) => (S.G.wars.some(w => (w.a.includes(a) && w.a.includes(b)) || (w.d.includes(a) && w.d.includes(b)))) || C(a).over === b || C(b).over === a;
export const canPass = (t, o) => t === o || atWar(t, o) || !!C(t).access[o] || coBel(t, o) || (sameFaction(t, o) && enemies(t).size > 0 && enemies(o).size > 0);
export const rel = (a, b) => C(a)?.rel[b] || 0;
export function addRel(a, b, v) { const x = C(a), y = C(b); if (!x || !y || a === b) return; x.rel[b] = clamp((x.rel[b] || 0) + v, -100, 100); y.rel[a] = clamp((y.rel[a] || 0) + v, -100, 100); }
export function tension(v, why) { const t = S.G.tension; if (!v) return; t.v = clamp(t.v + v, 0, 100); if (Math.abs(v) >= .2) t.log.unshift([S.G.hour, v, why]); if (t.log.length > 60) t.log.pop(); }
export const isMajor = t => C(t).major;

// ---- aggregates of controlled territory
export function aggregate() {
  const G = S.G, A = {}; for (const t in G.C) A[t] = { civ: 0, mil: 0, dock: 0, ref: 0, silo: 0, msl: 0, fos: 0, ren: 0, nuc: 0, fac: 0, air: 0, radar: 0, infra: 0, n: 0, pop: 0, corePop: 0, vp: 0, res: { oil: 0, coal: 0, steel: 0, alu: 0, rub: 0, met: 0, chr: 0 } };
  for (let s = 0; s < G.S.length; s++) { const st = G.S[s], t = G.sctl[s], a = A[t]; if (!a) continue; const core = st.cores.includes(t), sub = C(t); let f = 1;
    if (!core) { const lw = law(sub, 'occ'); f = clamp((.25 + .75 * st.comp / 100) * (lw.y ?? .6) * (st.resi > 50 ? .7 : 1), .05, 1); }
    st.f = f; const b = st.b, d = st.dmg || {};
    for (const k of ['civ', 'mil', 'dock', 'ref', 'silo', 'fos', 'ren', 'nuc']) if (b[k]) a[k] += Math.max(0, b[k] - (d[k] || 0)) * f;
    a.msl += b.msl || 0; a.fac += b.fac || 0; a.air += b.air || 0; a.radar += b.radar || 0; a.infra += b.infra; a.n++; a.pop += st.pop; if (core) a.corePop += st.pop; if (st.o !== t && A[st.o] && atWar(st.o, t)) A[st.o].corePop += st.pop * .55; // displaced citizens still answer the call
    const ex = f * (1 + b.infra * .05 - .15); for (const r in st.r) a.res[r] += st.r[r] * ex; }
  for (const t in A) { const a = A[t]; for (const k of ['civ', 'mil', 'dock', 'ref', 'silo', 'fos', 'ren', 'nuc']) a[k] = Math.round(a[k] * 10) / 10; }
  // subjects hand over a share of factories
  for (const t in G.C) { const c = G.C[t]; if (c.over && c.alive) { const q = [.1, .25, .5, .75][c.auto] || 0; for (const k of ['civ', 'mil', 'dock']) { const v = Math.floor(A[t][k] * q); A[t][k] -= v; if (A[c.over]) A[c.over][k] += v; } } }
  for (const t in G.C) { G.C[t].A = A[t]; } G.aggDirty = 0;
}
export const recruitable = c => Math.max(0, (law(c, 'cons').m.rec + (mod(c, 'rec') - law(c, 'cons').m.rec)));
export const mpFree = c => Math.max(0, Math.round((c.A.corePop + (c.A.pop - c.A.corePop) * .08) * recruitable(c) + c.mpAdj - c.mpUsed));
export function spirit(c, id, n, m, days) { c.spirits = c.spirits.filter(s => s.id !== id); c.spirits.push({ id, n, m, until: days ? day() + days : 0 }); c.dirty = 1; }
export function addStock(c, a, n, tier) { const e = c.eq[a] ||= { s: 0, q: 1, t: 1 }; if (n > 0) { const q = EQ[a].t[(tier || c.tier[a] || 1) - 1][2], tot = e.s + (e.f || 0); e.q = (e.q * tot + q * n) / (tot + n); } e.s = Math.max(0, e.s + n); }
export const bestTier = (c, a) => c.tier[a] || 1;

// ---- effect engine shared by focuses, decisions and events
const randomState = (c, f) => { const l = statesOf(c.tag).filter(s => isCore(s, c.tag) && (!f || f(s))); return l.length ? l.reduce((a, b) => (S.G.S[b].pop * (.5 + rnd()) > S.G.S[a].pop * (.5 + rnd()) ? b : a)) : -1; };
export const slotsOf = s => { const st = S.G.S[s]; return Math.round(st.slots * (1 + mod(C(S.G.sctl[s]) || C(st.o), 'slot'))); };
export const usedSlots = s => { const b = S.G.S[s].b; let n = 0; for (const k in BLD) if (BLD[k].slot) n += b[k] || 0; return n; };
export function giveBuilding(c, k, n) { for (let i = 0; i < n; i++) { let s = randomState(c, s => (!BLD[k].coast || W.sCoast[s]) && (!BLD[k].max || (S.G.S[s].b[k] || 0) < BLD[k].max) && (!BLD[k].slot || usedSlots(s) < slotsOf(s) + 1)); if (s < 0) s = randomState(c, s => !BLD[k].coast || W.sCoast[s]); if (s >= 0) { const b = S.G.S[s].b; b[k] = (b[k] || 0) + 1; if (BLD[k].slot && usedSlots(s) > slotsOf(s)) S.G.S[s].slots++; } } S.G.aggDirty = 1; }
export const ext = {}; // functions registered by other modules: war goals, factions, peace offers, elections
export function apply(c, e, src = '') {
  const G = S.G;
  for (const k in e) { const v = e[k];
    if (k === 'pp') c.pp += v; else if (k === 'stab') c.stab = clamp(c.stab + v, 0, 1); else if (k === 'ws') c.ws = clamp(c.ws + v, 0, 1); else if (BLD[k] && !BLD[k].prov) giveBuilding(c, k, v);
    else if (k === 'slots') for (let i = 0; i < v; i++) { const s = randomState(c); if (s >= 0) G.S[s].slots++; } else if (k === 'mpct') c.mpAdj += Math.round(c.A.corePop * v); else if (k === 'axp') c.xp.a += v; else if (k === 'nxp') c.xp.n += v; else if (k === 'rxp') c.xp.f += v; else if (k === 'cp') c.cp += v;
    else if (k === 'tech') c.bonus.push({ c: v[0], n: v[1], v: v[2], src }); else if (k === 'slot') c.slots = Math.min(7, c.slots + v); else if (k === 'spirit') spirit(c, v[0], v[1], v[2], v[3]); else if (k === 'tension') tension(v, `${c.name}: ${src}`);
    else if (k === 'rel') for (let i = 0; i < v.length; i += 2) for (const t of v[i]) addRel(c.tag, t, v[i + 1]); else if (k === 'relAll') for (const t in G.C) { if (t !== c.tag && !atWar(t, c.tag)) addRel(c.tag, t, v); }
    else if (k === 'ideo') shiftIdeo(c, v[0], v[1]); else if (k === 'ideoSelf') shiftIdeo(c, c.ideo, v); else if (k === 'bop') { if (c.bop) c.bop.v = clamp(c.bop.v + v, -100, 100); } else if (k === 'nukes') c.nukes += v; else if (k === 'conv') c.convoys += v; else if (k === 'fuel') c.fuel += v;
    else if (k === 'eq') for (const a in v) { if (EQ[a].g === 'air') c.pool[a] = (c.pool[a] || 0) + v[a]; else addStock(c, a, v[a]); } else if (k === 'sci') c.sci.push({ id: nid(), l: 1, x: 0, p: null }); else if (k === 'resource') { const s = randomState(c, s => s >= 0); if (s >= 0) G.S[s].r[v[0]] = (G.S[s].r[v[0]] || 0) + v[1]; G.aggDirty = 1; }
    else if (k === 'guar') { if (C(v)?.alive) { c.guar[v] = 1; } } else if (k === 'xpall') { for (const d of Object.values(G.divs)) if (d.o === c.tag) d.xp = Math.min(4, d.xp + v); } else if (k === 'complAll') { for (const s of statesOf(c.tag)) if (!isCore(s, c.tag)) G.S[s].comp = Math.min(100, G.S[s].comp + v); }
    else if (k === 'deter') c.deter = day() + 180; else if (k === 'projB') c.projB[v[0]] = Math.max(c.projB[v[0]] || 0, v[1]); else if (ext[k]) ext[k](c, v, src); }
  c.dirty = 1;
}
export function shiftIdeo(c, k, v) { const p = c.par; const o = p[k]; p[k] = clamp(p[k] + v, 0, 1); const rest = Object.keys(p).filter(x => x !== k), s = rest.reduce((a, x) => a + p[x], 0) || 1; const left = 1 - p[k]; for (const x of rest) p[x] = p[x] / s * left; return p[k] - o; }
export function descEff(e) {
  const o = [], l = x => x.map(nm).join(', ');
  for (const k in e) { const v = e[k];
    if (k === 'pp') o.push(`${v > 0 ? '+' : ''}${v} political power`); else if (k === 'stab') o.push(`Stability ${spct(v)}`); else if (k === 'ws') o.push(`War support ${spct(v)}`); else if (BLD[k]) { if (v) o.push(`+${v} ${BLD[k].n.toLowerCase()}`); } else if (k === 'slots') o.push(`+${v} building slots`); else if (k === 'mpct') o.push(`Manpower +${pct(v, 2)} of population`);
    else if (k === 'axp') o.push(`+${v} army XP`); else if (k === 'nxp') o.push(`+${v} navy XP`); else if (k === 'rxp') o.push(`+${v} air XP`); else if (k === 'tech') o.push(`${v[1]} research bonus ${pct(v[2])} (${TCAT[v[0]]})`); else if (k === 'slot') o.push('+1 research slot'); else if (k === 'spirit') o.push(`${v[1]}${v[3] ? ` for ${v[3]} days` : ''}: ${descMods(v[2])}`);
    else if (k === 'tension') o.push(`World tension ${v > 0 ? '+' : ''}${v}`); else if (k === 'rel') for (let i = 0; i < v.length; i += 2) o.push(`Relations ${v[i + 1] > 0 ? '+' : ''}${v[i + 1]} with ${l(v[i])}`); else if (k === 'relAll') o.push(`Relations +${v} with everyone at peace with you`); else if (k === 'ideo') o.push(`${IDEO[v[0]].s} support ${spct(v[1])}`); else if (k === 'bop') o.push(`Balance of power ${v > 0 ? '+' : ''}${v}`);
    else if (k === 'nukes') o.push(`+${v} warheads`); else if (k === 'conv') o.push(`+${v} convoys`); else if (k === 'fuel') o.push(`+${num(v)} fuel`); else if (k === 'eq') o.push(Object.keys(v).map(a => `+${num(v[a])} ${EQ[a].n.toLowerCase()}`).join(', ')); else if (k === 'sci') o.push('+1 scientist'); else if (k === 'resource') o.push(`+${v[1]} ${RESN[v[0]].toLowerCase()} production`);
    else if (k === 'guar') o.push(`Guarantee ${nm(v)}`); else if (k === 'goal') o.push(`War goal on ${nm(v)}`); else if (k === 'goalN') o.push('War goal on your least friendly neighbour'); else if (k === 'peace') o.push(`Offer ${nm(v)} a ceasefire on favourable terms`); else if (k === 'joinF') o.push('Apply to join ' + (S.G?.factions.find(f => f.id === v)?.name || v)); else if (k === 'seekF') o.push('Apply to the friendliest faction'); else if (k === 'newF') o.push(`Found the ${v}`); else if (k === 'withdraw') o.push(`Withdraw from ${nm(v)}`); else if (k === 'lend') o.push(`Send equipment to ${nm(v)}`);
    else if (k === 'projB') o.push(`${PROJ[v[0]].n}: ${pct(v[1])} head start`); else if (k === 'ideoSelf') o.push(`Ruling party support ${spct(v)}`); else if (k === 'xpall') o.push('All divisions gain experience'); else if (k === 'complAll') o.push(`Compliance +${v} in occupied states`); else if (k === 'deter') o.push('Rivals are less likely to attack for 180 days'); }
  return o.join('. ');
}
export const note = (t, msg, kind = 'info', at) => { const G = S.G; if (t !== G.player) return; G.log.unshift({ h: G.hour, m: msg, k: kind, at }); if (G.log.length > 120) G.log.pop(); hooks.notify(msg, kind, at); };
export const news = (msg, kind = 'news', at) => { const G = S.G; G.news.unshift({ h: G.hour, m: msg, k: kind, at }); if (G.news.length > 160) G.news.pop(); hooks.news(msg, kind, at); };
